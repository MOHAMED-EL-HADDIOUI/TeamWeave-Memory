import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { auth } from '@/lib/auth';

import { sanitizeError } from '@teamweave/core';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Always use session's default team, do not accept teamId from client
    const teamId = session.user.defaultTeamId;

    if (!teamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { userId_teamId: { teamId, userId: session.user.id } },
    });

    if (!membership) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const graph = await prisma.knowledgeGraph.findUnique({
      where: { teamId },
      include: {
        nodes: {
          include: { author: { select: { id: true, name: true } } },
        },
        edges: true,
      },
    });

    return NextResponse.json({ graph });
  } catch (error) {
    console.error('GET /api/graph error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, label, properties, position } = body;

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

    let graph = await prisma.knowledgeGraph.findUnique({
      where: { teamId: targetTeamId },
    });

    if (!graph) {
      graph = await prisma.knowledgeGraph.create({
        data: { teamId: targetTeamId },
      });
    }

    const node = await prisma.knowledgeNode.create({
      data: {
        graphId: graph.id,
        authorId: session.user.id!,
        type,
        label,
        properties: properties || {},
        position,
      },
    });

    return NextResponse.json({ node }, { status: 201 });
  } catch (error) {
    console.error('POST /api/graph/nodes error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
