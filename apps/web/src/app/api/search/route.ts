import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { vectorSearch, hybridSearch } from '@teamweave/db';
import { generateEmbedding } from '@teamweave/ai';
import { auth } from '@/lib/auth';

import { validateInput, formatValidationErrors, SearchInputSchema } from '@teamweave/core';
import { sanitizeError } from '@teamweave/core';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate input with shared schema
    const validation = validateInput(SearchInputSchema, body);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid input',
        details: formatValidationErrors(validation.errors),
      }, { status: 400 });
    }

    const { query, type, tags, authorId, dateFrom, dateTo, limit, hybrid } = validation.data;

    // Always use session's default team, do not accept teamId from client
    const targetTeamId = session.user.defaultTeamId;
    if (!targetTeamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { userId_teamId: { teamId: targetTeamId, userId: session.user.id } },
    });

    if (!membership) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const embedding = await generateEmbedding(query);

    let results;
    if (hybrid) {
      results = await hybridSearch(targetTeamId, query, embedding, {
        limit,
        types: type ? [type] : undefined,
      });
    } else {
      results = await vectorSearch({
        teamId: targetTeamId,
        queryEmbedding: embedding,
        limit,
        types: type ? [type] : undefined,
        tags: tags ? tags.split(',') : undefined,
        authorId,
        dateFrom: dateFrom ? new Date(dateFrom) : undefined,
        dateTo: dateTo ? new Date(dateTo) : undefined,
      });
    }

    // Fetch all memories in a single query instead of N+1
    const resultIds = results.map(r => r.id);
    const memories = await prisma.memory.findMany({
      where: { id: { in: resultIds } },
      include: {
        author: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
    });

    const memoryMap = new Map(memories.map(m => [m.id, m]));
    const enrichedResults = results.map(result => ({
      ...result,
      memory: memoryMap.get(result.id),
    }));

    return NextResponse.json({ results: enrichedResults });
  } catch (error) {
    console.error('POST /api/search error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
