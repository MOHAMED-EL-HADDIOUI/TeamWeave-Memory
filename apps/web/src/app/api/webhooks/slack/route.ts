import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { prisma } from '@teamweave/db';
import { verifySlackRequest, handleSlackEvent } from '@teamweave/sync';
import { sanitizeError } from '@teamweave/core';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const headersList = await headers();
    const timestamp = headersList.get('x-slack-request-timestamp');
    const signature = headersList.get('x-slack-signature');

    if (!timestamp || !signature) {
      return NextResponse.json({ error: 'Missing Slack headers' }, { status: 400 });
    }

    const isValid = verifySlackRequest(body, timestamp, signature);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const payload = JSON.parse(body);

    if (payload.type === 'url_verification') {
      return NextResponse.json({ challenge: payload.challenge });
    }

    if (payload.event) {
      await handleSlackEvent(payload.event, payload.team_id);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Slack webhook error:', sanitizeError(error));
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}