import type { Prisma } from '@prisma/client';

// Re-export Prisma enums for convenience (some may fail if @prisma/client is not resolvable from this context)
// We locally define the ones used in this file to avoid TS2304 errors
export type {
  UserRole,
  IntegrationType,
  SyncStatus,
  MemoryType,
  ReminderType,
  ReminderStatus,
  AuditAction,
} from '@prisma/client';

export type TeamMemberRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';

// ============================================
// User & Auth Types
// ============================================

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  defaultTeamId?: string;
}

export interface AuthSession {
  user: AuthUser;
  accessToken?: string;
  provider?: string;
  expires: string;
}

export interface JWTPayload {
  id: string;
  email: string;
  name?: string;
  iat?: number;
  exp?: number;
}

// ============================================
// Team Types
// ============================================

export interface TeamContext {
  id: string;
  role: TeamMemberRole;
}

export interface TeamMemberWithUser {
  id: string;
  userId: string;
  teamId: string;
  role: TeamMemberRole;
  joinedAt: Date;
  user: {
    id: string;
    name: string | null;
    email: string;
    avatarUrl: string | null;
    lastActiveAt: Date | null;
  };
}

export interface TeamWithMembers {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  ownerId: string;
  plan: string;
  settings: Prisma.JsonValue;
  members: TeamMemberWithUser[];
  _count: {
    members: number;
    memories: number;
    integrations: number;
  };
}

// ============================================
// Memory Types
// ============================================

export interface CreateMemoryInput {
  title?: string;
  content: string;
  type?: string;
  sourceId?: string;
  sourceType?: string;
  tags?: string[];
  metadata?: Prisma.JsonValue;
  visibility?: string;
}

export interface UpdateMemoryInput {
  title?: string;
  content?: string;
  tags?: string[];
  metadata?: Prisma.JsonValue;
  visibility?: string;
}

export interface MemoryWithAuthor {
  id: string;
  teamId: string;
  authorId: string;
  type: string;
  sourceId: string | null;
  sourceType: string | null;
  title: string | null;
  content: string;
  summary: string | null;
  tags: string[];
  entities: Prisma.JsonValue;
  relations: Prisma.JsonValue;
  visibility: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  sourceCreatedAt: Date | null;
  author: {
    id: string;
    name: string | null;
    email: string;
    avatarUrl: string | null;
  };
}

// ============================================
// Integration Types
// ============================================

export interface CreateIntegrationInput {
  type: string;
  name: string;
  config?: Prisma.JsonValue;
  credentials?: Record<string, unknown>;
}

export interface IntegrationWithSyncJobs {
  id: string;
  teamId: string;
  type: string;
  name: string;
  config: Prisma.JsonValue;
  credentials: Prisma.JsonValue;
  status: string;
  lastSyncAt: Date | null;
  syncCursor: string | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
  syncJobs: SyncJobSummary[];
}

export interface SyncJobSummary {
  id: string;
  status: string;
  startedAt: Date | null;
  completedAt: Date | null;
  errorMessage: string | null;
}

// ============================================
// Reminder Types
// ============================================

export interface CreateReminderInput {
  title: string;
  description?: string;
  type?: string;
  dueAt: string;
  memoryId?: string;
}

export interface UpdateReminderInput {
  status?: string;
  snoozedUntil?: string;
}

export interface ReminderWithMemory {
  id: string;
  teamId: string;
  userId: string;
  memoryId: string | null;
  type: string;
  title: string;
  description: string | null;
  dueAt: Date;
  snoozedUntil: Date | null;
  status: string;
  createdAt: Date;
  memory?: {
    id: string;
    title: string | null;
    type: string;
  } | null;
}

// ============================================
// Knowledge Graph Types
// ============================================

export interface KnowledgeGraphData {
  id: string;
  teamId: string;
  name: string;
  settings: Prisma.JsonValue;
  nodes: KnowledgeNodeData[];
  edges: KnowledgeEdgeData[];
}

