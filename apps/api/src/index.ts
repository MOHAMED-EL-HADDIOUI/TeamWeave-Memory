import Fastify, { FastifyRequest as BaseFastifyRequest, FastifyReply as BaseFastifyReply } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import jwt from '@fastify/jwt';
import websocket from '@fastify/websocket';
import { Prisma, prisma, encryptField } from '@teamweave/db';
import { verifyTeamAccess } from '@teamweave/auth';
import Stripe from 'stripe';
import { vectorSearch, hybridSearch } from '@teamweave/db';
import { generateEmbedding, processMemoryContent } from '@teamweave/ai';
import { syncSlackIntegration, syncGmailIntegration, syncGoogleDriveIntegration, syncOutlookIntegration } from '@teamweave/sync';
import { createStripeCustomer, createSubscription, cancelSubscription, handleWebhookEvent, getTeamPlan, createCheckoutSession, createBillingPortalSession } from '@teamweave/billing';
import { sanitizeError, validateInput, formatValidationErrors, CreateMemoryInputSchema, UpdateMemoryInputSchema, SearchInputSchema, CreateIntegrationInputSchema, CreateReminderInputSchema, CreateGraphNodeInputSchema, CreateGraphEdgeInputSchema, CreateCheckoutSessionInputSchema, BillingPortalInputSchema, InviteMemberInputSchema } from '@teamweave/core';
import { z } from 'zod';
import type {
  JWTPayload,
  TeamContext,
  CreateMemoryInput,
  UpdateMemoryInput,
  MemoryQueryParams,
  SearchQueryParams,
  CreateIntegrationInput,
  CreateReminderInput,
  ReminderQueryParams,
  InviteMemberInput,
  CreateGraphNodeInput,
  CreateGraphEdgeInput,
  CreateCheckoutSessionInput,
  BillingPortalInput,
  MemoryWithAuthor,
  TeamWithMembers,
  IntegrationWithSyncJobs,
  ReminderWithMemory,
  KnowledgeGraphData,
  MemoryType,
  ReminderType,
  ReminderStatus,
  IntegrationType,
} from '@teamweave/core';

// Helper functions for Prisma enum casting with whitelist validation
const VALID_MEMORY_TYPES = ['NOTE', 'MESSAGE', 'EMAIL', 'DOCUMENT', 'FILE', 'TASK', 'EVENT', 'MEETING', 'DECISION', 'CONTACT'];
const VALID_REMINDER_TYPES = ['CUSTOM', 'FOLLOW_UP', 'DEADLINE', 'MEETING', 'TASK'];
const VALID_REMINDER_STATUSES = ['PENDING', 'COMPLETED', 'CANCELLED', 'SNOOZED'];
const VALID_INTEGRATION_TYPES = ['SLACK', 'GMAIL', 'GOOGLE_DRIVE', 'OUTLOOK', 'IMAP', 'NOTION', 'GITHUB', 'LINEAR'];

function asMemoryType(value: string | undefined): Prisma.EnumMemoryFieldUpdateOperationsInput['set'] {
  if (!value || !VALID_MEMORY_TYPES.includes(value)) return 'NOTE';
  return value as Prisma.EnumMemoryFieldUpdateOperationsInput['set'];
}

function asReminderType(value: string | undefined): Prisma.EnumReminderTypeFieldUpdateOperationsInput['set'] {
  if (!value || !VALID_REMINDER_TYPES.includes(value)) return 'CUSTOM';
  return value as Prisma.EnumReminderTypeFieldUpdateOperationsInput['set'];
}

function asReminderStatus(value: string | undefined): Prisma.EnumReminderStatusFieldUpdateOperationsInput['set'] | undefined {
  if (!value || !VALID_REMINDER_STATUSES.includes(value)) return undefined;
  return value as Prisma.EnumReminderStatusFieldUpdateOperationsInput['set'];
}

