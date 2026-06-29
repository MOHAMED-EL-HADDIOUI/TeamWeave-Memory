import { describe, it, expect, vi } from 'vitest';

vi.mock('@langchain/openai', () => ({
  OpenAIEmbeddings: vi.fn().mockImplementation(() => ({
    embedQuery: vi.fn().mockResolvedValue(Array(1536).fill(0.1)),
    embedDocuments: vi.fn().mockResolvedValue([Array(1536).fill(0.1)]),
  })),
  ChatOpenAI: vi.fn().mockImplementation(() => ({
    invoke: vi.fn().mockResolvedValue('Mock AI response'),
    pipe: vi.fn().mockReturnThis(),
  })),
}));

vi.mock('@langchain/community/vectorstores/supabase', () => ({
  SupabaseVectorStore: {
    fromExistingIndex: vi.fn().mockResolvedValue({
      addDocuments: vi.fn().mockResolvedValue(['doc-1', 'doc-2']),
      similaritySearch: vi.fn().mockResolvedValue([{ pageContent: 'test', metadata: {} }]),
      similaritySearchVectorWithScore: vi.fn().mockResolvedValue([[{ pageContent: 'test', metadata: {} }, 0.9]]),
      delete: vi.fn().mockResolvedValue(undefined),
    }),
  },
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn().mockReturnValue({}),
}));

vi.mock('@teamweave/db', () => ({
  prisma: {
    memory: {
      findUnique: vi.fn().mockResolvedValue({ id: 'mem-1', embedding: Array(1536).fill(0.1) }),
    },
  },
}));

describe('AI Package', () => {
  it('should export AI functions', async () => {
    const ai = await import('../src/index');
    expect(ai.generateEmbedding).toBeDefined();
    expect(ai.generateEmbeddings).toBeDefined();
    expect(ai.createVectorStore).toBeDefined();
    expect(ai.addToVectorStore).toBeDefined();
    expect(ai.searchVectorStore).toBeDefined();
    expect(ai.searchVectorStoreByEmbedding).toBeDefined();
    expect(ai.chunkAndEmbedContent).toBeDefined();
    expect(ai.removeFromVectorStore).toBeDefined();
    expect(ai.generateSummary).toBeDefined();
    expect(ai.extractEntities).toBeDefined();
    expect(ai.extractKnowledgeGraph).toBeDefined();
    expect(ai.extractReminders).toBeDefined();
    expect(ai.generateSemanticAnswer).toBeDefined();
    expect(ai.processMemoryContent).toBeDefined();
  });

  it('should generate embeddings', async () => {
    const { generateEmbedding, generateEmbeddings } = await import('../src/index');

    const embedding = await generateEmbedding('Test text');
    expect(embedding).toBeInstanceOf(Array);
    expect(embedding.length).toBe(1536);

    const embeddings = await generateEmbeddings(['Text 1', 'Text 2']);
    expect(embeddings).toBeInstanceOf(Array);
    expect(embeddings.length).toBe(2);
    expect(embeddings[0].length).toBe(1536);
  });

  it('should create vector store', async () => {
    const { createVectorStore } = await import('../src/index');
    const store = await createVectorStore('test-team');
    expect(store).toBeDefined();
  });

  it('should chunk and embed content', async () => {
    const { chunkAndEmbedContent } = await import('../src/index');
    const result = await chunkAndEmbedContent('test-team', 'Test content to chunk and embed', { source: 'test' });
    expect(result).toHaveProperty('ids');
    expect(result).toHaveProperty('chunks');
    expect(result.ids).toBeInstanceOf(Array);
  });

  it('should generate summary', async () => {
    const { generateSummary } = await import('../src/index');
    const summary = await generateSummary('Test content to summarize', 'MESSAGE', 'slack:general', 'Test Team');
    expect(summary).toBeDefined();
    expect(typeof summary).toBe('string');
  });

  it('should extract entities', async () => {
    const { extractEntities } = await import('../src/index');
    const entities = await extractEntities('Sarah from TeamWeave met with Mike at Google');
    expect(entities).toHaveProperty('people');
    expect(entities).toHaveProperty('organizations');
    expect(entities).toHaveProperty('dates');
    expect(entities).toHaveProperty('topics');
  });

  it('should extract knowledge graph', async () => {
    const { extractKnowledgeGraph } = await import('../src/index');
    const graph = await extractKnowledgeGraph('Sarah decided to use Next.js 14');
    expect(graph).toHaveProperty('nodes');
    expect(graph).toHaveProperty('edges');
    expect(graph.nodes).toBeInstanceOf(Array);
    expect(graph.edges).toBeInstanceOf(Array);
  });

  it('should extract reminders', async () => {
    const { extractReminders } = await import('../src/index');
    const reminders = await extractReminders('Follow up by Friday. Deadline is Dec 20.');
    expect(reminders).toBeInstanceOf(Array);
    expect(reminders.length).toBeGreaterThan(0);
  });

  it('should process memory content', async () => {
    const { processMemoryContent } = await import('../src/index');
    const result = await processMemoryContent(
      'test-team',
      'mem-1',
      'Team decided to use Next.js 14',
      'MESSAGE',
      'slack:general',
      'Test Team'
    );
    expect(result).toHaveProperty('summary');
    expect(result).toHaveProperty('entities');
    expect(result).toHaveProperty('knowledgeGraph');
    expect(result).toHaveProperty('reminders');
    expect(result).toHaveProperty('embedding');
  });
});