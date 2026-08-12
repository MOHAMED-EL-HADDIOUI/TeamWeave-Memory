import { NextRequest, NextResponse } from 'next/server';
import { Prisma, prisma } from '@teamweave/db';
import { auth } from '@/lib/auth';

import { validateInput, formatValidationErrors, CreateReminderInputSchema, ReminderQueryParamsSchema } from '@teamweave/core';
import { sanitizeError } from '@teamweave/core';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());

    // Validate query params
    const validation = validateInput(ReminderQueryParamsSchema, queryParams);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid query parameters',
        details: formatValidationErrors(validation.errors),
      }, { status: 400 });
    }

    const { status, type, limit: rawLimit, page: rawPage } = validation.data;
    const teamId = session.user.defaultTeamId;
    const limit = rawLimit ?? 20;
    const page = rawPage ?? 1;

    if (!teamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { userId_teamId: { teamId, userId: session.user.id } },
    });

    if (!membership) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const where: Prisma.ReminderWhereInput = { teamId, userId: session.user.id };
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
    console.error('GET /api/reminders error:', sanitizeError(error));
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
    const validation = validateInput(CreateReminderInputSchema, body);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid input',
        details: formatValidationErrors(validation.errors),
      }, { status: 400 });
    }

    const { title, description, type, dueAt, memoryId } = validation.data;

    // Always use session's default team, do not accept teamId from client
    const targetTeamId = session.user.defaultTeamId;
    if (!targetTeamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 });
    }

    const membership = await prisma.teamMember.findUnique({
      where: { userId_teamId: { teamId: targetTeamId, userId: session.user.id } },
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
    console.error('POST /api/reminders error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