function asIntegrationType(value: string): Prisma.EnumIntegrationTypeFieldUpdateOperationsInput['set'] {
  if (!VALID_INTEGRATION_TYPES.includes(value)) {
    throw new Error(`Invalid integration type: ${value}`);
  }
  return value as Prisma.EnumIntegrationTypeFieldUpdateOperationsInput['set'];
}

// Extended Fastify types
interface FastifyRequestWithAuth extends BaseFastifyRequest {
  user?: JWTPayload;
  team?: TeamContext;
  teamId?: string;
  teamRole?: string;
}

interface FastifyReplyExtended extends BaseFastifyReply {
  code: (statusCode: number) => FastifyReplyExtended;
  send: (data: unknown) => FastifyReplyExtended;
}

declare module 'fastify' {
  interface FastifyRequest {
    user?: JWTPayload;
    team?: TeamContext;
    teamId?: string;
    teamRole?: string;
  }
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReplyExtended) => Promise<void>;
    verifyTeam: (request: FastifyRequest, reply: FastifyReplyExtended) => Promise<void>;
  }
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10' as Stripe.LatestApiVersion,
});

const fastify = Fastify({
  logger: process.env.NODE_ENV === 'production'
    ? { level: process.env.LOG_LEVEL || 'info' }
    : {
        transport: {
          target: 'pino-pretty',
          options: { colorize: true },
        },
      },
});

// Validate CORS_ORIGIN is set in production
if (process.env.NODE_ENV === 'production' && !process.env.CORS_ORIGIN) {
  throw new Error('FATAL: CORS_ORIGIN environment variable is required in production');
}

await fastify.register(cors, {
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
});

await fastify.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
});

await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

if (!process.env.JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable is required');
}
if (!process.env.ENCRYPTION_KEY) {
  throw new Error('FATAL: ENCRYPTION_KEY environment variable is required for credential encryption');
}
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
});

await fastify.register(websocket);

// Global error handler — prevents internal error details from leaking
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);
  const statusCode = error.statusCode || 500;
  reply.code(statusCode).send({
    error: statusCode === 500 ? 'Internal server error' : error.message,
  });
});

// Validation helper for route handlers
function validateBody<T>(schema: z.ZodSchema<T>, body: unknown, reply: FastifyReplyExtended): { valid: true; data: T } | { valid: false } {
  const result = schema.safeParse(body);
  if (result.success) return { valid: true, data: result.data };
  reply.code(400).send({ error: 'Validation failed', details: formatValidationErrors(result.error) });
  return { valid: false };
}

// Bounded query parameter helper
function boundedLimit(value: unknown, max: number = 100): number {
  const n = Number(value);
  if (!n || n < 1) return 20;
  return Math.min(Math.floor(n), max);
}

fastify.decorate('authenticate', async (request: FastifyRequestWithAuth, reply: FastifyReplyExtended) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    return reply.code(401).send({ error: 'Authentication required' });
  }
});

fastify.decorate('verifyTeam', async (request: FastifyRequestWithAuth, reply: FastifyReplyExtended, requiredRoles?: string[]) => {
  const teamId = request.headers['x-team-id'] as string | undefined;
  if (!teamId) {
    return reply.code(400).send({ error: 'Team ID required' });
  }
  const roles = requiredRoles || ['OWNER', 'ADMIN', 'MEMBER', 'VIEWER'];
  const membership = await verifyTeamAccess(request.user!.id, teamId, roles);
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
  const { email, password, name, teamName, teamSlug } = request.body as {
    email: string;
    password: string;
    name?: string;
    teamName?: string;
    teamSlug?: string;
  };

  // Implementation would use Supabase Auth
  return { message: 'Registration endpoint - use Supabase client' };
});

