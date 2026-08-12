import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { prisma } from '@teamweave/db';
import { verifyGoogleWebhook, handleGmailPush } from '@teamweave/sync';
import { sanitizeError } from '@teamweave/core';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const headersList = await headers();
    const channelId = headersList.get('x-goog-channel-id');
    const resourceId = headersList.get('x-goog-resource-id');
    const resourceState = headersList.get('x-goog-resource-state');
    const messageNumber = headersList.get('x-goog-message-number');
    const channelToken = headersList.get('x-goog-channel-token');

    if (!channelId) {
      return NextResponse.json({ error: 'Missing channel ID' }, { status: 400 });
    }

    // Verify webhook signature if GOOGLE_WEBHOOK_TOKEN is configured
    if (process.env.GOOGLE_WEBHOOK_TOKEN && channelToken) {
      if (!verifyGoogleWebhook(channelToken, resourceId || '')) {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
      }
    }

    const integration = await prisma.integration.findFirst({
      where: { config: { path: ['channelId'], equals: channelId }, type: 'GMAIL' },
    });

    if (!integration) {
      return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
    }

    if (resourceState === 'sync') {
      return NextResponse.json({ ok: true });
    }

    await handleGmailPush(integration.teamId, integration.id, body);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Gmail webhook error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}