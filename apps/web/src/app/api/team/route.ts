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

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatarUrl: true, lastActiveAt: true } },
          },
        },
        _count: { select: { members: true, memories: true, integrations: true } },
      },
    });

    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    return NextResponse.json({ team });
  } catch (error) {
    console.error('GET /api/team error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, logoUrl, settings, teamId } = body;

    const targetTeamId = teamId || session.user.defaultTeamId;
    if (!targetTeamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: targetTeamId, userId: session.user.id } },
    });

    if (!membership || membership.role !== 'OWNER') {
      return NextResponse.json({ error: 'Only team owners can update team settings' }, { status: 403 });
    }

    const team = await prisma.team.update({
      where: { id: targetTeamId },
      data: {
        name: name ?? undefined,
        description: description ?? undefined,
        logoUrl: logoUrl ?? undefined,
        settings: settings ? { ...settings } : undefined,
      },
    });

    return NextResponse.json({ team });
  } catch (error) {
    console.error('PATCH /api/team error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}