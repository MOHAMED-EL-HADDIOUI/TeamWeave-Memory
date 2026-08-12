import { z } from 'zod';

// ============================================
// Auth Validation Schemas
// ============================================

export const EmailSchema = z.string().email('Invalid email address').max(255);
export const PasswordSchema = z.string().min(8, 'Password must be at least 8 characters').max(128);
export const NameSchema = z.string().min(1, 'Name is required').max(100);
export const TeamNameSchema = z.string().min(2, 'Team name must be at least 2 characters').max(100);
export const TeamSlugSchema = z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens');

export const RegisterInputSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
  name: NameSchema,
  teamName: TeamNameSchema.optional(),
  teamSlug: TeamSlugSchema.optional(),
  inviteToken: z.string().optional(),
});

export const LoginInputSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const InviteMemberInputSchema = z.object({
  email: EmailSchema,
  role: z.enum(['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']).default('MEMBER'),
});

// ============================================
// Memory Validation Schemas
// ============================================

export const MemoryTypeSchema = z.enum([
  'MESSAGE', 'EMAIL', 'DOCUMENT', 'FILE', 'TASK',
  'EVENT', 'NOTE', 'MEETING', 'DECISION', 'CONTACT',
]);

export const CreateMemoryInputSchema = z.object({
  title: z.string().max(500).optional(),
  content: z.string().min(1, 'Content is required').max(100000),
  type: MemoryTypeSchema.optional(),
  sourceId: z.string().max(255).optional(),
  sourceType: z.string().max(50).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  metadata: z.record(z.unknown()).optional(),
  visibility: z.enum(['team', 'private', 'shared']).default('team'),
});

export const UpdateMemoryInputSchema = z.object({
  title: z.string().max(500).optional(),
  content: z.string().min(1).max(100000).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  metadata: z.record(z.unknown()).optional(),
  visibility: z.enum(['team', 'private', 'shared']).optional(),
});

export const MemoryQueryParamsSchema = z.object({
  type: MemoryTypeSchema.optional(),
  tags: z.string().optional(),
  authorId: z.string().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  q: z.string().max(500).optional(),
});

// ============================================
// Search Validation Schemas
// ============================================

export const SearchInputSchema = z.object({
  query: z.string().min(1, 'Query is required').max(500),
  type: MemoryTypeSchema.optional(),
  tags: z.string().optional(),
  authorId: z.string().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  hybrid: z.boolean().default(true),
});

// ============================================
// Integration Validation Schemas
// ============================================

export const IntegrationTypeSchema = z.enum([
  'SLACK', 'GMAIL', 'OUTLOOK', 'GOOGLE_DRIVE',
  'ONEDRIVE', 'NOTION', 'LINEAR', 'GITHUB', 'JIRA', 'CONFLUENCE',
]);

export const CreateIntegrationInputSchema = z.object({
  type: IntegrationTypeSchema,
  name: z.string().min(1, 'Name is required').max(100),
  config: z.record(z.unknown()).optional(),
  credentials: z.record(z.unknown()).optional(),
});

// ============================================
// Reminder Validation Schemas
// ============================================

export const ReminderTypeSchema = z.enum([
  'FOLLOW_UP', 'DEADLINE', 'MEETING', 'TASK', 'CUSTOM',
]);

export const ReminderStatusSchema = z.enum([
  'PENDING', 'SNOOZED', 'COMPLETED', 'DISMISSED',
]);

export const CreateReminderInputSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  type: ReminderTypeSchema.default('CUSTOM'),
  dueAt: z.string().datetime('Invalid date format'),
  memoryId: z.string().optional(),
});

export const UpdateReminderInputSchema = z.object({
  status: ReminderStatusSchema.optional(),
  snoozedUntil: z.string().datetime().optional(),
});

export const ReminderQueryParamsSchema = z.object({
  status: ReminderStatusSchema.optional(),
  type: ReminderTypeSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  page: z.coerce.number().int().min(1).default(1),
});

// ============================================
// Knowledge Graph Validation Schemas
// ============================================

export const CreateGraphNodeInputSchema = z.object({
  type: z.string().min(1, 'Type is required').max(50),
  label: z.string().min(1, 'Label is required').max(200),
  properties: z.record(z.unknown()).optional(),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }).optional(),
});

export const CreateGraphEdgeInputSchema = z.object({
  sourceId: z.string().min(1, 'Source ID is required'),
  targetId: z.string().min(1, 'Target ID is required'),
  type: z.string().min(1, 'Type is required').max(50),
  properties: z.record(z.unknown()).optional(),
  weight: z.number().min(0).max(10).default(1.0),
});

// ============================================
// Team Validation Schemas
// ============================================

export const TeamUpdateInputSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
  logoUrl: z.string().url().optional(),
  settings: z.record(z.unknown()).optional(),
});

export const UpdateMemberRoleInputSchema = z.object({
  role: z.enum(['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']),
});

// ============================================
// Billing Validation Schemas
// ============================================

const UrlSchema = z.string().url('Invalid URL');

export const CreateCheckoutSessionInputSchema = z.object({
  priceId: z.string().min(1, 'Price ID is required'),
  successUrl: UrlSchema,
  cancelUrl: UrlSchema,
});

export const BillingPortalInputSchema = z.object({
  returnUrl: UrlSchema,
});

// ============================================
// Webhook Validation Schemas
// ============================================

export const SlackWebhookPayloadSchema = z.object({
  type: z.string(),
  challenge: z.string().optional(),
  team_id: z.string(),
  event: z.record(z.unknown()).optional(),
});

export const OutlookWebhookPayloadSchema = z.object({
  value: z.array(z.record(z.unknown())),
});

// ============================================
// Validation Helper Functions
// ============================================

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: z.ZodError };

export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): ValidationResult<T> {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

export function formatValidationErrors(error: z.ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.join('.');
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(issue.message);
  }
  return formatted;
}
