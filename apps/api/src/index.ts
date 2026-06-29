import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import jwt from '@fastify/jwt';
import websocket from '@fastify/websocket';
import { prisma } from '@teamweave/db';
import { verifyTeamAccess } from '@teamweave/auth';
import Stripe from 'stripe';
import { vectorSearch, hybridSearch } from '@teamweave/db';
import { generateEmbedding, processMemoryContent } from '@teamweave/ai';
import { syncSlackIntegration, syncGmailIntegration, syncGoogleDriveIntegration, syncOutlookIntegration } from '@teamweave/sync';
import { createStripeCustomer, createSubscription, cancelSubscription, handleWebhookEvent, getTeamPlan, createCheckoutSession, createBillingPortalSession } from '@teamweave/billing';

const fastify = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true },
    },
  },
});

await fastify.register(cors, {
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
});

await fastify.register(helmet, {
  contentSecurityPolicy: false,
});

await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

await fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
});

await fastify.register(websocket);

fastify.decorate('authenticate', async (request: any, reply: any) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.send(err);
  }
});

fastify.decorate('verifyTeam', async (request: any, reply: any) => {
  const teamId = request.headers['x-team-id'] || request.body?.teamId || request.query?.teamId;
  if (!teamId) {
    return reply.code(400).send({ error: 'Team ID required' });
  }
  const membership = await verifyTeamAccess(request.user.id, teamId);
  if (!membership) {
    return reply.code(403).send({ error: 'Access denied' });
  }
  request.teamId = teamId;
  request.teamRole = membership.role;
});

fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

fastify.post('/api/v1/auth/register', async (request, reply) => {
  const { email, password, name, teamName, teamSlug } = request.body as any;
  
  // Implementation would use Supabase Auth
  return { message: 'Registration endpoint - use Supabase client' };
});

fastify.post('/api/v1/memories', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { title, content, type, sourceId, sourceType, tags, metadata, visibility } = request.body as any;
  const teamId = request.teamId;
  const userId = request.user.id;

  const embedding = await generateEmbedding(content);

  const memory = await prisma.memory.create({
    data: {
      teamId,
      authorId: userId,
      type: type || 'NOTE',
      sourceId,
      sourceType,
      title,
      content,
      embedding,
      metadata: metadata || {},
      tags: tags || [],
      visibility: visibility || 'team',
    },
  });

  const processed = await processMemoryContent(teamId, memory.id, content, memory.type, sourceType || 'manual', 'Team');

  await prisma.memory.update({
    where: { id: memory.id },
    data: {
      summary: processed.summary,
      entities: processed.entities,
      relations: processed.knowledgeGraph,
    },
  });

  return { memory: { ...memory, ...processed } };
});

fastify.get('/api/v1/memories', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { type, tags, authorId, dateFrom, dateTo, limit = 20, offset = 0 } = request.query as any;
  const teamId = request.teamId;

  const where: any = { teamId, deletedAt: null };
  if (type) where.type = type;
  if (tags) where.tags = { hasSome: tags.split(',') };
  if (authorId) where.authorId = authorId;
  if (dateFrom || dateTo) {
    where.sourceCreatedAt = {};
    if (dateFrom) where.sourceCreatedAt.gte = new Date(dateFrom);
    if (dateTo) where.sourceCreatedAt.lte = new Date(dateTo);
  }

  const [memories, total] = await Promise.all([
    prisma.memory.findMany({
      where,
      orderBy: { sourceCreatedAt: 'desc' },
      take: Number(limit),
      skip: Number(offset),
      include: { author: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    }),
    prisma.memory.count({ where }),
  ]);

  return { memories, total, limit: Number(limit), offset: Number(offset) };
});

fastify.get('/api/v1/memories/:id', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { id } = request.params as any;
  const teamId = request.teamId;

  const memory = await prisma.memory.findFirst({
    where: { id, teamId, deletedAt: null },
    include: { author: { select: { id: true, name: true, email: true, avatarUrl: true } } },
  });

  if (!memory) {
    return reply.code(404).send({ error: 'Memory not found' });
  }

  return { memory };
});

