import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { getServerSession } from 'next-auth';
import { authOptions} authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { sourceId, targetId, type, properties, weight, teamId } = body;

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
    console.error('POST /api/graph/edges error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}