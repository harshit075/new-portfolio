import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/security/auth";
import { isSameOriginRequest } from "@/lib/security/csrf";
import { recordAdminActivity } from "@/lib/security/audit";
import { articleInputSchema } from "@/lib/validation/schemas";
import { calculateReadingTime, slugify } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      category: true,
      tags: { include: { tag: true } },
    },
  });
  if (!article) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ item: article });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const { id } = await params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = articleInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const nextStatus = data.status ?? existing.status;
  const publishedAt =
    nextStatus === "PUBLISHED" && !existing.publishedAt
      ? new Date()
      : existing.publishedAt;

  let tagUpdate:
    | { deleteMany: Record<string, never>; create: Array<{ tagId: string }> }
    | undefined;
  if (data.tagNames) {
    const tagIds: string[] = [];
    for (const rawName of data.tagNames) {
      const tagSlug = slugify(rawName);
      if (!tagSlug) continue;
      const tag = await prisma.tag.upsert({
        where: { slug: tagSlug },
        update: { name: rawName },
        create: { name: rawName, slug: tagSlug },
      });
      tagIds.push(tag.id);
    }
    tagUpdate = {
      deleteMany: {},
      create: tagIds.map((tagId) => ({ tagId })),
    };
  }

  const updated = await prisma.article.update({
    where: { id },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.slug !== undefined ? { slug: data.slug } : {}),
      ...(data.excerpt !== undefined ? { excerpt: data.excerpt } : {}),
      ...(data.coverImage !== undefined ? { coverImage: data.coverImage || null } : {}),
      ...(data.content !== undefined
        ? { content: data.content, readingTime: calculateReadingTime(data.content) }
        : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.status !== undefined ? { status: data.status, publishedAt } : {}),
      ...(data.featured !== undefined ? { featured: data.featured } : {}),
      ...(data.seoTitle !== undefined ? { seoTitle: data.seoTitle || null } : {}),
      ...(data.seoDescription !== undefined
        ? { seoDescription: data.seoDescription || null }
        : {}),
      ...(data.isSecurity !== undefined ? { isSecurity: data.isSecurity } : {}),
      ...(data.cveId !== undefined ? { cveId: data.cveId || null } : {}),
      ...(data.cvssScore !== undefined ? { cvssScore: data.cvssScore || null } : {}),
      ...(data.severity !== undefined ? { severity: data.severity ?? null } : {}),
      ...(data.remediation !== undefined ? { remediation: data.remediation || null } : {}),
      ...(data.labOnlyWarning !== undefined
        ? { labOnlyWarning: data.labOnlyWarning }
        : {}),
      ...(tagUpdate ? { tags: tagUpdate } : {}),
    },
  });

  await recordAdminActivity({
    actorId: session.sub,
    action: "UPDATE_ARTICLE",
    entityType: "Article",
    entityId: updated.id,
    summary: `Updated article "${updated.title}" (${updated.status})`,
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const { id } = await params;
  const deleted = await prisma.article.delete({ where: { id } }).catch(() => null);
  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await recordAdminActivity({
    actorId: session.sub,
    action: "DELETE_ARTICLE",
    entityType: "Article",
    entityId: deleted.id,
    summary: `Deleted article "${deleted.title}"`,
  });

  return NextResponse.json({ ok: true });
}