fastify.patch('/api/v1/memories/:id', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { id } = request.params as any;
  const { title, content, tags, metadata, visibility } = request.body as any;
  const teamId = request.teamId;

  const memory = await prisma.memory.findFirst({
    where: { id, teamId, deletedAt: null },
  });

  if (!memory) {
    return reply.code(404).send({ error: 'Memory not found' });
  }

  let embedding = memory.embedding;
  if (content && content !== memory.content) {
    embedding = await generateEmbedding(content);
  }

  const updated = await prisma.memory.update({
    where: { id },
    data: {
      title: title ?? memory.title,
      content: content ?? memory.content,
      tags: tags ?? memory.tags,
      metadata: metadata ?? memory.metadata,
      visibility: visibility ?? memory.visibility,
      embedding,
    },
  });

  return { memory: updated };
});

fastify.delete('/api/v1/memories/:id', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { id } = request.params as any;
  const teamId = request.teamId;

  const memory = await prisma.memory.findFirst({
    where: { id, teamId, deletedAt: null },
  });

  if (!memory) {
    return reply.code(404).send({ error: 'Memory not found' });
  }

  await prisma.memory.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  return { success: true };
});

fastify.post('/api/v1/search', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { query, type, tags, authorId, dateFrom, dateTo, limit = 20, hybrid = true } = request.body as any;
  const teamId = request.teamId;

  if (!query) {
    return reply.code(400).send({ error: 'Query required' });
  }

  const embedding = await generateEmbedding(query);

  let results;
  if (hybrid) {
    results = await hybridSearch(teamId, query, embedding, { limit, types: type ? [type] : undefined });
  } else {
    results = await vectorSearch({
      teamId,
      queryEmbedding: embedding,
      limit,
      types: type ? [type] : undefined,
      tags: tags ? tags.split(',') : undefined,
      authorId,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
    });
  }

  return { results };
});

fastify.post('/api/v1/integrations', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { type, name, config, credentials } = request.body as any;
  const teamId = request.teamId;
  const userId = request.user.id;

  const integration = await prisma.integration.create({
    data: {
      teamId,
      type,
      name,
      config: config || {},
      credentials: credentials || {},
      status: 'connected',
    },
  });

  return { integration };
});

fastify.get('/api/v1/integrations', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const teamId = request.teamId;
  const integrations = await prisma.integration.findMany({
    where: { teamId },
    include: { syncJobs: { orderBy: { startedAt: 'desc' }, take: 5 } },
  });
  return { integrations };
});

fastify.post('/api/v1/integrations/:id/sync', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { id } = request.params as any;
  const teamId = request.teamId;

  const integration = await prisma.integration.findFirst({
    where: { id, teamId },
  });

  if (!integration) {
    return reply.code(404).send({ error: 'Integration not found' });
  }

  const syncJob = await prisma.syncJob.create({
    data: { integrationId: id, teamId, status: 'RUNNING' },
  });

  try {
    switch (integration.type) {
      case 'SLACK':
        await syncSlackIntegration({ teamId, integrationId: id, userId: request.user.id });
        break;
      case 'GMAIL':
        await syncGmailIntegration({ teamId, integrationId: id, userId: request.user.id });
        break;
      case 'GOOGLE_DRIVE':
        await syncGoogleDriveIntegration({ teamId, integrationId: id, userId: request.user.id });
        break;
      case 'OUTLOOK':
        await syncOutlookIntegration({ teamId, integrationId: id, userId: request.user.id });
        break;
    }

    await prisma.syncJob.update({
      where: { id: syncJob.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  } catch (error) {
    await prisma.syncJob.update({
      where: { id: syncJob.id },
      data: { status: 'FAILED', errorMessage: String(error), completedAt: new Date() },
    });
    throw error;
  }

  return { success: true };
});

fastify.post('/api/v1/reminders', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { title, description, type, dueAt, memoryId } = request.body as any;
  const teamId = request.teamId;
  const userId = request.user.id;

  const reminder = await prisma.reminder.create({
    data: {
      teamId,
      userId,
      memoryId,
      type: type || 'CUSTOM',
      title,
      description,
      dueAt: new Date(dueAt),
    },
  });

  return { reminder };
});

fastify.get('/api/v1/reminders', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { status, type, limit = 50 } = request.query as any;
  const teamId = request.teamId;
  const userId = request.user.id;

  const where: any = { teamId, userId };
  if (status) where.status = status;
  if (type) where.type = type;

  const reminders = await prisma.reminder.findMany({
    where,
    orderBy: { dueAt: 'asc' },
    take: Number(limit),
    include: { memory: { select: { id: true, title: true, type: true } } },
  });

  return { reminders };
});

