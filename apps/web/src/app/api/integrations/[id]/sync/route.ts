import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { auth } from '@/lib/auth';
import { syncSlackIntegration, syncGmailIntegration, syncGoogleDriveIntegration, syncOutlookIntegration } from '@teamweave/sync';
import { sanitizeError } from '@teamweave/core';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    // Always use session's default team, do not accept teamId from client
    const teamId = session.user.defaultTeamId;

    if (!teamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { userId_teamId: { teamId, userId: session.user.id } },
    });

    if (!membership || !['OWNER', 'ADMIN'].includes(membership.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const integration = await prisma.integration.findFirst({
      where: { id, teamId },
    });

    if (!integration) {
      return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
    }

    const syncJob = await prisma.syncJob.create({
      data: {
        integrationId: id,
        teamId,
        status: 'RUNNING',
        startedAt: new Date(),
      },
    });

    try {
      const context = { teamId, integrationId: id, userId: session.user.id! };

      switch (integration.type) {
        case 'SLACK':
          await syncSlackIntegration(context);
          break;
        case 'GMAIL':
          await syncGmailIntegration(context);
          break;
        case 'GOOGLE_DRIVE':
          await syncGoogleDriveIntegration(context);
          break;
        case 'OUTLOOK':
          await syncOutlookIntegration(context);
          break;
        default:
          throw new Error(`Unsupported integration type: ${integration.type}`);
      }

      await prisma.syncJob.update({
        where: { id: syncJob.id },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });
    } catch (error) {
      await prisma.syncJob.update({
        where: { id: syncJob.id },
        data: { status: 'FAILED', errorMessage: error instanceof Error ? error.message.slice(0, 200) : 'Sync failed', completedAt: new Date() },
      });
      throw error;
    }

    return NextResponse.json({ success: true, job: syncJob });
  } catch (error) {
    console.error('POST /api/integrations/[id]/sync error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}