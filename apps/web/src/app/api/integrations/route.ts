import { NextRequest, NextResponse } from 'next/server';
import { Prisma, prisma } from '@teamweave/db';
import { encryptField } from '@teamweave/db';
import { auth } from '@/lib/auth';

import { validateInput, formatValidationErrors, CreateIntegrationInputSchema } from '@teamweave/core';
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

    const integrations = await prisma.integration.findMany({
      where: { teamId },
      include: {
        syncJobs: {
          orderBy: { startedAt: 'desc' },
          take: 5,
        },
      },
    });

    return NextResponse.json({ integrations });
  } catch (error) {
    console.error('GET /api/integrations error:', sanitizeError(error));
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

    // Validate input with shared schema
    const validation = validateInput(CreateIntegrationInputSchema, body);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid input',
        details: formatValidationErrors(validation.errors),
      }, { status: 400 });
    }

    const { type, name, config, credentials } = validation.data;

    // Always use session's default team, do not accept teamId from client
    const targetTeamId = session.user.defaultTeamId;
    if (!targetTeamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { userId_teamId: { teamId: targetTeamId, userId: session.user.id } },
    });

    if (!membership || !['OWNER', 'ADMIN'].includes(membership.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Encrypt credentials before storage
    const encryptionKey = process.env.ENCRYPTION_KEY;
    if (!encryptionKey) {
      return NextResponse.json({ error: 'Server configuration error: ENCRYPTION_KEY not set' }, { status: 500 });
    }
    const encryptedCredentials = credentials
      ? encryptField(JSON.stringify(credentials), encryptionKey)
      : {};

    const integration = await prisma.integration.create({
      data: {
        teamId: targetTeamId,
        type,
        name,
        config: (config || {}) as Prisma.InputJsonValue,
        credentials: encryptedCredentials,
        status: 'connected',
      },
    });

    return NextResponse.json({ integration }, { status: 201 });
  } catch (error) {
    console.error('POST /api/integrations error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
