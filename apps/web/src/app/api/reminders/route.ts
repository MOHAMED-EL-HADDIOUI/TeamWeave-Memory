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
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    if (!teamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId: session.user.id } },
    });

    if (!membership) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const where: any = { teamId, userId: session.user.id };
    if (status) where.status = status;
    if (type) where.type = type;

    const [reminders, total] = await Promise.all([
      prisma.reminder.findMany({
        where,
        orderBy: { dueAt: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          memory: { select: { id: true, title: true, type: true } },
        },
      }),
      prisma.reminder.count({ where }),
    ]);

    return NextResponse.json({ reminders, total, page, limit });
  } catch (error) {
    console.error('GET /api/reminders error:', error);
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
    const { title, description, type, dueAt, memoryId, teamId } = body;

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

    const reminder = await prisma.reminder.create({
      data: {
        teamId: targetTeamId,
        userId: session.user.id,
        title,
        description,
        type: type || 'CUSTOM',
        dueAt: new Date(dueAt),
        memoryId,
      },
    });

    return NextResponse.json({ reminder }, { status: 201 });
  } catch (error) {
    console.error('POST /api/reminders error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}