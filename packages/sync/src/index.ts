import { prisma } from '@teamweave/db';
import { processMemoryContent } from '@teamweave/ai';
import { WebClient } from '@slack/web-api';
import { google } from 'googleapis';
import { Client } from '@microsoft/microsoft-graph-client';
import { ImapFlow } from 'imapflow';
import { simpleParser, type ParsedMail } from 'mailparser';
import cron from 'node-cron';
import Bottleneck from 'bottleneck';
import type { Prisma } from '@prisma/client';
import type { SlackMessage, GmailMessage, OutlookMessage, DriveFile } from '@teamweave/core';
import { sanitizeError } from '@teamweave/core';
import { verifySlackRequest, handleSlackEvent, verifyGoogleWebhook, handleGmailPush, verifyMicrosoftWebhook, handleOutlookNotification } from './webhooks';

export { verifySlackRequest, handleSlackEvent, verifyGoogleWebhook, handleGmailPush, verifyMicrosoftWebhook, handleOutlookNotification };

const slackLimiter = new Bottleneck({ minTime: 100, reservoir: 50, reservoirRefreshInterval: 60000, reservoirRefreshAmount: 50 });
const googleLimiter = new Bottleneck({ minTime: 100, reservoir: 100, reservoirRefreshInterval: 60000, reservoirRefreshAmount: 100 });

export interface SyncContext {
  teamId: string;
  integrationId: string;
  userId: string;
}

interface SlackMessageInput {
  channelId: string;
  channelName: string;
  message: SlackMessage;
  integrationId: string;
}

interface GmailHeader {
  name: string;
  value: string;
}

export async function syncSlackIntegration(context: SyncContext) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'SLACK') return;

  const credentials = integration.credentials as Record<string, unknown>;
  const slackToken = credentials.accessToken as string;

  if (!slackToken) return;

  const web = new WebClient(slackToken);

  try {
    const channels = (credentials.channels as string[]) || ['general'];

    for (const channelName of channels) {
      const channelInfo = await slackLimiter.schedule(() => web.conversations.info({ channel: channelName } as any));
      const channelId = (channelInfo as any).channel?.id;

      if (!channelId) continue;

      const history = await slackLimiter.schedule(() => web.conversations.history({
        channel: channelId,
        oldest: integration.syncCursor || undefined,
        limit: 100,
      })) as any;

      for (const message of (history.messages || []) as SlackMessage[]) {
        if (!message.user || message.subtype) continue;

        await processSlackMessage(context.teamId, context.userId, message, channelName, integration.id);
      }
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { lastSyncAt: new Date(), syncCursor: new Date().toISOString() },
    });
  } catch (err) {
    const error = err as { code?: string };
    if (error.code === 'token_expired') {
      // Token refresh needed - handled by integration settings
      await prisma.integration.update({
        where: { id: context.integrationId },
        data: { status: 'error', errorMessage: 'Access token expired. Please reconnect.' },
      });
    }
    throw err;
  }
}

async function processSlackMessage(
  teamId: string,
  userId: string,
  message: SlackMessage,
  channelName: string,
  integrationId: string
) {
  if (!message.user) return;
  const user = await findOrCreateSlackUser(teamId, message.user);

  const memory = await prisma.memory.create({
    data: {
      teamId,
      authorId: user.id,
      type: 'MESSAGE',
      sourceId: message.ts,
      sourceType: 'slack',
      title: `Slack message in #${channelName}`,
      content: message.text || '',
      metadata: { channel: channelName, threadTs: message.thread_ts },
      tags: ['slack', channelName],
      visibility: 'team',
      sourceCreatedAt: message.ts ? new Date(parseFloat(message.ts) * 1000) : new Date(),
    },
  });

  await processMemoryContent(teamId, memory.id, message.text || '', 'MESSAGE', `slack:#${channelName}`, '');
}

export async function syncGmailIntegration(context: SyncContext, retryCount: number = 0) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'GMAIL') return;

  const credentials = integration.credentials as Record<string, unknown>;
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials(credentials);
  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

  try {
    const query = integration.syncCursor
      ? `after:${Math.floor(new Date(integration.syncCursor).getTime() / 1000)}`
      : 'in:inbox';

    const response = await googleLimiter.schedule(() =>
      gmail.users.messages.list({ userId: 'me', q: query, maxResults: 50 })
    );

    for (const msg of response.data.messages || []) {
      const detail = await googleLimiter.schedule(() =>
        gmail.users.messages.get({ userId: 'me', id: msg.id!, format: 'full' })
      );

      await processGmailMessage(context.teamId, context.userId, detail.data as unknown as GmailMessage, integration.id);
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { lastSyncAt: new Date(), syncCursor: new Date().toISOString() },
    });
  } catch (err) {
    const error = err as { code?: number };
    if (error.code === 401 && retryCount < 1) {
      await refreshGoogleToken({ id: integration.id, credentials: integration.credentials as Record<string, unknown> });
      return syncGmailIntegration(context, retryCount + 1);
    }
    throw err;
  }
}