fastify.get('/api/v1/team', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const teamId = request.teamId;
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: {
      members: {
        include: { user: { select: { id: true, name: true, email: true, avatarUrl: true, lastActiveAt: true } } },
      },
      _count: { select: { memories: true, integrations: true } },
    },
  });
  return { team };
});

fastify.post('/api/v1/team/invite', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { email, role } = request.body as any;
  const teamId = request.teamId;

  if (request.teamRole !== 'OWNER' && request.teamRole !== 'ADMIN') {
    return reply.code(403).send({ error: 'Insufficient permissions' });
  }

  // Implementation would use Supabase Auth invite
  return { message: 'Invitation sent' };
});

fastify.get('/api/v1/graph', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const teamId = request.teamId;
  const graph = await prisma.knowledgeGraph.findUnique({
    where: { teamId },
    include: {
      nodes: { include: { author: { select: { id: true, name: true } } } },
      edges: true,
    },
  });
  return { graph };
});

fastify.post('/api/v1/graph/nodes', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { type, label, properties, position } = request.body as any;
  const teamId = request.teamId;
  const userId = request.user.id;

  const graph = await prisma.knowledgeGraph.findUnique({ where: { teamId } });
  if (!graph) {
    return reply.code(404).send({ error: 'Knowledge graph not found' });
  }

  const node = await prisma.knowledgeNode.create({
    data: { graphId: graph.id, authorId: userId, type, label, properties: properties || {}, position },
  });

  return { node };
});

fastify.post('/api/v1/graph/edges', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { sourceId, targetId, type, properties, weight } = request.body as any;
  const teamId = request.teamId;

  const graph = await prisma.knowledgeGraph.findUnique({ where: { teamId } });
  if (!graph) {
    return reply.code(404).send({ error: 'Knowledge graph not found' });
  }

  const edge = await prisma.knowledgeEdge.create({
    data: { graphId: graph.id, sourceId, targetId, type, properties: properties || {}, weight: weight || 1.0 },
  });

  return { edge };
});

fastify.post('/api/v1/billing/checkout', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { priceId, successUrl, cancelUrl } = request.body as any;
  const teamId = request.teamId;

  const session = await createCheckoutSession(teamId, priceId, successUrl, cancelUrl);
  return { url: session.url };
});

fastify.post('/api/v1/billing/portal', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { returnUrl } = request.body as any;
  const teamId = request.teamId;
  const url = await createBillingPortalSession(teamId, returnUrl);
  return { url };
});

fastify.post('/api/v1/webhooks/stripe', async (request, reply) => {
  const sig = request.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(request.body, sig!, webhookSecret);
  } catch (err) {
    return reply.code(400).send({ error: 'Webhook signature verification failed' });
  }

  await handleWebhookEvent(event);
  return { received: true };
});

fastify.get('/api/v1/usage', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const teamId = request.teamId;
  const plan = await getTeamPlan(teamId);
  
  const [memoriesCount, integrationsCount, membersCount] = await Promise.all([
    prisma.memory.count({ where: { teamId, deletedAt: null } }),
    prisma.integration.count({ where: { teamId } }),
    prisma.teamMember.count({ where: { teamId } }),
  ]);

  return { plan, usage: { memories: memoriesCount, integrations: integrationsCount, members: membersCount } };
});

const start = async () => {
  try {
    await fastify.listen({ port: Number(process.env.PORT) || 3001, host: '0.0.0.0' });
    console.log(`API server running on port ${process.env.PORT || 3001}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();