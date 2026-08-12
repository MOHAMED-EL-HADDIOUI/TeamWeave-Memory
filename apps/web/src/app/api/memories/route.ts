import { NextRequest, NextResponse } from 'next/server';
import { Prisma, prisma } from '@teamweave/db';
import { auth } from '@/lib/auth';
import { validateInput, formatValidationErrors, CreateMemoryInputSchema, MemoryQueryParamsSchema } from '@teamweave/core';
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
    const validation = validateInput(MemoryQueryParamsSchema, queryParams);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid query parameters',
        details: formatValidationErrors(validation.errors),
      }, { status: 400 });
    }

    const { type, tags, authorId, dateFrom, dateTo, limit: rawLimit, page: rawPage, q } = validation.data;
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

    const where: Prisma.MemoryWhereInput = { teamId, deletedAt: null };
    if (type) where.type = type;
    if (tags) where.tags = { hasSome: tags.split(',') };
    if (authorId) where.authorId = authorId;
    if (dateFrom || dateTo) {
      where.sourceCreatedAt = {};
      if (dateFrom) (where.sourceCreatedAt as Prisma.DateTimeFilter).gte = new Date(dateFrom);
      if (dateTo) (where.sourceCreatedAt as Prisma.DateTimeFilter).lte = new Date(dateTo);
    }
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
    console.error('GET /api/memories error:', sanitizeError(error));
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
    const validation = validateInput(CreateMemoryInputSchema, body);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid input',
        details: formatValidationErrors(validation.errors),
      }, { status: 400 });
    }

    const { title, content, type, sourceId, sourceType, tags, metadata, visibility } = validation.data;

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
        metadata: (metadata || {}) as Prisma.InputJsonValue,
        visibility: visibility || 'team',
      },
    });

    return NextResponse.json({ memory }, { status: 201 });
  } catch (error) {
    console.error('POST /api/memories error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}