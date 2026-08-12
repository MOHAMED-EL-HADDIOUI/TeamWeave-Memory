import { prisma } from './client';

export interface VectorSearchResult {
  id: string;
  content: string;
  title: string | null;
  type: string;
  similarity: number;
  metadata: Record<string, unknown>;
  sourceCreatedAt: Date | null;
  authorId: string;
  tags: string[];
}

export interface VectorSearchOptions {
  teamId: string;
  queryEmbedding: number[];
  limit?: number;
  threshold?: number;
  types?: string[];
  tags?: string[];
  authorId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  excludeIds?: string[];
}

export async function vectorSearch(
  options: VectorSearchOptions
): Promise<VectorSearchResult[]> {
  const {
    teamId,
    queryEmbedding,
    limit = 20,
    threshold = 0.7,
    types,
    tags,
    authorId,
    dateFrom,
    dateTo,
    excludeIds,
  } = options;

  const conditions: string[] = [
    `m."teamId" = $1`,
    `m."deletedAt" IS NULL`,
    `m."embedding" IS NOT NULL`,
    `1 - (m."embedding" <=> $2) >= $3`,
  ];

  const params: unknown[] = [teamId, queryEmbedding, threshold];
  let paramIndex = 4;

  if (types && types.length > 0) {
    conditions.push(`m."type" = ANY($${paramIndex})`);
    params.push(types);
    paramIndex++;
  }

  if (tags && tags.length > 0) {
    conditions.push(`m."tags" && $${paramIndex}`);
    params.push(tags);
    paramIndex++;
  }

  if (authorId) {
    conditions.push(`m."authorId" = $${paramIndex}`);
    params.push(authorId);
    paramIndex++;
  }

  if (dateFrom) {
    conditions.push(`m."sourceCreatedAt" >= $${paramIndex}`);
    params.push(dateFrom);
    paramIndex++;
  }

  if (dateTo) {
    conditions.push(`m."sourceCreatedAt" <= $${paramIndex}`);
    params.push(dateTo);
    paramIndex++;
  }

  if (excludeIds && excludeIds.length > 0) {
    conditions.push(`m."id" != ALL($${paramIndex})`);
    params.push(excludeIds);
    paramIndex++;
  }

  const whereClause = conditions.join(' AND ');

  const query = `
    SELECT
      m."id",
      m."content",
      m."title",
      m."type",
      m."metadata",
      m."sourceCreatedAt",
      m."authorId",
      m."tags",
      1 - (m."embedding" <=> $2) as similarity
    FROM "Memory" m
    WHERE ${whereClause}
    ORDER BY similarity DESC
    LIMIT $${paramIndex}
  `;

  params.push(limit);

  const results = await prisma.$queryRawUnsafe(query, ...params) as VectorSearchResult[];
  return results;
}

export async function hybridSearch(
  teamId: string,
  query: string,
  queryEmbedding: number[],
  options: {
    limit?: number;
    vectorWeight?: number;
    keywordWeight?: number;
    types?: string[];
  } = {}
): Promise<VectorSearchResult[]> {
  const { limit = 20, vectorWeight = 0.7, keywordWeight = 0.3, types } = options;

  const conditions: string[] = [
    `m."teamId" = $1`,
    `m."deletedAt" IS NULL`,
    `m."embedding" IS NOT NULL`,
    `(m."content" ILIKE $2 OR m."title" ILIKE $2)`,
  ];

  const params: unknown[] = [teamId, `%${query}%`];
  let paramIndex = 3;

  if (types && types.length > 0) {
    conditions.push(`m."type" = ANY($${paramIndex})`);
    params.push(types);
    paramIndex++;
  }

  const whereClause = conditions.join(' AND ');

  const sqlQuery = `
    SELECT
      m."id",
      m."content",
      m."title",
      m."type",
      m."metadata",
      m."sourceCreatedAt",
      m."authorId",
      m."tags",
      (${vectorWeight} * (1 - (m."embedding" <=> $${paramIndex}))) +
      (${keywordWeight} * CASE
        WHEN m."content" ILIKE $2 AND m."title" ILIKE $2 THEN 1.0
        WHEN m."content" ILIKE $2 OR m."title" ILIKE $2 THEN 0.7
        ELSE 0.0
      END) as similarity
    FROM "Memory" m
    WHERE ${whereClause}
    ORDER BY similarity DESC
    LIMIT $${paramIndex + 1}
  `;

  params.push(queryEmbedding);
  params.push(limit);

  const results = await prisma.$queryRawUnsafe(sqlQuery, ...params) as VectorSearchResult[];
  return results;
}

export async function findSimilarMemories(
  memoryId: string,
  teamId: string,
  limit: number = 10
): Promise<VectorSearchResult[]> {
  const rows = await prisma.$queryRawUnsafe<{ embedding: string | null }[]>(
    'SELECT embedding::text FROM "Memory" WHERE id = $1',
    memoryId
  );
  const embedding = rows[0]?.embedding;
  if (!embedding) return [];

  const parsed = JSON.parse(embedding) as number[];
  return vectorSearch({
    teamId,
    queryEmbedding: parsed,
    limit: limit + 1,
    excludeIds: [memoryId],
  });
}

export async function getMemoryEmbedding(memoryId: string): Promise<number[] | null> {
  const rows = await prisma.$queryRawUnsafe<{ embedding: string | null }[]>(
    'SELECT embedding::text FROM "Memory" WHERE id = $1',
    memoryId
  );
  const embedding = rows[0]?.embedding;
  if (!embedding) return null;
  return JSON.parse(embedding) as number[];
}