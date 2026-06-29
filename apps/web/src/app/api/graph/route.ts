import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get('teamId') || session.user.defaultTeamId;

    if (!teamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId: session.user.id } },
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
    console.error('GET /api/graph error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, label, properties, position, teamId } = body;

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
        authorId: session.user.id,
        type,
        label,
        properties: properties || {},
        position,
      },
    });

    return NextResponse.json({ node }, { status: 201 });
  } catch (error) {
    console.error('POST /api/graph/nodes error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}