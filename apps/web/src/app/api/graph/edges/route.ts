import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { auth } from '@/lib/auth';

import { sanitizeError } from '@teamweave/core';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { sourceId, targetId, type, properties, weight } = body;

    // Always use session's default team, do not accept teamId from client
    const targetTeamId = session.user.defaultTeamId;
    if (!targetTeamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { userId_teamId: { teamId: targetTeamId, userId: session.user.id } },
    });

    if (!membership || !['OWNER', 'ADMIN', 'MEMBER'].includes(membership.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const graph = await prisma.knowledgeGraph.findUnique({
      where: { teamId: targetTeamId },
    });

    if (!graph) {
      return NextResponse.json({ error: 'Knowledge graph not found' }, { status: 404 });
    }

    const edge = await prisma.knowledgeEdge.create({
      data: {
        graphId: graph.id,
        sourceId,
        targetId,
        type,
        properties: properties || {},
        weight: weight || 1.0,
      },
    });

    return NextResponse.json({ edge }, { status: 201 });
  } catch (error) {
    console.error('POST /api/graph/edges error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