export interface KnowledgeNodeData {
  id: string;
  graphId: string;
  authorId: string;
  type: string;
  label: string;
  properties: Prisma.JsonValue;
  position: Prisma.JsonValue | null;
  author?: {
    id: string;
    name: string | null;
  };
}

export interface KnowledgeEdgeData {
  id: string;
  graphId: string;
  sourceId: string;
  targetId: string;
  type: string;
  properties: Prisma.JsonValue;
  weight: number;
}

export interface CreateGraphNodeInput {
  type: string;
  label: string;
  properties?: Prisma.JsonValue;
  position?: Prisma.JsonValue;
}

export interface CreateGraphEdgeInput {
  sourceId: string;
  targetId: string;
  type: string;
  properties?: Prisma.JsonValue;
  weight?: number;
}

// ============================================
// Billing Types
// ============================================

export interface CreateCheckoutSessionInput {
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}

export interface BillingPortalInput {
  returnUrl: string;
}

export interface PlanFeatures {
  members: number;
  memoriesPerMonth: number;
  integrations: string[] | string;
  search: string;
  retentionDays: number;
  support: string;
  sso: boolean;
  apiAccess: boolean;
  customIntegrations?: boolean;
  onPremise?: boolean;
  sla?: boolean;
  byok?: boolean;
}

// ============================================
// Sync Types
// ============================================

export interface SlackMessage {
  ts: string;
  user?: string;
  text?: string;
  subtype?: string;
  thread_ts?: string;
  reactions?: Array<{
    name: string;
    count: number;
  }>;
}

export interface GmailMessage {
  id: string;
  payload?: {
    headers?: Array<{
      name: string;
      value: string;
    }>;
    body?: {
      data?: string;
    };
    parts?: Array<{
      mimeType: string;
      body?: {
        data?: string;
      };
    }>;
  };
  labelIds?: string[];
}

export interface OutlookMessage {
  id: string;
  subject?: string;
  from?: {
    emailAddress?: {
      address?: string;
    };
  };
  toRecipients?: Array<{
    emailAddress?: {
      address?: string;
    };
  }>;
  receivedDateTime?: string;
  body?: {
    content?: string;
  };
  importance?: string;
}

export interface DriveFile {
  id?: string;
  name?: string;
  mimeType?: string;
  modifiedTime?: string;
  owners?: Array<{
    emailAddress?: string;
  }>;
  parents?: string[];
  webViewLink?: string;
}

// ============================================
// API Request/Response Types
// ============================================

export interface MemoryQueryParams {
  type?: string;
  tags?: string;
  authorId?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  offset?: number;
  q?: string;
  page?: number;
}

export interface SearchQueryParams {
  query: string;
  type?: string;
  tags?: string;
  authorId?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  hybrid?: boolean;
}

export interface ReminderQueryParams {
  status?: string;
  type?: string;
  limit?: number;
  page?: number;
}

export interface TeamUpdateInput {
  name?: string;
  description?: string;
  logoUrl?: string;
  settings?: Prisma.JsonValue;
}

export interface InviteMemberInput {
  email: string;
  role?: string;
}

export interface UpdateMemberRoleInput {
  role: string;
}

// ============================================
// Webhook Types
// ============================================

export interface SlackWebhookPayload {
  type: string;
  challenge?: string;
  team_id: string;
  event?: {
    type: string;
    [key: string]: unknown;
  };
}

export interface GmailWebhookHeaders {
  channelId: string | null;
  resourceId: string | null;
  resourceState: string | null;
  messageNumber: string | null;
}

export interface OutlookWebhookPayload {
  value: Array<{
    subscriptionId: string;
    [key: string]: unknown;
  }>;
}

// ============================================
// Utility Types
// ============================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Record<string, string[]>;
}

// ============================================
// FastifyAugmented Types
// ============================================

export interface FastifyRequest {
  user?: JWTPayload;
  team?: TeamContext;
}

export interface FastifyReply {
  code: (statusCode: number) => FastifyReply;
  send: (data: unknown) => FastifyReply;
}
