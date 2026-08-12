-- TeamWeave Memory Database Initialization Script
-- Run this after creating the database to set up extensions and initial config

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Create custom types for audit logging
CREATE TYPE audit_action AS ENUM (
  'CREATE', 'READ', 'UPDATE', 'DELETE', 'EXPORT', 'SHARE',
  'ENCRYPT', 'DECRYPT', 'LOGIN', 'LOGOUT',
  'INTEGRATION_CONNECT', 'INTEGRATION_DISCONNECT', 'INTEGRATION_SYNC',
  'TEAM_INVITE', 'TEAM_JOIN', 'TEAM_LEAVE', 'ROLE_CHANGE',
  'SETTINGS_CHANGE', 'BILLING_CHANGE', 'EXPORT_DATA', 'DELETE_ACCOUNT'
);

-- Create indexes for better performance
-- These will be created by Prisma but good to have here for reference

-- Vector similarity search index (created by pgvector)
CREATE INDEX IF NOT EXISTS idx_memory_embedding ON "Memory" USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Full-text search index for hybrid search keyword matching
CREATE INDEX IF NOT EXISTS idx_memory_content_fts ON "Memory" USING gin (to_tsvector('english', coalesce(content, '')));

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_memory_team_deleted_created ON "Memory" ("teamId", "deletedAt", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS idx_memory_team_type_deleted ON "Memory" ("teamId", "type", "deletedAt");
CREATE INDEX IF NOT EXISTS idx_memory_team_author_deleted ON "Memory" ("teamId", "authorId", "deletedAt");
CREATE INDEX IF NOT EXISTS idx_memory_team_tags_deleted ON "Memory" ("teamId", "tags", "deletedAt") USING gin;

-- Audit log indexes
CREATE INDEX IF NOT EXISTS idx_auditlog_team_created ON "AuditLog" ("teamId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS idx_auditlog_user_created ON "AuditLog" ("userId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS idx_auditlog_resource ON "AuditLog" ("resourceType", "resourceId");

-- Sync job indexes
CREATE INDEX IF NOT EXISTS idx_syncjob_integration_status_started ON "SyncJob" ("integrationId", "status", "startedAt" DESC);

-- Reminder indexes
CREATE INDEX IF NOT EXISTS idx_reminder_team_user_status_due ON "Reminder" ("teamId", "userId", "status", "dueAt");
CREATE INDEX IF NOT EXISTS idx_reminder_team_snoozed ON "Reminder" ("teamId", "snoozedUntil") WHERE "snoozedUntil" IS NOT NULL;

-- Knowledge graph indexes
CREATE INDEX IF NOT EXISTS idx_kgnode_graph_type ON "KnowledgeNode" ("graphId", "type");
CREATE INDEX IF NOT EXISTS idx_kgedge_graph_source ON "KnowledgeEdge" ("graphId", "sourceId");
CREATE INDEX IF NOT EXISTS idx_kgedge_graph_target ON "KnowledgeEdge" ("graphId", "targetId");

-- Row Level Security Policies (for multi-tenancy)
-- These work with the Prisma middleware that sets app.current_team_id

ALTER TABLE "Team" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TeamMember" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Memory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Reminder" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "KnowledgeGraph" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "KnowledgeNode" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "KnowledgeEdge" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Integration" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SyncJob" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "BillingEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Invitation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ApiKey" ENABLE ROW LEVEL SECURITY;

-- Team isolation policies
CREATE POLICY team_isolation ON "Team" USING ("id" = current_setting('app.current_team_id', true));
CREATE POLICY team_member_isolation ON "TeamMember" USING ("teamId" = current_setting('app.current_team_id', true));
CREATE POLICY memory_isolation ON "Memory" USING ("teamId" = current_setting('app.current_team_id', true));
CREATE POLICY reminder_isolation ON "Reminder" USING ("teamId" = current_setting('app.current_team_id', true));
CREATE POLICY kg_isolation ON "KnowledgeGraph" USING ("teamId" = current_setting('app.current_team_id', true));
CREATE POLICY kgnode_isolation ON "KnowledgeNode" USING ("graphId" IN (SELECT "id" FROM "KnowledgeGraph" WHERE "teamId" = current_setting('app.current_team_id', true)));
CREATE POLICY kgedge_isolation ON "KnowledgeEdge" USING ("graphId" IN (SELECT "id" FROM "KnowledgeGraph" WHERE "teamId" = current_setting('app.current_team_id', true)));
CREATE POLICY integration_isolation ON "Integration" USING ("teamId" = current_setting('app.current_team_id', true));
CREATE POLICY syncjob_isolation ON "SyncJob" USING ("teamId" = current_setting('app.current_team_id', true));
CREATE POLICY auditlog_isolation ON "AuditLog" USING ("teamId" = current_setting('app.current_team_id', true));
CREATE POLICY billing_isolation ON "BillingEvent" USING ("teamId" = current_setting('app.current_team_id', true));
CREATE POLICY invitation_isolation ON "Invitation" USING ("teamId" = current_setting('app.current_team_id', true));

-- User can see their own data across teams
CREATE POLICY user_own_data ON "User" USING ("id" = current_setting('app.current_user_id', true));
CREATE POLICY user_sessions ON "Session" USING ("userId" = current_setting('app.current_user_id', true));
CREATE POLICY user_apikeys ON "ApiKey" USING ("userId" = current_setting('app.current_user_id', true));
CREATE POLICY user_memberships ON "TeamMember" USING ("userId" = current_setting('app.current_user_id', true));

-- Grant permissions (least-privilege)
GRANT USAGE ON SCHEMA public TO teamweave;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO teamweave;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO teamweave;

-- Default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO teamweave;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO teamweave;