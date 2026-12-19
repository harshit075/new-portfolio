import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/security/auth";
import { isSameOriginRequest } from "@/lib/security/csrf";
import { recordAdminActivity } from "@/lib/security/audit";
import { projectInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.project.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOriginRequest(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = projectInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const created = await prisma.project.create({
    data: {
      title: parsed.data.title,
      slug: parsed.data.slug,
      summary: parsed.data.summary,
      stack: parsed.data.stack,
      repoUrl: parsed.data.repoUrl || null,
      liveUrl: parsed.data.liveUrl || null,
      featured: parsed.data.featured,
    },
  });
  await recordAdminActivity({
    actorId: session.sub,
    action: "CREATE_PROJECT",
    entityType: "Project",
    entityId: created.id,
    summary: `Created project "${created.title}"`,
  });
  return NextResponse.json({ item: created }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOriginRequest(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const deleted = await prisma.project.delete({ where: { id } }).catch(() => null);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await recordAdminActivity({
    actorId: session.sub,
    action: "DELETE_PROJECT",
    entityType: "Project",
    entityId: id,
    summary: `Deleted project "${deleted.title}"`,
  });
  return NextResponse.json({ ok: true });
}

