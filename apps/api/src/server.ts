import Fastify from 'fastify';
import { prisma } from '@teamweave/db';
import { verifyTeamAccess } from '@teamweave/auth';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import { config } from 'dotenv';

config();

const fastify = Fastify({
  logger: process.env.NODE_ENV !== 'production',
});

async function main() {
  // Register plugins
  await fastify.register(cors, {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    credentials: true,
  });

  await fastify.register(jwt, {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  });

  await fastify.register(multipart, {
    limits: { fileSize: 50 * 1024 * 1024 },
  });

  // Auth decorator
  fastify.decorateRequest('user', null);
  fastify.decorateRequest('team', null);

  fastify.addHook('preHandler', async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      try {
        const decoded = fastify.jwt.verify(token);
        request.user = decoded;
        
        const teamId = request.headers['x-team-id'];
        if (teamId) {
          const membership = await verifyTeamAccess(decoded.userId, teamId as string);
          if (membership) {
            request.team = { id: teamId, role: membership.role };
          }
        }
      } catch {
        // Invalid token, continue without auth
      }
    }
  });

  // Health check
  fastify.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }));

  // API routes
  fastify.register(async function (fastify) {
    // Memories
    fastify.get('/memories', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { q, type, tags, authorId, page = 1, limit = 20 } = request.query as any;
      
      const where: any = {
        teamId: request.team.id,
        deletedAt: null,
      };
      
      if (q) {
        where.OR = [
          { content: { contains: q, mode: 'insensitive' } },
          { title: { contains: q, mode: 'insensitive' } },
        ];
      }
      if (type) where.type = type;
      if (tags) where.tags = { hasSome: tags.split(',') };
      if (authorId) where.authorId = authorId;

      const [memories, total] = await Promise.all([
        prisma.memory.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip: (Number(page) - 1) * Number(limit),
          take: Number(limit),
          include: {
            author: { select: { id: true, name: true, email: true, avatarUrl: true } },
          },
        }),
        prisma.memory.count({ where }),
      ]);

      return { memories, total, page: Number(page), limit: Number(limit) };
    });

    fastify.get('/memories/:id', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { id } = request.params as any;
      const memory = await prisma.memory.findFirst({
        where: { id, teamId: request.team.id, deletedAt: null },
        include: {
          author: { select: { id: true, name: true, email: true, avatarUrl: true } },
          reminders: true,
        },
      });
      
      if (!memory) return reply.code(404).send({ error: 'Memory not found' });
      return memory;
    });

    fastify.post('/memories', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      if (!request.user) return reply.code(401).send({ error: 'Unauthorized' });

      const { title, content, type, sourceId, sourceType, metadata, tags, visibility } = request.body as any;
      
      const memory = await prisma.memory.create({
        data: {
          teamId: request.team.id,
          authorId: request.user.userId,
          title,
          content,
          type: type || 'NOTE',
          sourceId,
          sourceType,
          metadata: metadata || {},
          tags: tags || [],
          visibility: visibility || 'team',
        },
      });

      return reply.code(201).send(memory);
    });

    fastify.patch('/memories/:id', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { id } = request.params as any;
      const { title, content, metadata, tags, visibility } = request.body as any;
      
      const memory = await prisma.memory.update({
        where: { id, teamId: request.team.id },
        data: { title, content, metadata, tags, visibility },
      });

      return memory;
    });

    fastify.delete('/memories/:id', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { id } = request.params as any;
      await prisma.memory.update({
        where: { id, teamId: request.team.id },
        data: { deletedAt: new Date() },
      });

      return { success: true };
    });

    // Search
    fastify.post('/search', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { query, embedding, types, tags, authorId, limit = 20 } = request.body as any;
      
      // Vector search would go here
      // For now, keyword search
      const where: any = {
        teamId: request.team.id,
        deletedAt: null,
      };
      
      if (query) {
        where.OR = [
          { content: { contains: query, mode: 'insensitive' } },
          { title: { contains: query, mode: 'insensitive' } },
        ];
      }
      if (types) where.type = { in: types };
      if (tags) where.tags = { hasSome: tags };
      if (authorId) where.authorId = authorId;

      const memories = await prisma.memory.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: Number(limit),
        include: {
          author: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      });

      return { results: memories };
    });

    // Integrations
    fastify.get('/integrations', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const integrations = await prisma.integration.findMany({
        where: { teamId: request.team.id },
        include: {
          syncJobs: {
            orderBy: { startedAt: 'desc' },
            take: 5,
          },
        },
      });
      
      return integrations;
    });

    fastify.post('/integrations', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      if (!request.user) return reply.code(401).send({ error: 'Unauthorized' });

      const { type, name, config, credentials } = request.body as any;
      
      const integration = await prisma.integration.create({
        data: {
          teamId: request.team.id,
          type,
          name,
          config: config || {},
          credentials: credentials || {},
          status: 'connected',
        },
      });

      return reply.code(201).send(integration);
    });

    fastify.post('/integrations/:id/sync', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { id } = request.params as any;
      const integration = await prisma.integration.findFirst({
        where: { id, teamId: request.team.id },
      });
      
      if (!integration) return reply.code(404).send({ error: 'Integration not found' });
      
      const syncJob = await prisma.syncJob.create({
        data: {
          integrationId: id,
          teamId: request.team.id,
          status: 'RUNNING',
          startedAt: new Date(),
        },
      });

      // Trigger async sync (would use a job queue in production)
      // For now, return the job
      return { job: syncJob, message: 'Sync started' };
    });

    // Reminders
    fastify.get('/reminders', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      if (!request.user) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { status, type, page = 1, limit = 20 } = request.query as any;
      
      const where: any = {
        teamId: request.team.id,
        userId: request.user.userId,
      };
      
      if (status) where.status = status;
      if (type) where.type = type;

      const [reminders, total] = await Promise.all([
        prisma.reminder.findMany({
          where,
          orderBy: { dueAt: 'asc' },
          skip: (Number(page) - 1) * Number(limit),
          take: Number(limit),
          include: {
            memory: { select: { id: true, title: true, type: true } },
          },
        }),
        prisma.reminder.count({ where }),
      ]);

      return { reminders, total, page: Number(page), limit: Number(limit) };
    });

    fastify.post('/reminders', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      if (!request.user) return reply.code(401).send({ error: 'Unauthorized' });

      const { title, description, type, dueAt, memoryId } = request.body as any;
      
      const reminder = await prisma.reminder.create({
        data: {
          teamId: request.team.id,
          userId: request.user.userId,
          title,
          description,
          type: type || 'CUSTOM',
          dueAt: new Date(dueAt),
          memoryId,
        },
      });

      return reply.code(201).send(reminder);
    });

    fastify.patch('/reminders/:id', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { id } = request.params as any;
      const { status, snoozedUntil } = request.body as any;
      
      const reminder = await prisma.reminder.update({
        where: { id, teamId: request.team.id },
        data: { status, snoozedUntil: snoozedUntil ? new Date(snoozedUntil) : null },
      });

      return reminder;
    });

    // Team
    fastify.get('/team', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const team = await prisma.team.findUnique({
        where: { id: request.team.id },
        include: {
          _count: { select: { members: true, memories: true, integrations: true } },
          members: {
            include: {
              user: { select: { id: true, name: true, email: true, avatarUrl: true, lastActiveAt: true } },
            },
          },
        },
      });
      
      if (!team) return reply.code(404).send({ error: 'Team not found' });
      return team;
    });

    // Knowledge Graph
    fastify.get('/graph', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const graph = await prisma.knowledgeGraph.findUnique({
        where: { teamId: request.team.id },
        include: {
          nodes: { take: 1000 },
          edges: { take: 2000 },
        },
      });
      
      return graph || { nodes: [], edges: [] };
    });

    fastify.post('/graph/nodes', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      if (!request.user) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { type, label, properties, position } = request.body as any;
      
      let graph = await prisma.knowledgeGraph.findUnique({
        where: { teamId: request.team.id },
      });
      
      if (!graph) {
        graph = await prisma.knowledgeGraph.create({
          data: { teamId: request.team.id },
        });
      }
      
      const node = await prisma.knowledgeNode.create({
        data: {
          graphId: graph.id,
          authorId: request.user.userId,
          type,
          label,
          properties: properties || {},
          position,
        },
      });
      
      return reply.code(201).send(node);
    });

    fastify.post('/graph/edges', async (request, reply) => {
      if (!request.team) return reply.code(401).send({ error: 'Unauthorized' });
      
      const { sourceId, targetId, type, properties, weight } = request.body as any;
      
      const graph = await prisma.knowledgeGraph.findUnique({
        where: { teamId: request.team.id },
      });
      
      if (!graph) return reply.code(404).send({ error: 'Graph not found' });
      
      const edge = await prisma.knowledgeEdge.create({
        data: {
          graphId: graph.id,
          sourceId,
          targetId,
          type,
          properties: properties || {},
          weight: weight || 1,
        },
      });
      
      return reply.code(201).send(edge);
    });
  }, { prefix: '/api/v1' });

  // Start server
  const port = Number(process.env.PORT) || 4000;
  const host = process.env.HOST || '0.0.0.0';
  
  try {
    await fastify.listen({ port, host });
    console.log(`Server running at http://${host}:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

main();