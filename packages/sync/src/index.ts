import { prisma } from '@teamweave/db';
import { processMemoryContent } from '@teamweave/ai';
import { WebClient } from '@slack/web-api';
import { google } from 'googleapis';
import { Client } from '@microsoft/microsoft-graph-client';
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import { CronJob } from 'node-cron';
import Bottleneck from 'bottleneck';

const slackLimiter = new Bottleneck({ minTime: 100, reservoir: 50, reservoirRefreshInterval: 60000, reservoirRefreshAmount: 50 });
const googleLimiter = new Bottleneck({ minTime: 100, reservoir: 100, reservoirRefreshInterval: 60000, reservoirRefreshAmount: 100 });

export interface SyncContext {
  teamId: string;
  integrationId: string;
  userId: string;
}

export async function syncSlackIntegration(context: SyncContext) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'SLACK') return;

  const client = new WebClient(integration.credentials.accessToken);
  const cursor = integration.syncCursor || undefined;

  try {
    const channels = await slackLimiter.schedule(() => client.conversations.list({ 
      types: 'public_channel,private_channel', 
      cursor,
      limit: 200 
    }));

    for (const channel of channels.channels || []) {
      if (!channel.id) continue;

      try {
        const messages = await slackLimiter.schedule(() => client.conversations.history({ 
          channel: channel.id, 
          limit: 100,
          oldest: integration.lastSyncAt?.toISOString(),
        }));

        for (const msg of messages.messages || []) {
          if (!msg.text || msg.subtype === 'bot_message') continue;

          const memory = await createMemoryFromSlack(context.teamId, context.userId, {
            channelId: channel.id,
            channelName: channel.name || 'unknown',
            message: msg,
            integrationId: context.integrationId,
          });

          await processMemoryContent(
            context.teamId,
            memory.id,
            msg.text,
            'MESSAGE',
            `slack:#${channel.name}`,
            integration.team.name
          );
        }
      } catch (err) {
        console.error(`Failed to sync channel ${channel.name}:`, err);
      }
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { 
        lastSyncAt: new Date(),
        syncCursor: channels.response_metadata?.next_cursor || null,
      },
    });
  } catch (err) {
    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { errorMessage: String(err), status: 'error' },
    });
    throw err;
  }
}

async function createMemoryFromSlack(
  teamId: string,
  userId: string,
  data: { channelId: string; channelName: string; message: any; integrationId: string }
) {
  const user = await findOrCreateSlackUser(teamId, data.message.user);
  
  return prisma.memory.create({
    data: {
      teamId,
      authorId: user.id,
      type: 'MESSAGE',
      sourceId: `${data.channelId}:${data.message.ts}`,
      sourceType: 'slack',
      title: `#${data.channelName}`,
      content: data.message.text || '',
      metadata: {
        channelId: data.channelId,
        channelName: data.channelName,
        ts: data.message.ts,
        threadTs: data.message.thread_ts,
        user: data.message.user,
        reactions: data.message.reactions,
      },
      tags: ['slack', data.channelName],
      visibility: 'team',
    },
  });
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
      where: { teamId_userId: { teamId, userId: user.id } },
      create: { teamId, userId: user.id, role: 'MEMBER' },
      update: {},
    });
  }

  return user;
}

export async function syncGmailIntegration(context: SyncContext) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'GMAIL') return;

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  _URI
  );

  oauth2Client.setCredentials(integration.credentials);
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

      await processGmailMessage(context.teamId, context.userId, detail.data, integration.id);
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { lastSyncAt: new Date(), syncCursor: new Date().toISOString() },
    });
  } catch (err) {
    if ((err as any).code === 401) {
      await refreshGoogleToken(integration);
      return syncGmailIntegration(context);
    }
    throw err;
  }
}

async function processGmailMessage(
  teamId: string,
  userId: string,
  message: any,
  integrationId: string
) {
  const headers = message.payload?.headers || [];
  const getHeader = (name: string) => headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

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

function extractGmailBody(payload: any): string {
  if (payload.body?.data) {
    return Buffer.from(payload.body.data, 'base64').toString('utf-8');
  }
  if (payload.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return Buffer.from(part.body.data, 'base64').toString('utf-8');
      }
    }
  }
  return '';
}

async function findOrCreateEmailUser(teamId: string, email: string) {
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({ data: { email, name: email.split('@')[0] } });
    await prisma.teamMember.upsert({
      where: { teamId_userId: { teamId, userId: user.id } },
      create: { teamId, userId: user.id, role: 'MEMBER' },
      update: {},
    });
  }
  return user;
}

