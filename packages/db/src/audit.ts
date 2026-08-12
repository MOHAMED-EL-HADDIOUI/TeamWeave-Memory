import { Prisma } from '@prisma/client';
import { prisma } from './client';
import type { AuditAction } from '@prisma/client';

export interface AuditLogEntry {
  teamId: string;
  userId: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  oldData?: Record<string, unknown>;
  newData?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

export async function logAudit(entry: AuditLogEntry): Promise<void> {
  await prisma.auditLog.create({
    data: {
      teamId: entry.teamId,
      userId: entry.userId,
      action: entry.action,
      resourceType: entry.resourceType,
      resourceId: entry.resourceId,
      oldData: entry.oldData as Prisma.InputJsonValue | undefined,
      newData: entry.newData as Prisma.InputJsonValue | undefined,
      ipAddress: entry.ipAddress,
      userAgent: entry.userAgent,
      metadata: (entry.metadata || {}) as Prisma.InputJsonValue,
    },
  });
}

export async function getAuditLogs(
  teamId: string,
  options: {
    userId?: string;
    action?: AuditAction;
    resourceType?: string;
    resourceId?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  } = {}
) {
  const where: Record<string, unknown> = { teamId };

  if (options.userId) where.userId = options.userId;
  if (options.action) where.action = options.action;
  if (options.resourceType) where.resourceType = options.resourceType;
  if (options.resourceId) where.resourceId = options.resourceId;
  if (options.dateFrom || options.dateTo) {
    where.createdAt = {};
    if (options.dateFrom) (where.createdAt as Record<string, Date>).gte = options.dateFrom;
    if (options.dateTo) (where.createdAt as Record<string, Date>).lte = options.dateTo;
  }

  return prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: options.limit || 100,
    skip: options.offset || 0,
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
  });
}

export async function exportAuditLogs(
  teamId: string,
  dateFrom: Date,
  dateTo: Date,
  limit: number = 10000
): Promise<string> {
  const logs = await getAuditLogs(teamId, { dateFrom, dateTo, limit: Math.min(limit, 50000) });
  return JSON.stringify(logs, null, 2);
}