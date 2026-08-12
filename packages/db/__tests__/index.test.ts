import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../src/client';
import { vectorSearch, hybridSearch } from '../src/vector';
import { generateEmbedding, processMemoryContent, extractEntities, extractKnowledgeGraph, extractReminders } from '@teamweave/ai';

describe('Database Client', () => {
  it('should connect to database', async () => {
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    expect(result).toBeDefined();
  });

  it('should create and query a team', async () => {
    const team = await prisma.team.create({
      data: {
        name: 'Test Team',
        slug: 'test-team-' + Date.now(),
        ownerId: 'test-user-' + Date.now(),
        encryptionKey: 'test-key',
      },
    });

    expect(team.id).toBeDefined();
    expect(team.name).toBe('Test Team');
    expect(team.slug).toContain('test-team-');

    await prisma.team.delete({ where: { id: team.id } });
  });
});

describe('Vector Search', () => {
  const testTeamId = 'test-vector-team';
  const testEmbedding = Array(1536).fill(0).map((_, i) => Math.sin(i * 0.1));

  beforeAll(async () => {
    await prisma.team.upsert({
      where: { id: testTeamId },
      update: {},
      create: { id: testTeamId, name: 'Vector Test Team', slug: 'vector-test', ownerId: 'test-owner', encryptionKey: 'test-key' },
    });

    await prisma.memory.createMany({
      data: [
        {
          id: 'mem-1',
          teamId: testTeamId,
          authorId: 'user-1',
          type: 'NOTE',
          content: 'This is a test memory about TypeScript and React',
          title: 'TypeScript Guide',
          embedding: testEmbedding,
          tags: ['typescript', 'react'],
        },
        {
          id: 'mem-2',
          teamId: testTeamId,
          authorId: 'user-1',
          type: 'DOCUMENT',
          content: 'Another memory about Python and Django framework',
          title: 'Python Guide',
          embedding: testEmbedding.map(v => v * 0.5),
          tags: ['python', 'django'],
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.memory.deleteMany({ where: { teamId: testTeamId } });
    await prisma.team.delete({ where: { id: testTeamId } });
  });

  it('should perform vector similarity search', async () => {
    const results = await vectorSearch({
      teamId: testTeamId,
      queryEmbedding: testEmbedding,
      limit: 5,
      threshold: 0.1,
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBeDefined();
    expect(results[0].similarity).toBeGreaterThan(0);
  });

  it('should filter by type', async () => {
    const results = await vectorSearch({
      teamId: testTeamId,
      queryEmbedding: testEmbedding,
      limit: 5,
      types: ['NOTE'],
    });

    expect(results.every(r => r.type === 'NOTE')).toBe(true);
  });

  it('should filter by tags', async () => {
    const results = await vectorSearch({
      teamId: testTeamId,
      queryEmbedding: testEmbedding,
      limit: 5,
      tags: ['typescript'],
    });

    expect(results.some(r => r.tags.includes('typescript'))).toBe(true);
  });
});

describe('AI Services', () => {
  it('should generate embeddings', async () => {
    const embedding = await generateEmbedding('Test text for embedding');
    expect(embedding).toBeInstanceOf(Array);
    expect(embedding.length).toBe(1536);
  });

  it('should extract entities from text', async () => {
    const text = 'Sarah Chen from TeamWeave met with Mike Johnson at Google on January 15, 2024 to discuss the API design.';
    const entities = await extractEntities(text);

    expect(entities.people).toContain('Sarah Chen');
    expect(entities.people).toContain('Mike Johnson');
    expect(entities.organizations).toContain('TeamWeave');
    expect(entities.organizations).toContain('Google');
  });

  it('should extract knowledge graph nodes and edges', async () => {
    const text = 'Sarah decided to use Next.js 14 for the project. She created the RFC document.';
    const graph = await extractKnowledgeGraph(text);

    expect(graph.nodes.length).toBeGreaterThan(0);
    expect(graph.edges.length).toBeGreaterThan(0);

    const sarahNode = graph.nodes.find(n => n.label.includes('Sarah'));
    expect(sarahNode).toBeDefined();
    expect(sarahNode?.type).toBe('Person');
  });

  it('should extract reminders from text', async () => {
    const text = 'Follow up with Sarah by Friday. Deadline for the contract is December 20. Meeting with team on Monday at 10am.';
    const reminders = await extractReminders(text);

    expect(reminders.length).toBeGreaterThan(0);
    const followUp = reminders.find(r => r.type === 'follow_up');
    expect(followUp).toBeDefined();
    const deadline = reminders.find(r => r.type === 'deadline');
    expect(deadline).toBeDefined();
  });

  it('should process memory content', async () => {
    const content = 'Team decided to adopt Next.js 14 with Server Components. Sarah will create RFC by Friday. Meeting with Alex on Monday.';
    const result = await processMemoryContent(
      'test-team',
      'test-mem-id',
      content,
      'MESSAGE',
      'slack:general',
      'Test Team'
    );

    expect(result.summary).toBeDefined();
    expect(result.summary.length).toBeGreaterThan(0);
    expect(result.entities).toBeDefined();
    expect(result.knowledgeGraph).toBeDefined();
    expect(result.reminders).toBeDefined();
    expect(result.embedding).toBeInstanceOf(Array);
    expect(result.embedding.length).toBe(1536);
  });
});

describe('Crypto Utilities', () => {
  const testKey = Buffer.alloc(32, 'a').toString('base64');

  it('should encrypt and decrypt text', async () => {
    const { encrypt, decrypt } = await import('../src/crypto');
    const original = 'Secret message to encrypt';

    const { encrypted, iv, authTag } = encrypt(original, testKey);
    expect(encrypted).toBeDefined();
    expect(iv).toBeDefined();
    expect(authTag).toBeDefined();

    const decrypted = decrypt(encrypted, testKey, iv, authTag);
    expect(decrypted).toBe(original);
  });

  it('should generate API keys', async () => {
    const { generateApiKey } = await import('../src/crypto');
    const { key, prefix, hash } = generateApiKey();

    expect(key).toMatch(/^twm_/);
    expect(prefix).toMatch(/^twm_[a-f0-9]{8}\.\.\.$/);
    expect(hash).toHaveLength(64);
  });

  it('should hash values consistently', async () => {
    const { hashValue } = await import('../src/crypto');
    const value = 'test-value';
    const hash1 = hashValue(value);
    const hash2 = hashValue(value);
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
  });
});

describe('Audit Logging', () => {
  it('should log audit events', async () => {
    const { logAudit, getAuditLogs } = await import('../src/audit');
    const teamId = 'audit-test-team';

    await prisma.team.upsert({
      where: { id: teamId },
      update: {},
      create: { id: teamId, name: 'Audit Test', slug: 'audit-test', ownerId: 'test-owner', encryptionKey: 'test-key' },
    });

    await logAudit({
      teamId,
      userId: 'test-user',
      action: 'CREATE',
      resourceType: 'Memory',
      resourceId: 'mem-123',
      newData: { title: 'Test Memory' },
      ipAddress: '192.168.1.1',
    });

    const logs = await getAuditLogs(teamId, { action: 'CREATE' });
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[0].action).toBe('CREATE');
    expect(logs[0].resourceType).toBe('Memory');

    await prisma.auditLog.deleteMany({ where: { teamId } });
    await prisma.team.delete({ where: { id: teamId } });
  });
});