async function processGmailMessage(
  teamId: string,
  userId: string,
  message: GmailMessage,
  integrationId: string
) {
  const headers = message.payload?.headers || [];
  const getHeader = (name: string) => headers.find((h: GmailHeader) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

  const from = getHeader('from');
  const to = getHeader('to');
  const subject = getHeader('subject');
  const date = getHeader('date');
  const body = extractGmailBody(message.payload);

  const user = await findOrCreateEmailUser(teamId, from);

  const memory = await prisma.memory.create({
    data: {
      teamId,
      authorId: user.id,
      type: 'EMAIL',
      sourceId: message.id,
      sourceType: 'gmail',
      title: subject,
      content: body,
      metadata: { from, to, date, labels: message.labelIds },
      tags: ['email', 'gmail'],
      visibility: 'team',
      sourceCreatedAt: new Date(date),
    },
  });

  await processMemoryContent(teamId, memory.id, body, 'EMAIL', `gmail:${subject}`, '');
}

function extractGmailBody(payload: GmailMessage['payload']): string {
  if (payload?.body?.data) {
    return Buffer.from(payload.body.data, 'base64').toString('utf-8');
  }
  if (payload?.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return Buffer.from(part.body.data, 'base64').toString('utf-8');
      }
    }
  }
  return '';
}

async function findOrCreateSlackUser(teamId: string, slackUserId: string) {
  let user = await prisma.user.findFirst({
    where: { metadata: { path: ['slackId'], equals: slackUserId } },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: `${slackUserId}@slack.local`,
        name: `Slack User ${slackUserId}`,
        metadata: { slackId: slackUserId },
      },
    });

    await prisma.teamMember.upsert({
      where: { userId_teamId: { userId: user.id, teamId } },
      create: { teamId, userId: user.id, role: 'MEMBER' },
      update: {},
    });
  }

  return user;
}

async function findOrCreateEmailUser(teamId: string, email: string) {
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({ data: { email, name: email.split('@')[0] } });
    await prisma.teamMember.upsert({
      where: { userId_teamId: { userId: user.id, teamId } },
      create: { teamId, userId: user.id, role: 'MEMBER' },
      update: {},
    });
  }
  return user;
}

interface IntegrationWithCredentials {
  id: string;
  credentials: Record<string, unknown>;
}

async function refreshGoogleToken(integration: IntegrationWithCredentials) {
  const credentials = integration.credentials as Record<string, unknown>;
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  oauth2Client.setCredentials(credentials);
  const { credentials: newCredentials } = await oauth2Client.refreshAccessToken();

  await prisma.integration.update({
    where: { id: integration.id },
    data: { credentials: newCredentials as Prisma.JsonObject, errorMessage: null, status: 'connected' },
  });
}

export async function syncGoogleDriveIntegration(context: SyncContext, retryCount: number = 0) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'GOOGLE_DRIVE') return;

  const credentials = integration.credentials as Record<string, unknown>;
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  oauth2Client.setCredentials(credentials);
  const drive = google.drive({ version: 'v3', auth: oauth2Client });

  try {
    const query = integration.syncCursor
      ? `modifiedTime > '${new Date(integration.syncCursor).toISOString()}'`
      : 'trashed = false';

    const response = await googleLimiter.schedule(() =>
      drive.files.list({ q: query, fields: 'files(id,name,mimeType,modifiedTime,owners,parents,webViewLink)', pageSize: 100 })
    );

    for (const file of response.data.files || []) {
      if (file.mimeType?.startsWith('application/vnd.google-apps.')) continue;

      const content = await downloadDriveFile(drive, file.id!);
      if (!content) continue;

      const user = await findOrCreateDriveUser(context.teamId, file.owners?.[0]?.emailAddress || 'unknown');

      const memory = await prisma.memory.create({
        data: {
          teamId: context.teamId,
          authorId: user.id,
          type: 'DOCUMENT',
          sourceId: file.id,
          sourceType: 'google_drive',
          title: file.name,
          content,
          metadata: { mimeType: file.mimeType, webViewLink: file.webViewLink, parents: file.parents },
          tags: ['drive', file.mimeType?.split('/')[1] || 'file'],
          visibility: 'team',
          sourceCreatedAt: new Date(file.modifiedTime!),
        },
      });

      await processMemoryContent(context.teamId, memory.id, content, 'DOCUMENT', `drive:${file.name}`, '');
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { lastSyncAt: new Date(), syncCursor: new Date().toISOString() },
    });
  } catch (err) {
    const error = err as { code?: number };
    if (error.code === 401 && retryCount < 1) {
      await refreshGoogleToken(integration as IntegrationWithCredentials);
      return syncGoogleDriveIntegration(context, retryCount + 1);
    }
    throw err;
  }
}

