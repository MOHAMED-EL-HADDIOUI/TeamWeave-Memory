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
    const type = searchParams.get('type');
    const tags = searchParams.get('tags')?.split(',');
    const authorId = searchParams.get('authorId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const q = searchParams.get('q');

    if (!teamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId: session.user.id } },
    });

    if (!membership) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const where: any = { teamId, deletedAt: null };
    if (type) where.type = type;
    if (tags?.length) where.tags = { hasSome: tags };
    if (authorId) where.authorId = authorId;
    if (q) {
      where.OR = [
        { content: { contains: q, mode: 'insensitive' } },
        { title: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [memories, total] = await Promise.all([
      prisma.memory.findMany({
        where,
        orderBy: { sourceCreatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          author: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      }),
      prisma.memory.count({ where }),
    ]);

    return NextResponse.json({ memories, total, page, limit });
  } catch (error) {
    console.error('GET /api/memories error:', error);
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
    const { title, content, type, sourceId, sourceType, tags, metadata, visibility, teamId } = body;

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

    const memory = await prisma.memory.create({
      data: {
        teamId: targetTeamId,
        authorId: session.user.id,
        title,
        content,
        type: type || 'NOTE',
        sourceId,
        sourceType,
        tags: tags || [],
        metadata: metadata || {},
        visibility: visibility || 'team',
      },
    });

    return NextResponse.json({ memory }, { status: 201 });
  } catch (error) {
    console.error('POST /api/memories error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}