fastify.post('/api/v1/memories', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const validation = validateBody(CreateMemoryInputSchema, request.body, reply);
  if (!validation.valid) return;

  const { title, content, type, sourceId, sourceType, tags, metadata, visibility } = validation.data;
  const teamId = request.teamId!;
  const userId = request.user!.id;

  const embedding = await generateEmbedding(content);

  const memory = await prisma.memory.create({
    data: {
      teamId,
      authorId: userId,
      type: asMemoryType(type),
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
  const { type, tags, authorId, dateFrom, dateTo, limit = 20, offset = 0 } = request.query as MemoryQueryParams;
  const teamId = request.teamId!;
  const safeLimit = boundedLimit(limit);
  const safeOffset = Math.max(0, Number(offset) || 0);

  const where: Prisma.MemoryWhereInput = { teamId, deletedAt: null };
  if (type) where.type = type as MemoryType;
  if (tags) where.tags = { hasSome: tags.split(',') };
  if (authorId) where.authorId = authorId;
  if (dateFrom || dateTo) {
    where.sourceCreatedAt = {};
    if (dateFrom) (where.sourceCreatedAt as Prisma.DateTimeFilter).gte = new Date(dateFrom);
    if (dateTo) (where.sourceCreatedAt as Prisma.DateTimeFilter).lte = new Date(dateTo);
  }

  const [memories, total] = await Promise.all([
    prisma.memory.findMany({
      where,
      orderBy: { sourceCreatedAt: 'desc' },
      take: safeLimit,
      skip: safeOffset,
      include: { author: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    }),
    prisma.memory.count({ where }),
  ]);

  return { memories, total, limit: safeLimit, offset: safeOffset };
});

fastify.get('/api/v1/memories/:id', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { id } = request.params as { id: string };
  const teamId = request.teamId!;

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
  const { id } = request.params as { id: string };
  const validation = validateBody(UpdateMemoryInputSchema, request.body, reply);
  if (!validation.valid) return;
  const { title, content, tags, metadata, visibility } = validation.data;
  const teamId = request.teamId!;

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
  const { id } = request.params as { id: string };
  const teamId = request.teamId!;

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
  const validation = validateBody(SearchInputSchema, request.body, reply);
  if (!validation.valid) return;

  const { query, type, tags, authorId, dateFrom, dateTo, limit = 20, hybrid = true } = validation.data;
  const teamId = request.teamId!;
  const safeLimit = boundedLimit(limit);

  const embedding = await generateEmbedding(query);

  let results;
  if (hybrid) {
    results = await hybridSearch(teamId, query, embedding, { limit: safeLimit, types: type ? [type] : undefined });
  } else {
    results = await vectorSearch({
      teamId,
      queryEmbedding: embedding,
      limit: safeLimit,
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
  const validation = validateBody(CreateIntegrationInputSchema, request.body, reply);
  if (!validation.valid) return;

  const { type, name, config, credentials } = validation.data;
  const teamId = request.teamId!;
  const userId = request.user!.id;

  // Encrypt credentials before storage
  const encryptionKey = process.env.ENCRYPTION_KEY;
  const encryptedCredentials = encryptionKey && credentials
    ? encryptField(JSON.stringify(credentials), encryptionKey)
    : credentials || {};

  const integration = await prisma.integration.create({
    data: {
      teamId,
      type: asIntegrationType(type),
      name,
      config: config || {},
      credentials: encryptedCredentials,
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
  // Strip credentials from response to prevent leaking secrets
  const safe = integrations.map(({ credentials: _, ...rest }) => rest);
  return { integrations: safe };
});

fastify.post('/api/v1/integrations/:id/sync', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const { id } = request.params as { id: string };
  const teamId = request.teamId!;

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
    const context = { teamId, integrationId: id, userId: request.user!.id };

    if (integration.type === 'SLACK') {
      await syncSlackIntegration(context);
    } else if (integration.type === 'GMAIL') {
      await syncGmailIntegration(context);
    } else if (integration.type === 'GOOGLE_DRIVE') {
      await syncGoogleDriveIntegration(context);
    } else if (integration.type === 'OUTLOOK') {
      await syncOutlookIntegration(context);
    }

    await prisma.syncJob.update({
      where: { id: syncJob.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  } catch (error) {
    await prisma.syncJob.update({
      where: { id: syncJob.id },
      data: { status: 'FAILED', errorMessage: sanitizeError(error), completedAt: new Date() },
    });
    throw error;
  }

  return { success: true };
});

fastify.post('/api/v1/reminders', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  const validation = validateBody(CreateReminderInputSchema, request.body, reply);
  if (!validation.valid) return;

  const { title, description, type, dueAt, memoryId } = validation.data;
  const teamId = request.teamId!;
  const userId = request.user!.id;

  const reminder = await prisma.reminder.create({
    data: {
      teamId,
      userId,
      memoryId,
      type: asReminderType(type),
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
  const { status, type, limit = 50 } = request.query as ReminderQueryParams;
  const teamId = request.teamId!;
  const userId = request.user!.id;
  const safeLimit = boundedLimit(limit, 100);

  const where: Prisma.ReminderWhereInput = { teamId, userId };
  if (status) where.status = asReminderStatus(status);
  if (type) where.type = asReminderType(type);

  const reminders = await prisma.reminder.findMany({
    where,
    orderBy: { dueAt: 'asc' },
    take: safeLimit,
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
  const { email, role } = request.body as InviteMemberInput;
  const teamId = request.teamId!;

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
  if (request.teamRole === 'VIEWER') {
    return reply.code(403).send({ error: 'Insufficient permissions' });
  }
  const validation = validateBody(CreateGraphNodeInputSchema, request.body, reply);
  if (!validation.valid) return;

  const { type, label, properties, position } = validation.data;
  const teamId = request.teamId!;
  const userId = request.user!.id;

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
  if (request.teamRole === 'VIEWER') {
    return reply.code(403).send({ error: 'Insufficient permissions' });
  }
  const validation = validateBody(CreateGraphEdgeInputSchema, request.body, reply);
  if (!validation.valid) return;

  const { sourceId, targetId, type, properties, weight } = validation.data;
  const teamId = request.teamId!;

  const graph = await prisma.knowledgeGraph.findUnique({ where: { teamId } });
  if (!graph) {
    return reply.code(404).send({ error: 'Knowledge graph not found' });
  }

  // Validate source and target nodes exist
  const [sourceNode, targetNode] = await Promise.all([
    prisma.knowledgeNode.findUnique({ where: { id: sourceId } }),
    prisma.knowledgeNode.findUnique({ where: { id: targetId } }),
  ]);
  if (!sourceNode || !targetNode) {
    return reply.code(400).send({ error: 'Source or target node not found' });
  }

  const edge = await prisma.knowledgeEdge.create({
    data: { graphId: graph.id, sourceId, targetId, type, properties: properties || {}, weight: weight || 1.0 },
  });

  return { edge };
});

fastify.post('/api/v1/billing/checkout', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  if (request.teamRole !== 'OWNER' && request.teamRole !== 'ADMIN') {
    return reply.code(403).send({ error: 'Insufficient permissions' });
  }
  const validation = validateBody(CreateCheckoutSessionInputSchema, request.body, reply);
  if (!validation.valid) return;

  const { priceId, successUrl, cancelUrl } = validation.data;
  const teamId = request.teamId!;

  const session = await createCheckoutSession(teamId, priceId, successUrl, cancelUrl);
  return { url: session.url };
});

fastify.post('/api/v1/billing/portal', {
  preHandler: [fastify.authenticate, fastify.verifyTeam],
}, async (request, reply) => {
  if (request.teamRole !== 'OWNER' && request.teamRole !== 'ADMIN') {
    return reply.code(403).send({ error: 'Insufficient permissions' });
  }
  const validation = validateBody(BillingPortalInputSchema, request.body, reply);
  if (!validation.valid) return;

  const { returnUrl } = validation.data;
  const teamId = request.teamId!;
  const url = await createBillingPortalSession(teamId, returnUrl);
  return { url };
});

fastify.post('/api/v1/webhooks/stripe', async (request, reply) => {
  const sig = request.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(request.body as string, sig!, webhookSecret);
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
    // Bind to localhost by default; use 0.0.0.0 only when HOST env var is explicitly set
    const host = process.env.HOST || '127.0.0.1';
    await fastify.listen({ port: Number(process.env.PORT) || 3001, host });
    fastify.log.info('API server started successfully');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();