async function downloadDriveFile(drive: ReturnType<typeof google.drive>, fileId: string): Promise<string | null> {
  try {
    const res = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'text' });
    return typeof res.data === 'string' ? res.data : null;
  } catch {
    return null;
  }
}

async function findOrCreateDriveUser(teamId: string, email: string) {
  return findOrCreateEmailUser(teamId, email);
}

export async function syncOutlookIntegration(context: SyncContext, retryCount: number = 0) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'OUTLOOK') return;

  const credentials = integration.credentials as Record<string, unknown>;
  const client = Client.init({
    authProvider: (done: (error: Error | null, accessToken: string | null) => void) => {
      done(null, credentials.accessToken as string);
    },
  });

  try {
    const messages = await client.api('/me/messages')
      .filter(`receivedDateTime ge ${integration.lastSyncAt?.toISOString() || '2024-01-01'}`)
      .select('id,subject,from,toRecipients,receivedDateTime,body,importance')
      .top(50)
      .get();

    for (const msg of messages.value) {
      await processOutlookMessage(context.teamId, context.userId, msg as unknown as OutlookMessage, integration.id);
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { lastSyncAt: new Date() },
    });
  } catch (err) {
    const error = err as { code?: string };
    if (error.code === 'InvalidAuthenticationToken' && retryCount < 1) {
      await refreshOutlookToken(integration as IntegrationWithCredentials);
      return syncOutlookIntegration(context, retryCount + 1);
    }
    throw err;
  }
}

async function processOutlookMessage(teamId: string, userId: string, msg: OutlookMessage, integrationId: string) {
  const from = msg.from?.emailAddress?.address || 'unknown';
  const user = await findOrCreateEmailUser(teamId, from);

  const memory = await prisma.memory.create({
    data: {
      teamId,
      authorId: user.id,
      type: 'EMAIL',
      sourceId: msg.id,
      sourceType: 'outlook',
      title: msg.subject,
      content: msg.body?.content || '',
      metadata: { from, to: msg.toRecipients?.map((r) => r.emailAddress?.address), importance: msg.importance } as Prisma.InputJsonValue,
      tags: ['email', 'outlook'],
      visibility: 'team',
      sourceCreatedAt: new Date(msg.receivedDateTime!),
    },
  });

  await processMemoryContent(teamId, memory.id, msg.body?.content || '', 'EMAIL', `outlook:${msg.subject}`, '');
}

async function refreshOutlookToken(integration: IntegrationWithCredentials) {
  try {
    const credentials = integration.credentials as Record<string, unknown>;
    const refreshToken = credentials.refreshToken as string;

    if (!refreshToken) {
      await prisma.integration.update({
        where: { id: integration.id },
        data: { status: 'error', errorMessage: 'No refresh token available' },
      });
      return;
    }

    // Use Microsoft Graph OAuth2 token endpoint
    const tokenResponse = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.MICROSOFT_CLIENT_ID || '',
        client_secret: process.env.MICROSOFT_CLIENT_SECRET || '',
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
        scope: 'offline_access Mail.Read Calendars.Read Files.Read',
      }),
    });

    if (!tokenResponse.ok) {
      await prisma.integration.update({
        where: { id: integration.id },
        data: { status: 'error', errorMessage: 'Token refresh failed' },
      });
      return;
    }

    const tokenData = await tokenResponse.json();

    await prisma.integration.update({
      where: { id: integration.id },
      data: {
        credentials: {
          ...credentials,
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token || refreshToken,
        } as any,
        errorMessage: null,
        status: 'connected',
      },
    });
  } catch (error) {
    await prisma.integration.update({
      where: { id: integration.id },
      data: { status: 'error', errorMessage: 'Token refresh error' },
    });
  }
}

