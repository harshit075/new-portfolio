import { prisma } from "@/lib/db";

export async function recordAdminActivity(params: {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
}) {
  try {
    await prisma.adminActivityLog.create({
      data: {
        actorId: params.actorId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        summary: params.summary,
      },
    });
  } catch {
    // Non-fatal if DB is offline in test/preview mode
  }
}