async function refreshGoogleToken(integration: any) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  oauth2Client.setCredentials(integration.credentials);
  const { credentials } = await oauth2Client.refreshAccessToken();
  
  await prisma.integration.update({
    where: { id: integration.id },
    data: { credentials, errorMessage: null, status: 'connected' },
  });
}

export async function syncGoogleDriveIntegration(context: SyncContext) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'GOOGLE_DRIVE') return;

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  oauth2Client.setCredentials(integration.credentials);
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

      const user = await findOrCreateDriveUser(teamId, file.owners?.[0]?.emailAddress || 'unknown');

      const memory = await prisma.memory.create({
        data: {
          teamId,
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

      await processMemoryContent(teamId, memory.id, content, 'DOCUMENT', `drive:${file.name}`, '');
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { lastSyncAt: new Date(), syncCursor: new Date().toISOString() },
    });
  } catch (err) {
    if ((err as any).code === 401) {
      await refreshGoogleToken(integration);
      return syncGoogleDriveIntegration(context);
    }
    throw err;
  }
}

async function downloadDriveFile(drive: any, fileId: string): Promise<string | null> {
  try {
    const res = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'text' });
    return res.data;
  } catch {
    return null;
  }
}

async function findOrCreateDriveUser(teamId: string, email: string) {
  return findOrCreateEmailUser(teamId, email);
}

export async function syncOutlookIntegration(context: SyncContext) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'OUTLOOK') return;

  const client = Client.init({
    authProvider: (done) => done(null, integration.credentials.accessToken),
  });

  try {
    const messages = await client.api('/me/messages')
      .filter(`receivedDateTime ge ${integration.lastSyncAt?.toISOString() || '2024-01-01'}`)
      .select('id,subject,from,toRecipients,receivedDateTime,body,importance')
      .top(50)
      .get();

    for (const msg of messages.value) {
      await processOutlookMessage(context.teamId, context.userId, msg, integration.id);
    }

    await prisma.integration.update({
      where: { id: context.integrationId },
      data: { lastSyncAt: new Date() },
    });
  } catch (err) {
    if ((err as any).code === 'InvalidAuthenticationToken') {
      await refreshOutlookToken(integration);
      return syncOutlookIntegration(context);
    }
    throw err;
  }
}

async function processOutlookMessage(teamId: string, userId: string, msg: any, integrationId: string) {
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
      metadata: { from, to: msg.toRecipients?.map((r: any) => r.emailAddress?.address), importance: msg.importance },
      tags: ['email', 'outlook'],
      visibility: 'team',
      sourceCreatedAt: new Date(msg.receivedDateTime),
    },
  });

  await processMemoryContent(teamId, memory.id, msg.body?.content || '', 'EMAIL', `outlook:${msg.subject}`, '');
}

async function refreshOutlookToken(integration: any) {
  // Implement Microsoft Graph token refresh
  await prisma.integration.update({
    where: { id: integration.id },
    data: { errorMessage: null, status: 'connected' },
  });
}

export async function syncIMAPIntegration(context: SyncContext) {
  const integration = await prisma.integration.findUnique({
    where: { id: context.integrationId },
    include: { team: true },
  });

  if (!integration || integration.type !== 'GMAIL') return;

  const client = new ImapFlow({
    host: integration.config.host || 'imap.gmail.com',
    port: integration.config.port || 993,
    secure: true,
    auth: {
      user: integration.credentials.email,
      pass: integration.credentials.password,
    },
  });

  try {
    await client.connect();
    const lock = await client.getMailboxLock('INBOX');

    try {
      for await (const msg of client.fetch('1:*', { envelope: true, body: true })) {
        const parsed = await simpleParser(msg.body);
        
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

async function processIMAPMessage(teamId: string, userId: string, parsed: any, integrationId: string) {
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
      metadata: { from, to: parsed.to?.text, cc: parsed.cc?.text },
      tags: ['email', 'imap'],
      visibility: 'team',
      sourceCreatedAt: parsed.date,
    },
  });

  await processMemoryContent(teamId, memory.id, parsed.text || '', 'EMAIL', `imap:${parsed.subject}`, '');
}

export function scheduleSyncJobs() {
  const integrations = await prisma.integration.findMany({
    where: { status: 'connected' },
    include: { team: true },
  });

  for (const integration of integrations) {
    const schedule = integration.config.syncSchedule || '0 */6 * * *';
    
    new CronJob(schedule, async () => {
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
        }
        
        await prisma.syncJob.update({
          where: { id: syncJob.id },
          data: { status: 'COMPLETED', completedAt: new Date() },
        });
      } catch (err) {
        await prisma.syncJob.update({
          where: { id: syncJob.id },
          data: { status: 'FAILED', errorMessage: String(err), completedAt: new Date() },
        });
      }
    }).start();
  }
}