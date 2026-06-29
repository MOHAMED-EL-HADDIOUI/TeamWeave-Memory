import { PrismaClient } from '@prisma/client';
import { hashValue, generateEncryptionKey, generateInviteToken } from './src/crypto';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo users
  const passwordHash = hashValue('password123');

  const sarah = await prisma.user.upsert({
    where: { email: 'sarah@teamweave.com' },
    update: {},
    create: {
      email: 'sarah@teamweave.com',
      name: 'Sarah Chen',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
      passwordHash,
      role: 'OWNER',
      timezone: 'America/Los_Angeles',
      locale: 'en',
      encryptionKey: generateEncryptionKey(),
    },
  });

  const mike = await prisma.user.upsert({
    where: { email: 'mike@teamweave.com' },
    update: {},
    create: {
      email: 'mike@teamweave.com',
      name: 'Mike Johnson',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike',
      passwordHash,
      role: 'ADMIN',
      timezone: 'America/New_York',
      locale: 'en',
      encryptionKey: generateEncryptionKey(),
    },
  });

  const alex = await prisma.user.upsert({
    where: { email: 'alex@teamweave.com' },
    update: {},
    create: {
      email: 'alex@teamweave.com',
      name: 'Alex Kim',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
      passwordHash,
      role: 'MEMBER',
      timezone: 'America/Los_Angeles',
      locale: 'en',
      encryptionKey: generateEncryptionKey(),
    },
  });

  const jordan = await prisma.user.upsert({
    where: { email: 'jordan@teamweave.com' },
    update: {},
    create: {
      email: 'jordan@teamweave.com',
      name: 'Jordan Smith',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jordan',
      passwordHash,
      role: 'MEMBER',
      timezone: 'Europe/London',
      locale: 'en',
      encryptionKey: generateEncryptionKey(),
    },
  });

  const taylor = await prisma.user.upsert({
    where: { email: 'taylor@teamweave.com' },
    update: {},
    create: {
      email: 'taylor@teamweave.com',
      name: 'Taylor Brown',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=taylor',
      passwordHash,
      role: 'VIEWER',
      timezone: 'Asia/Tokyo',
      locale: 'en',
      encryptionKey: generateEncryptionKey(),
    },
  });

  console.log('✅ Created 5 demo users');

  // Create demo team
  const team = await prisma.team.upsert({
    where: { slug: 'teamweave' },
    update: {},
    create: {
      name: 'TeamWeave',
      slug: 'teamweave',
      description: 'Building the future of team memory',
      ownerId: sarah.id,
      plan: 'pro',
      encryptionKey: generateEncryptionKey(),
      settings: {
        allowMemberInvites: true,
        defaultMemoryVisibility: 'team',
        retentionDays: 90,
        aiSummariesEnabled: true,
        knowledgeGraphEnabled: true,
      },
    },
  });

  console.log('✅ Created demo team');

  // Create team members
  await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: team.id, userId: sarah.id } },
    update: {},
    create: { teamId: team.id, userId: sarah.id, role: 'OWNER' },
  });

  await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: team.id, userId: mike.id } },
    update: {},
    create: { teamId: team.id, userId: mike.id, role: 'ADMIN' },
  });

  await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: team.id, userId: alex.id } },
    update: {},
    create: { teamId: team.id, userId: alex.id, role: 'MEMBER' },
  });

  await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: team.id, userId: jordan.id } },
    update: {},
    create: { teamId: team.id, userId: jordan.id, role: 'MEMBER' },
  });

  await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: team.id, userId: taylor.id } },
    update: {},
    create: { teamId: team.id, userId: taylor.id, role: 'VIEWER' },
  });

  console.log('✅ Created team members');

  // Create knowledge graph
  const graph = await prisma.knowledgeGraph.upsert({
    where: { teamId: team.id },
    update: {},
    create: {
      teamId: team.id,
      name: 'TeamWeave Knowledge Graph',
      description: 'Main knowledge graph for TeamWeave',
      settings: {
        autoExtractEntities: true,
        autoCreateRelations: true,
        confidenceThreshold: 0.7,
      },
    },
  });

  console.log('✅ Created knowledge graph');

  // Create sample memories
  const memories = [
    {
      teamId: team.id,
      authorId: sarah.id,
      type: 'DECISION' as const,
      sourceId: 'slack:general:123456',
      sourceType: 'slack',
      title: 'Q4 Architecture Decision',
      content: `Team decided to move forward with the new architecture proposal for Q4. 

Key decisions:
1. Adopt Next.js 14 with Server Components for all new frontend work
2. Migrate from Pages Router to App Router incrementally
3. Use React Server Components for data fetching
4. Implement streaming SSR for better perceived performance
5. Sarah will create the RFC document by EOD Friday

Rationale: Next.js 14 provides better performance, improved DX, and aligns with React's future direction. The App Router enables nested layouts, streaming, and better SEO out of the box.

Action items:
- Sarah: Create RFC document
- Mike: Set up CI/CD for App Router
- Alex: Migrate authentication components
- Team: Review and approve RFC by next Wednesday`,
      summary: 'Team adopted Next.js 14 with Server Components for Q4. Sarah to create RFC by Friday.',
      metadata: {
        channelId: 'general',
        channelName: 'general',
        ts: '1703123456.789',
        user: sarah.id,
        reactions: [{ name: 'thumbsup', count: 5 }, { name: 'rocket', count: 3 }],
      },
      tags: ['decision', 'architecture', 'q4', 'nextjs', 'rfc'],
      entities: {
        people: ['Sarah Chen', 'Mike Johnson', 'Alex Kim'],
        organizations: ['TeamWeave'],
        dates: ['2024-06-15'],
        topics: ['Architecture', 'Next.js', 'Frontend', 'Q4 Planning'],
        actionItems: ['Create RFC document', 'Set up CI/CD', 'Migrate auth components'],
        decisions: ['Adopt Next.js 14', 'Use Server Components', 'Incremental migration'],
        references: ['RFC-2024-Q4-ARCH'],
      },
      relations: [
        { type: 'RELATES_TO', targetLabel: 'Next.js 14', properties: { confidence: 0.9 } },
        { type: 'ASSIGNED_TO', targetLabel: 'Sarah Chen', properties: { action: 'Create RFC' } },
      ],
      visibility: 'team',
      sourceCreatedAt: new Date('2024-06-15T10:30:00Z'),
    },
    {
      teamId: team.id,
      authorId: mike.id,
      type: 'DOCUMENT' as const,
      sourceId: 'drive:1ABCD234',
      sourceType: 'google_drive',
      title: 'API Design Document v2.1',
      content: `# API Design Document v2.1

## Overview
This document describes the REST API design for TeamWeave Memory platform.

## Authentication Flow

### OAuth2 with PKCE
- Authorization Code Flow with PKCE for SPA clients
- Refresh token rotation enabled
- Access tokens: 15 min expiry
- Refresh tokens: 30 day expiry with rotation

### Token Endpoints
- POST /oauth/token - Exchange code for tokens
- POST /oauth/refresh - Refresh access token
- POST /oauth/revoke - Revoke tokens

### Scopes
- memories:read - Read memories
- memories:write - Create/update memories
- search:read - Semantic search
- graph:read - Knowledge graph access
- team:read - Team information

## Rate Limiting
- 100 requests/minute per API key
- 1000 requests/minute per user
- Burst allowance: 200 requests

## Error Responses
Standard RFC 7807 problem details format.`,
      summary: 'API Design Doc updated with OAuth2 refresh token rotation and PKCE guide.',
      metadata: {
        mimeType: 'text/markdown',
        webViewLink: 'https://drive.google.com/file/d/1ABCD234/view',
        parents: ['0ABCD1234'],
        size: 12450,
      },
      tags: ['api', 'auth', 'docs', 'oauth2', 'pkce'],
      entities: {
        people: ['Mike Johnson'],
        organizations: ['TeamWeave'],
        dates: ['2024-06-14'],
        topics: ['API Design', 'OAuth2', 'Authentication', 'PKCE'],
        actionItems: ['Review with security team', 'Update SDK docs'],
        decisions: ['Enable PKCE for all SPAs', 'Rotate refresh tokens'],
        references: ['RFC-6749', 'RFC-7636'],
      },
      relations: [
        { type: 'CREATED_BY', targetLabel: 'Mike Johnson', properties: {} },
        { type: 'RELATES_TO', targetLabel: 'Authentication Flow', properties: { confidence: 0.95 } },
      ],
      visibility: 'team',
      sourceCreatedAt: new Date('2024-06-14T14:20:00Z'),
    },
    {
      teamId: team.id,
      authorId: alex.id,
      type: 'MESSAGE' as const,
      sourceId: 'slack:engineering:789012',
      sourceType: 'slack',
      title: 'Payment Processing Hotfix Deployed',
      content: `Hotfix for the payment processing issue is now live! 🎉

The race condition in the webhook handler has been resolved. The issue was that concurrent webhook calls for the same order could cause duplicate processing.

Fix applied:
- Added idempotency key validation at the webhook entry point
- Implemented distributed lock using Redis for order processing
- Added duplicate detection with 24h TTL

Monitoring:
- Webhook success rate: 99.9% (up from 94.2%)
- Average processing time: 45ms (down from 120ms)
- Zero duplicate charges in last 2 hours

Rollback plan: Feature flag 'payment_webhook_v2' can disable the fix if issues arise.`,
      summary: 'Payment processing hotfix deployed - race condition in webhook handler resolved.',
      metadata: {
        channelId: 'engineering',
        channelName: 'engineering',
        ts: '1703120000.123',
        user: alex.id,
        reactions: [{ name: 'white_check_mark', count: 8 }, { name: 'fire', count: 4 }],
      },
      tags: ['bug', 'payment', 'hotfix', 'webhook', 'race-condition'],
      entities: {
        people: ['Alex Kim'],
        organizations: ['TeamWeave'],
        dates: ['2024-06-15'],
        topics: ['Payment Processing', 'Webhook', 'Bug Fix', 'Race Condition'],
        actionItems: ['Monitor for 24h', 'Update runbook'],
        decisions: ['Deploy hotfix immediately', 'Use Redis distributed lock'],
        references: ['INC-2024-0615-001', 'PR-2345'],
      },
      relations: [
        { type: 'FIXES', targetLabel: 'Payment Race Condition', properties: { severity: 'critical' } },
        { type: 'RELATES_TO', targetLabel: 'Webhook Handler', properties: {} },
      ],
      visibility: 'team',
      sourceCreatedAt: new Date('2024-06-15T08:15:00Z'),
    },
    {
      teamId: team.id,
      authorId: jordan.id,
      type: 'MEETING' as const,
      sourceId: 'cal:weekly-sync-456',
      sourceType: 'calendar',
      title: 'Weekly Team Sync - June 14',
      content: `**Weekly Team Sync Notes - June 14, 2024**

**Attendees:** Sarah Chen, Mike Johnson, Alex Kim, Jordan Smith, Taylor Brown

**Updates:**
- Sarah: Q4 architecture RFC in progress, target Friday
- Mike: API v2.1 docs published, OAuth2 PKCE implemented
- Alex: Payment hotfix deployed, monitoring stable
- Jordan: Search relevance improvements 15% better
- Taylor: New onboarding flow 80% complete

**Decisions:**
1. Move to weekly releases starting next sprint
2. Dedicate 20% capacity to tech debt
3. Prioritize search UX improvements

**Action Items:**
1. Sarah - Finalize RFC by Friday EOD
2. Mike - Review security implications of PKCE
3. Alex - Add webhook monitoring dashboard
4. Jordan - A/B test search ranking
5. Taylor - Complete onboarding flow by Wednesday

**Blockers:**
- API rate limits from third-party providers
- Need additional Redis capacity for distributed locks

**Next Meeting:** June 21, 2024, 10:00 AM PST`,
      summary: 'Weekly sync: Move to weekly releases, 20% tech debt, search UX priority. Blockers: API rate limits, Redis capacity.',
      metadata: {
        eventId: 'weekly-sync-456',
        calendarId: 'team@teamweave.com',
        attendees: ['sarah@teamweave.com', 'mike@teamweave.com', 'alex@teamweave.com', 'jordan@teamweave.com', 'taylor@teamweave.com'],
        location: 'Google Meet',
        meetLink: 'https://meet.google.com/abc-defg-hij',
      },
      tags: ['meeting', 'sync', 'action-items', 'weekly', 'decisions'],
      entities: {
        people: ['Sarah Chen', 'Mike Johnson', 'Alex Kim', 'Jordan Smith', 'Taylor Brown'],
        organizations: ['TeamWeave'],
        dates: ['2024-06-14', '2024-06-21'],
        topics: ['Weekly Sync', 'Q4 Planning', 'Tech Debt', 'Search', 'Onboarding'],
        actionItems: ['Finalize RFC', 'Review PKCE security', 'Add monitoring', 'A/B test search', 'Complete onboarding'],
        decisions: ['Weekly releases', '20% tech debt', 'Search UX priority'],
        references: [],
      },
      relations: [
        { type: 'HAS_ATTENDEE', targetLabel: 'Sarah Chen', properties: {} },
        { type: 'HAS_ATTENDEE', targetLabel: 'Mike Johnson', properties: {} },
        { type: 'HAS_ATTENDEE', targetLabel: 'Alex Kim', properties: {} },
      ],
      visibility: 'team',
      sourceCreatedAt: new Date('2024-06-14T10:00:00Z'),
    },
    {
      teamId: team.id,
      authorId: taylor.id,
      type: 'NOTE' as const,
      sourceId: 'manual:onboarding-ideas',
      sourceType: 'manual',
      title: 'Onboarding Flow Ideas',
      content: `Ideas for improving the new user onboarding experience:

1. **Interactive Product Tour**
   - Step-by-step guided tour of key features
   - Highlight: Search, Memories, Graph, Reminders
   - Allow users to skip or revisit later

2. **Sample Data Seeding**
   - Pre-populate with example memories
   - Show realistic search results immediately
   - Include different memory types

3. **Integration Setup Wizard**
   - Guided Slack/Gmail/Drive connection
   - Show sync progress in real-time
   - Celebrate first successful sync

4. **Personalization**
   - Ask about role (engineer, PM, designer, etc.)
   - Customize dashboard based on role
   - Suggest relevant integrations

5. **Progress Tracking**
   - Onboarding checklist with completion %
   - Celebrate milestones (first search, first memory, etc.)
   - Send encouragement emails

6. **Video Tutorials**
   - 2-min videos for each major feature
   - Embedded in relevant UI sections
   - Searchable video library

Metrics to track:
- Time to first value (search result)
- Integration connection rate
- 7-day retention
- Feature adoption rates`,
      summary: 'Onboarding improvement ideas: interactive tour, sample data, integration wizard, personalization, progress tracking, video tutorials.',
      metadata: {},
      tags: ['onboarding', 'ux', 'ideas', 'product', 'retention'],
      entities: {
        people: ['Taylor Brown'],
        organizations: ['TeamWeave'],
        dates: ['2024-06-13'],
        topics: ['Onboarding', 'User Experience', 'Retention', 'Product'],
        actionItems: ['Design tour flow', 'Create sample data', 'Build wizard', 'Record videos'],
        decisions: [],
        references: [],
      },
      relations: [],
      visibility: 'private',
      sourceCreatedAt: new Date('2024-06-13T16:45:00Z'),
    },
    {
      teamId: team.id,
      authorId: sarah.id,
      type: 'EMAIL' as const,
      sourceId: 'gmail:contract-renewal-789',
      sourceType: 'gmail',
      title: 'Contract Renewal - Acme Corp',
      content: `From: legal@acmecorp.com
To: sarah@teamweave.com
Subject: Contract Renewal - Acme Corp - Action Required by Dec 20

Hi Sarah,

Please review the updated terms for the Acme Corp renewal. Key changes:

1. **Contract Value**: Increased by 15% (from $120K to $138K annually)
2. **SLA Terms**: 
   - Uptime commitment: 99.9% → 99.95%
   - Response time: 4h → 2h for critical issues
   - Resolution time: 24h → 12h for critical issues
3. **Data Processing Addendum**: Updated for GDPR compliance
4. **Term**: 2 years with auto-renewal
5. **Termination**: 60-day notice (was 30 days)

Action required: Please review and respond by **December 20, 2024**.

The attached document contains the full terms. Let me know if you need clarification on any points.

Best regards,
Legal Team
Acme Corporation`,
      summary: 'Acme Corp contract renewal with 15% increase and new SLA terms. Review needed by Dec 20.',
      metadata: {
        messageId: 'contract-renewal-789',
        threadId: 'thread-456',
        labels: ['INBOX', 'IMPORTANT', 'CONTRACTS'],
        from: 'legal@acmecorp.com',
        to: ['sarah@teamweave.com'],
        cc: ['finance@teamweave.com'],
      },
      tags: ['contract', 'legal', 'acme', 'renewal', 'sla'],
      entities: {
        people: ['Sarah Chen'],
        organizations: ['Acme Corporation', 'TeamWeave'],
        dates: ['2024-12-20'],
        topics: ['Contract Renewal', 'SLA', 'Legal', 'GDPR'],
        actionItems: ['Review contract terms', 'Get finance approval', 'Respond by Dec 20'],
        decisions: [],
        references: ['ACME-CORP-2024-RENEWAL'],
      },
      relations: [
        { type: 'RELATES_TO', targetLabel: 'Acme Corporation', properties: { relationship: 'client' } },
        { type: 'ASSIGNED_TO', targetLabel: 'Sarah Chen', properties: { action: 'Review and respond' } },
      ],
      visibility: 'team',
      sourceCreatedAt: new Date('2024-06-14T11:30:00Z'),
    },
    {
      teamId: team.id,
      authorId: mike.id,
      type: 'TASK' as const,
      sourceId: 'linear:ENG-456',
      sourceType: 'linear',
      title: 'Implement Search Result Highlighting',
      content: `**Task**: Add keyword highlighting to search results

**Description**: When users search for terms, highlight matching text in result snippets to improve scanability.

**Requirements**:
- Highlight query terms in title and content snippets
- Support multiple query terms (different colors)
- Handle HTML entities safely
- Preserve existing styling
- Work with both keyword and semantic search

**Technical Approach**:
1. Modify search API to return match positions
2. Create React component for highlighted text
3. Add CSS for highlight styles
4. Handle edge cases (overlapping matches, special chars)

**Acceptance Criteria**:
- [ ] Single term highlights in yellow
- [ ] Multiple terms use distinct colors
- [ ] No XSS vulnerabilities
- [ ] Works with long content (truncation)
- [ ] Accessible (screen readers)

**Estimate**: 3 points
**Priority**: High
**Sprint**: Current`,
      summary: 'Implement keyword highlighting in search results for better scanability. 3 points, high priority.',
      metadata: {
        issueId: 'ENG-456',
        projectId: 'teamweave',
        assignee: mike.id,
        labels: ['frontend', 'search', 'ux'],
        storyPoints: 3,
        priority: 'high',
      },
      tags: ['task', 'search', 'ux', 'highlighting', 'frontend'],
      entities: {
        people: ['Mike Johnson'],
        organizations: ['TeamWeave'],
        dates: [],
        topics: ['Search', 'UX', 'Frontend', 'Highlighting'],
        actionItems: ['Modify API', 'Create component', 'Add styles', 'Test edge cases'],
        decisions: ['Use match positions from API', 'React component for highlighting'],
        references: ['ENG-456'],
      },
      relations: [
        { type: 'ASSIGNED_TO', targetLabel: 'Mike Johnson', properties: {} },
        { type: 'RELATES_TO', targetLabel: 'Search Feature', properties: {} },
      ],
      visibility: 'team',
      sourceCreatedAt: new Date('2024-06-13T09:00:00Z'),
    },
    {
      teamId: team.id,
      authorId: alex.id,
      type: 'FILE' as const,
      sourceId: 'drive:architecture-diagram-v3',
      sourceType: 'google_drive',
      title: 'System Architecture Diagram v3',
      content: `[Architecture Diagram - System Overview v3]

Components:
1. **Web App** (Next.js 14) - Vercel
2. **API Server** (Fastify) - Railway/Render
3. **Desktop App** (Electron) - Auto-updater
4. **PostgreSQL + pgvector** - Primary DB
5. **Redis** - Cache & Job Queue
6. **Supabase** - Auth & Realtime
7. **Workers** - Sync, AI Processing

Data Flow:
- User → Web App → API → Database
- Integrations → Workers → Queue → API → Database
- AI Processing → Workers → OpenAI → Database
- Real-time → Supabase → Web App

Security:
- TLS 1.3 everywhere
- AES-256-GCM for sensitive content
- Row Level Security (RLS)
- Audit logging all actions

Scaling:
- Horizontal API scaling
- Read replicas for search
- Worker auto-scaling by queue depth
- CDN for static assets`,
      summary: 'System architecture diagram v3 showing all components, data flow, security, and scaling strategy.',
      metadata: {
        mimeType: 'image/png',
        webViewLink: 'https://drive.google.com/file/d/ARCHv3/view',
        parents: ['0ABCD1234'],
        size: 245760,
        dimensions: { width: 1920, height: 1080 },
      },
      tags: ['architecture', 'diagram', 'system-design', 'infrastructure'],
      entities: {
        people: ['Alex Kim'],
        organizations: ['TeamWeave'],
        dates: ['2024-06-12'],
        topics: ['Architecture', 'System Design', 'Infrastructure', 'Scaling'],
        actionItems: ['Update with new auth flow', 'Add monitoring diagram'],
        decisions: ['Next.js 14 on Vercel', 'Fastify on Railway', 'pgvector for search'],
        references: ['ARCH-v2', 'RFC-2024-Q4-ARCH'],
      },
      relations: [
        { type: 'CREATED_BY', targetLabel: 'Alex Kim', properties: {} },
        { type: 'VERSION_OF', targetLabel: 'Architecture Diagram v2', properties: {} },
      ],
      visibility: 'team',
      sourceCreatedAt: new Date('2024-06-12T15:30:00Z'),
    },
  ];

  for (const memory of memories) {
    await prisma.memory.upsert({
      where: { id: memory.sourceId || `mem-${Date.now()}-${Math.random()}` },
      update: memory,
      create: memory,
    });
  }

  console.log('✅ Created 8 sample memories');

  // Create sample reminders
  const reminders = [
    {
      teamId: team.id,
      userId: sarah.id,
      type: 'FOLLOW_UP' as const,
      title: 'Follow up on Q4 budget approval',
      description: 'Check with finance team on Q4 budget approval status',
      dueAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: 'PENDING' as const,
      memoryId: memories[0].sourceId,
    },
    {
      teamId: team.id,
      userId: mike.id,
      type: 'DEADLINE' as const,
      title: 'Acme Corp contract review deadline',
      description: 'Review and respond to Acme Corp renewal terms',
      dueAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'PENDING' as const,
      memoryId: memories[5].sourceId,
    },
    {
      teamId: team.id,
      userId: alex.id,
      type: 'MEETING' as const,
      title: 'Weekly team sync',
      description: 'Regular Monday sync meeting',
      dueAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      status: 'PENDING' as const,
    },
    {
      teamId: team.id,
      userId: jordan.id,
      type: 'TASK' as const,
      title: 'Complete search highlighting feature',
      description: 'Finish ENG-456 search result highlighting',
      dueAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: 'PENDING' as const,
      memoryId: memories[7].sourceId,
    },
    {
      teamId: team.id,
      userId: taylor.id,
      type: 'CUSTOM' as const,
      title: 'Record onboarding tutorial videos',
      description: 'Record 2-min videos for each major feature',
      dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'PENDING' as const,
    },
  ];

  for (const reminder of reminders) {
    await prisma.reminder.create({
      data: reminder,
    });
  }

  console.log('✅ Created 5 sample reminders');

  // Create sample integrations
  const integrations = [
    {
      teamId: team.id,
      type: 'SLACK' as const,
      name: 'TeamWeave Workspace',
      config: { workspaceId: 'T123456', channels: ['general', 'engineering', 'random', 'design'] },
      credentials: { accessToken: 'xoxb-demo-token' },
      status: 'connected',
      lastSyncAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      syncCursor: '1703123456.789',
    },
    {
      teamId: team.id,
      type: 'GMAIL' as const,
      name: 'team@teamweave.com',
      config: { email: 'team@teamweave.com', labels: ['INBOX', 'IMPORTANT', 'CONTRACTS'] },
      credentials: { email: 'team@teamweave.com', refreshToken: 'demo-refresh' },
      status: 'connected',
      lastSyncAt: new Date(Date.now() - 30 * 60 * 1000),
      syncCursor: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      teamId: team.id,
      type: 'GOOGLE_DRIVE' as const,
      name: 'Team Shared Drive',
      config: { driveId: '0ABCD1234', folders: ['Projects', 'Docs', 'Architecture'] },
      credentials: { email: 'team@teamweave.com', refreshToken: 'demo-refresh' },
      status: 'connected',
      lastSyncAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      syncCursor: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      teamId: team.id,
      type: 'OUTLOOK' as const,
      name: 'Outlook Calendar',
      config: { email: 'team@teamweave.com' },
      credentials: { email: 'team@teamweave.com', accessToken: 'demo-token' },
      status: 'error',
      lastSyncAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      errorMessage: 'Token expired - reauthentication required',
    },
    {
      teamId: team.id,
      type: 'NOTION' as const,
      name: 'Engineering Wiki',
      config: { workspaceId: 'notion-ws-123' },
      credentials: { apiKey: 'secret-demo' },
      status: 'pending',
    },
    {
      teamId: team.id,
      type: 'LINEAR' as const,
      name: 'TeamWeave Project',
      config: { teamId: 'linear-team-456' },
      credentials: { apiKey: 'lin-demo' },
      status: 'disconnected',
    },
  ];

  for (const integration of integrations) {
    await prisma.integration.upsert({
      where: { teamId_type_name: { teamId: team.id, type: integration.type, name: integration.name } },
      update: integration,
      create: integration,
    });
  }

  console.log('✅ Created 6 sample integrations');

  // Create knowledge graph nodes and edges
  const nodes = [
    { graphId: graph.id, authorId: sarah.id, type: 'Project', label: 'TeamWeave Memory', properties: { description: 'AI-powered team knowledge base' }, color: '#0ea5e9', position: { x: 400, y: 200 } },
    { graphId: graph.id, authorId: sarah.id, type: 'Person', label: 'Sarah Chen', properties: { role: 'CEO' }, color: '#8b5cf6', position: { x: 200, y: 100 } },
    { graphId: graph.id, authorId: mike.id, type: 'Person', label: 'Mike Johnson', properties: { role: 'CTO' }, color: '#8b5cf6', position: { x: 600, y: 100 } },
    { graphId: graph.id, authorId: alex.id, type: 'Topic', label: 'Architecture', properties: { domain: 'System Design' }, color: '#22c55e', position: { x: 400, y: 350 } },
    { graphId: graph.id, authorId: mike.id, type: 'Document', label: 'API Design Doc v2.1', properties: { version: '2.1' }, color: '#3b82f6', position: { x: 600, y: 350 } },
    { graphId: graph.id, authorId: sarah.id, type: 'Decision', label: 'Use Next.js 14', properties: { date: '2024-06-15' }, color: '#f59e0b', position: { x: 200, y: 350 } },
    { graphId: graph.id, authorId: alex.id, type: 'Integration', label: 'Slack', properties: { type: 'Messaging' }, color: '#a855f7', position: { x: 100, y: 250 } },
    { graphId: graph.id, authorId: jordan.id, type: 'Integration', label: 'Gmail', properties: { type: 'Email' }, color: '#ef4444', position: { x: 700, y: 250 } },
    { graphId: graph.id, authorId: taylor.id, type: 'Topic', label: 'Q4 Planning', properties: { quarter: 'Q4 2024' }, color: '#22c55e', position: { x: 400, y: 50 } },
    { graphId: graph.id, authorId: sarah.id, type: 'Task', label: 'Create RFC', properties: { assignee: 'Sarah', dueDate: '2024-06-21' }, color: '#f97316', position: { x: 200, y: 450 } },
  ];

  const createdNodes = [];
  for (const node of nodes) {
    const created = await prisma.knowledgeNode.create({ data: node });
    createdNodes.push(created);
  }

  const edges = [
    { graphId: graph.id, sourceId: createdNodes[0].id, targetId: createdNodes[1].id, type: 'OWNS', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[0].id, targetId: createdNodes[2].id, type: 'OWNS', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[0].id, targetId: createdNodes[3].id, type: 'HAS_TOPIC', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[0].id, targetId: createdNodes[8].id, type: 'HAS_TOPIC', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[1].id, targetId: createdNodes[5].id, type: 'DECIDED', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[2].id, targetId: createdNodes[4].id, type: 'CREATED', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[3].id, targetId: createdNodes[5].id, type: 'RELATES_TO', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[6].id, targetId: createdNodes[0].id, type: 'SYNCED_TO', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[7].id, targetId: createdNodes[0].id, type: 'SYNCED_TO', properties: {} },
    { graphId: graph.id, sourceId: createdNodes[1].id, targetId: createdNodes[9].id, type: 'ASSIGNED_TO', properties: {} },
  ];

  for (const edge of edges) {
    await prisma.knowledgeEdge.create({ data: edge });
  }

  console.log('✅ Created knowledge graph with 10 nodes and 10 edges');

  // Create audit logs
  const auditLogs = [
    { teamId: team.id, userId: sarah.id, action: 'LOGIN' as const, resourceType: 'Session', resourceId: 'sess-1', ipAddress: '192.168.1.1', userAgent: 'Mozilla/5.0...' },
    { teamId: team.id, userId: sarah.id, action: 'CREATE' as const, resourceType: 'Memory', resourceId: memories[0].sourceId, newData: { title: memories[0].title }, ipAddress: '192.168.1.1' },
    { teamId: team.id, userId: mike.id, action: 'CREATE' as const, resourceType: 'Memory', resourceId: memories[1].sourceId, newData: { title: memories[1].title }, ipAddress: '192.168.1.2' },
    { teamId: team.id, userId: alex.id, action: 'SEARCH' as const, resourceType: 'Search', resourceId: 'search-1', newData: { query: 'budget planning', results: 5 }, ipAddress: '192.168.1.3' },
    { teamId: team.id, userId: sarah.id, action: 'INTEGRATION_SYNC' as const, resourceType: 'Integration', resourceId: '1', newData: { type: 'SLACK', itemsSynced: 47 }, ipAddress: '192.168.1.1' },
    { teamId: team.id, userId: mike.id, action: 'EXPORT_DATA' as const, resourceType: 'Export', resourceId: 'exp-1', newData: { format: 'JSON', count: 1234 }, ipAddress: '192.168.1.2' },
  ];

  for (const log of auditLogs) {
    await prisma.auditLog.create({ data: log });
  }

  console.log('✅ Created 6 sample audit logs');

  // Create billing events
  const billingEvents = [
    { teamId: team.id, userId: sarah.id, stripeEventId: 'evt_123', type: 'checkout.session.completed', status: 'succeeded', amount: 12000, currency: 'usd', metadata: { plan: 'pro' } },
    { teamId: team.id, userId: sarah.id, stripeEventId: 'evt_124', type: 'invoice.payment_succeeded', status: 'succeeded', amount: 12000, currency: 'usd', metadata: { period: '2024-06' } },
  ];

  for (const event of billingEvents) {
    await prisma.billingEvent.create({ data: event });
  }

  console.log('✅ Created 2 sample billing events');

  console.log('\n🎉 Database seed completed successfully!');
  console.log('\n📝 Demo credentials:');
  console.log('   Email: sarah@teamweave.com');
  console.log('   Password: password123');
  console.log('   Team: teamweave');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });