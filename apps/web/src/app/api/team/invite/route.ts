import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateInviteToken } from '@teamweave/db';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { email, role, teamId } = body;

    const targetTeamId = teamId || session.user.defaultTeamId;
    if (!targetTeamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: targetTeamId, userId: session.user.id } },
    });

    if (!membership || !['OWNER', 'ADMIN'].includes(membership.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const existingMember = await prisma.user.findUnique({ where: { email } });
    if (existingMember) {
      const existingMembership = await prisma.teamMember.findUnique({
        where: { teamId_userId: { teamId: targetTeamId, userId: existingMember.id } },
      });
      if (existingMembership) {
        return NextResponse.json({ error: 'User is already a member' }, { status: 400 });
      }
    }

    const invitation = await prisma.invitation.create({
      data: {
        email,
        teamId: targetTeamId,
        role: role || 'MEMBER',
        token: generateInviteToken(),
        invitedBy: session.user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // TODO: Send invitation email via Resend/SendGrid
    // await sendInvitationEmail(email, invitation.token, targetTeamId);

    return NextResponse.json({ invitation }, { status: 201 });
  } catch (error) {
    console.error('POST /api/team/invite error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}