import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { prisma } from '@teamweave/db';
import { verifyMicrosoftWebhook, handleOutlookNotification } from '@teamweave/sync';
import { sanitizeError } from '@teamweave/core';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const headersList = await headers();
    const validationToken = headersList.get('validationtoken');

    if (validationToken) {
      // Microsoft validation protocol — verify token matches expected secret
      const verified = verifyMicrosoftWebhook(validationToken);
      if (!verified) {
        return new NextResponse('Unauthorized', { status: 401 });
      }
      return new NextResponse(validationToken, { status: 200, headers: { 'Content-Type': 'text/plain' } });
    }

    const notifications = body.value;
    if (!notifications || !Array.isArray(notifications)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    for (const notification of notifications) {
      const subscriptionId = notification.subscriptionId;
      const integration = await prisma.integration.findFirst({
        where: { config: { path: ['subscriptionId'], equals: subscriptionId }, type: 'OUTLOOK' },
      });

      if (integration) {
        await handleOutlookNotification(integration.teamId, integration.id, notification);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Outlook webhook error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}