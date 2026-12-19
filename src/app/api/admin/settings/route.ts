import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/security/auth";
import { isSameOriginRequest } from "@/lib/security/csrf";
import { recordAdminActivity } from "@/lib/security/audit";
import { siteSettingsSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return NextResponse.json({ item: settings });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOriginRequest(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const updated = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: { id: "default", ...parsed.data },
  });

  await recordAdminActivity({
    actorId: session.sub,
    action: "UPDATE_SETTINGS",
    entityType: "SiteSettings",
    entityId: "default",
    summary: "Updated publication site settings",
  });

  return NextResponse.json({ item: updated });
}