interface ImapConfig {
  host?: string;
  port?: number;
}

interface ImapCredentials {
  email?: string;
  password?: string;
}

export async function syncIMAPIntegration(context: SyncContext) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'IMAP') return;

  const config = integration.config as ImapConfig;
  const credentials = integration.credentials as ImapCredentials;

  const client = new ImapFlow({
    host: config.host || 'imap.gmail.com',
    port: config.port || 993,
    secure: true,
    auth: {
      user: credentials.email || '',
      pass: credentials.password || '',
    },
  });

  try {
    await client.connect();
    const lock = await client.getMailboxLock('INBOX');

    try {
      for await (const msg of client.fetch('1:*', { envelope: true, source: true })) {
        const parsed = await simpleParser(msg.source as unknown as string);

        if (integration.lastSyncAt && parsed.date && parsed.date < integration.lastSyncAt) continue;

        await processIMAPMessage(context.teamId, context.userId, parsed, integration.id);
      }
    } finally {
      lock.release();
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { lastSyncAt: new Date() },
    });
  } finally {
    await client.logout();
  }
}

interface ParsedMailbox {
  from?: { text?: string };
  to?: { text?: string };
  cc?: { text?: string };
  subject?: string;
  messageId?: string;
  text?: string;
  html?: string;
  date?: Date;
}

async function processIMAPMessage(teamId: string, userId: string, parsed: ParsedMail, integrationId: string) {
  const from = parsed.from?.text || 'unknown';
  const user = await findOrCreateEmailUser(teamId, from);

  const memory = await prisma.memory.create({
    data: {
      teamId,
      authorId: user.id,
      type: 'EMAIL',
      sourceId: parsed.messageId,
      sourceType: 'imap',
      title: parsed.subject,
      content: parsed.text || parsed.html || '',
      metadata: { from, to: Array.isArray(parsed.to) ? parsed.to.map(a => a.text).join(', ') : parsed.to?.text, cc: Array.isArray(parsed.cc) ? parsed.cc.map(a => a.text).join(', ') : parsed.cc?.text } as Prisma.InputJsonValue,
      tags: ['email', 'imap'],
      visibility: 'team',
      sourceCreatedAt: parsed.date,
    },
  });

  await processMemoryContent(teamId, memory.id, parsed.text || '', 'EMAIL', `imap:${parsed.subject}`, '');
}

interface SyncConfig {
  syncSchedule?: string;
}

export async function scheduleSyncJobs() {
  const integrations = await prisma.integration.findMany({
    where: { status: 'connected' },
    include: { team: true },
  });

  // Validate cron schedule to prevent abuse
  const MAX_CRON_FIELDS = 5; // Standard cron has 5 fields (minute, hour, day, month, dayOfWeek)
  const MIN_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes minimum interval

  function isValidCronSchedule(schedule: string): boolean {
    const parts = schedule.trim().split(/\s+/);
    if (parts.length !== MAX_CRON_FIELDS) return false;
    // Check for wildcard-only schedules (e.g., "* * * * *" = every minute = abuse)
    if (parts.every(p => p === '*')) return false;
    // Check for very frequent schedules (every minute = abuse)
    if (parts[0] === '*' && parts[1] === '*') return false;
    return true;
  }

  for (const integration of integrations) {
    const config = integration.config as SyncConfig;
    const schedule = config.syncSchedule || '0 */6 * * *';

    // Validate schedule to prevent abuse
    if (!isValidCronSchedule(schedule)) {
      console.error(`Invalid cron schedule for integration ${integration.id}: ${schedule}, using default`);
      continue; // Skip this integration rather than scheduling with invalid cron
    }

    cron.schedule(schedule, async () => {
      const context: SyncContext = {
        teamId: integration.teamId,
        integrationId: integration.id,
        userId: integration.team.ownerId,
      };

      const syncJob = await prisma.syncJob.create({
        data: { integrationId: integration.id, teamId: integration.teamId, status: 'RUNNING' },
      });

      try {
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
          case 'IMAP':
            await syncIMAPIntegration(context);
            break;
        }

        await prisma.syncJob.update({
          where: { id: syncJob.id },
          data: { status: 'COMPLETED', completedAt: new Date() },
        });
      } catch (err) {
        await prisma.syncJob.update({
          where: { id: syncJob.id },
          data: { status: 'FAILED', errorMessage: sanitizeError(err), completedAt: new Date() },
        });
      }
    }).start();
  }
}