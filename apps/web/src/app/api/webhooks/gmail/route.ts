import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { prisma } from '@teamweave/db';
import { verifyGoogleWebhook, handleGmailPush } from '@teamweave/sync';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const headersList = await headers();
    const channelId = headersList.get('x-goog-channel-id');
    const resourceId = headersList.get('x-goog-resource-id');
    const resourceState = headersList.get('x-goog-resource-state');
    const messageNumber = headersList.get('x-goog-message-number');

    if (!channelId) {
      return NextResponse.json({ error: 'Missing channel ID' }, { status: 400 });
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
    console.error('Gmail webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}