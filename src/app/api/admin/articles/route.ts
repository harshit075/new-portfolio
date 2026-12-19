import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/security/auth";
import { isSameOriginRequest } from "@/lib/security/csrf";
import { recordAdminActivity } from "@/lib/security/audit";
import { articleInputSchema } from "@/lib/validation/schemas";
import { calculateReadingTime, slugify } from "@/lib/utils";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const articles = await prisma.article.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
    },
  });

  return NextResponse.json({ items: articles });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = articleInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const readingTime = calculateReadingTime(data.content);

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

  const article = await prisma.article.create({
    data: {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      coverImage: data.coverImage || null,
      content: data.content,
      categoryId: data.categoryId,
      status: data.status,
      featured: data.featured,
      readingTime,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
      seoTitle: data.seoTitle || null,
      seoDescription: data.seoDescription || null,
      ogImage: data.ogImage || null,
      canonicalUrl: data.canonicalUrl || null,
      isSecurity: data.isSecurity,
      cveId: data.cveId || null,
      cvssScore: data.cvssScore || null,
      cvssVersion: data.cvssVersion || null,
      affectedProduct: data.affectedProduct || null,
      vulnClass: data.vulnClass || null,
      severity: data.severity ?? null,
      researchStatus: data.researchStatus || null,
      disclosureStatus: data.disclosureStatus || null,
      remediation: data.remediation || null,
      securityRefs: data.securityRefs || null,
      testingEnv: data.testingEnv || null,
      disclosureNotes: data.disclosureNotes || null,
      labOnlyWarning: data.labOnlyWarning,
      authorId: session.sub,
      tags: {
        create: tagIds.map((tagId) => ({ tagId })),
      },
    },
  });

  await recordAdminActivity({
    actorId: session.sub,
    action: "CREATE_ARTICLE",
    entityType: "Article",
    entityId: article.id,
    summary: `Created article "${article.title}" (${article.status})`,
  });

  return NextResponse.json({ item: article }, { status: 201 });
}

