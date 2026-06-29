import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { vectorSearch, hybridSearch } from '@teamweave/db';
import { generateEmbedding } from '@teamweave/ai';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { query, type, tags, authorId, dateFrom, dateTo, limit = 20, hybrid = true, teamId } = body;

    const targetTeamId = teamId || session.user.defaultTeamId;
    if (!targetTeamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: targetTeamId, userId: session.user.id } },
    });

    if (!membership) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    if (!query || !query.trim()) {
      return NextResponse.json({ error: 'Query required' }, { status: 400 });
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

    const enrichedResults = await Promise.all(
      results.map(async (result) => {
        const memory = await prisma.memory.findUnique({
          where: { id: result.id },
          include: {
            author: { select: { id: true, name: true, email: true, avatarUrl: true } },
          },
        });
        return { ...result, memory };
      })
    );

    return NextResponse.json({ results: enrichedResults });
  } catch (error) {
    console.error('POST /api/search error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}