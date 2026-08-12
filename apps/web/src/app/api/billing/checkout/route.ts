import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@teamweave/db';
import { auth } from '@/lib/auth';

import { createCheckoutSession } from '@teamweave/billing';
import { validateInput, formatValidationErrors, CreateCheckoutSessionInputSchema } from '@teamweave/core';
import { sanitizeError } from '@teamweave/core';

function validateRedirectUrl(url: string): string | null {
  try {
    const parsed = new URL(url, process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000');
    const allowedHosts = [
      new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').hostname,
      'localhost',
    ];
    if (!allowedHosts.includes(parsed.hostname)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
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
    const validation = validateInput(CreateCheckoutSessionInputSchema, body);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid input',
        details: formatValidationErrors(validation.errors),
      }, { status: 400 });
    }

    const { priceId, successUrl, cancelUrl } = validation.data;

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

    // Validate redirect URLs are on allowed domains
    const validatedSuccessUrl = validateRedirectUrl(successUrl);
    const validatedCancelUrl = validateRedirectUrl(cancelUrl);

    if (!validatedSuccessUrl || !validatedCancelUrl) {
      return NextResponse.json({ error: 'Invalid redirect URL' }, { status: 400 });
    }

    const sessionUrl = await createCheckoutSession(
      targetTeamId,
      priceId,
      validatedSuccessUrl,
      validatedCancelUrl
    );

    return NextResponse.json({ url: sessionUrl });
  } catch (error) {
    console.error('POST /api/billing/checkout error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
