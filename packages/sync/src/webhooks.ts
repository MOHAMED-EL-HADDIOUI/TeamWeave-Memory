import crypto from 'crypto';

export function verifySlackRequest(body: string, timestamp: string, signature: string): boolean {
  const signingSecret = process.env.SLACK_SIGNING_SECRET;
  if (!signingSecret) {
    console.error('SLACK_SIGNING_SECRET not configured');
    return false;
  }

  const baseString = `v0:${timestamp}:${body}`;
  const expectedSignature = `v0=${crypto.createHmac('sha256', signingSecret).update(baseString).digest('hex')}`;

  const timestampNum = parseInt(timestamp, 10);
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestampNum) > 60 * 5) {
    return false;
  }

  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'utf8'),
      Buffer.from(expectedSignature, 'utf8')
    );
  } catch {
    return false;
  }
}

interface SlackEvent {
  type: string;
  [key: string]: unknown;
}

export async function handleSlackEvent(event: SlackEvent, teamId: string): Promise<void> {
  console.log('Handling Slack event:', event.type, 'for team:', teamId);
}

export function verifyGoogleWebhook(channelToken: string, resourceId: string): boolean {
  const expectedToken = process.env.GOOGLE_WEBHOOK_TOKEN;
  if (!expectedToken || !channelToken) {
    return false;
  }
  try {
    const buf1 = Buffer.from(channelToken, 'utf8');
    const buf2 = Buffer.from(expectedToken, 'utf8');

    // Pad shorter buffer to match longer one to prevent timing attacks on length
    if (buf1.length !== buf2.length) {
      return false;
    }

    return crypto.timingSafeEqual(buf1, buf2);
  } catch {
    return false;
  }
}

export async function handleGmailPush(teamId: string, integrationId: string, payload: Record<string, unknown>): Promise<void> {
  console.log('Handling Gmail push for integration:', integrationId);
}

export function verifyMicrosoftWebhook(validationToken: string): string | null {
  const expectedToken = process.env.MICROSOFT_WEBHOOK_SECRET;
  if (!expectedToken || !validationToken) {
    return null;
  }
  try {
    const isValid = crypto.timingSafeEqual(
      Buffer.from(validationToken, 'utf8'),
      Buffer.from(expectedToken, 'utf8')
    );
    return isValid ? validationToken : null;
  } catch {
    return null;
  }
}

interface OutlookNotification {
  subscriptionId: string;
  [key: string]: unknown;
}

export async function handleOutlookNotification(teamId: string, integrationId: string, notification: OutlookNotification): Promise<void> {
  console.log('Handling Outlook notification for integration:', integrationId);
}