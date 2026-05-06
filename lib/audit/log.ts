import { db } from '@/lib/db/client';
import { auditLogs } from '@/db/schema';

type AuditLogInput = {
  actorId?: string;
  actorRole: 'anon' | 'authenticated';
  action: string;
  resourceType: string;
  resourceId: string;
  metadataJson?: Record<string, unknown>;
};

export async function writeAuditLog(input: AuditLogInput): Promise<void> {
  await db.insert(auditLogs).values({
    actorId: input.actorId ?? null,
    actorRole: input.actorRole,
    action: input.action,
    resourceType: input.resourceType,
    resourceId: input.resourceId,
    metadataJson: input.metadataJson ?? null,
  });
}
