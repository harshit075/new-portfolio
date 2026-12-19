import { prisma } from "@/lib/db";
import {
  INITIAL_ARTICLES,
  INITIAL_CATEGORIES,
  INITIAL_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from "./seed-data";

export interface PublicArticleDTO {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  content: string;
  readingTime: number;
  featured: boolean;
  publishedAt: string | null;
  updatedAt: string;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  canonicalUrl: string | null;
  isSecurity: boolean;
  cveId: string | null;
  cvssScore: string | null;
  cvssVersion: string | null;
  affectedProduct: string | null;
  vulnClass: string | null;
  severity: string | null;
  researchStatus: string | null;
  disclosureStatus: string | null;
  remediation: string | null;
  securityRefs: string | null;
  testingEnv: string | null;
  disclosureNotes: string | null;
  labOnlyWarning: boolean;
  authorName: string;
  category: { name: string; slug: string };
  tags: Array<{ name: string; slug: string }>;
}

export interface PublicCategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  articleCount: number;
}

export interface PublicProjectDTO {
  id: string;
  title: string;
  slug: string;
  summary: string;
  stack: string[];
  repoUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
}

function getFallbackArticles(): PublicArticleDTO[] {
  const catMap = new Map(INITIAL_CATEGORIES.map((c) => [c.slug, c.name]));
  return INITIAL_ARTICLES.filter((a) => a.status === "PUBLISHED").map((a, idx) => ({
    id: `seed-${idx + 1}`,
    title: a.title,
    slug: a.slug,
    excerpt: a.excerpt,
    coverImage: null,
    content: a.content,
    readingTime: a.readingTime,
    featured: a.featured,
    publishedAt: a.publishedAt,
    updatedAt: a.publishedAt,
    seoTitle: null,
    seoDescription: null,
    ogImage: null,
    canonicalUrl: null,
    isSecurity: a.isSecurity,
    cveId: null,
    cvssScore: null,
    cvssVersion: null,
    affectedProduct: a.affectedProduct ?? null,
    vulnClass: a.vulnClass ?? null,
    severity: a.severity ?? null,
    researchStatus: a.researchStatus ?? null,
    disclosureStatus: a.disclosureStatus ?? null,
    remediation: a.remediation ?? null,
    securityRefs: null,
    testingEnv: a.testingEnv ?? null,
    disclosureNotes: a.disclosureNotes ?? null,
    labOnlyWarning: a.labOnlyWarning ?? false,
    authorName: DEFAULT_SITE_SETTINGS.authorName,
    category: {
      name: catMap.get(a.categorySlug) ?? a.categorySlug,
      slug: a.categorySlug,
    },
    tags: a.tags.map((t) => ({ name: t, slug: t })),
  }));
}

export async function getSiteSettings() {
  if (!process.env.DATABASE_URL) return DEFAULT_SITE_SETTINGS;
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (row) return row;
  } catch {
    // Fallback when DB is offline during build/preview
  }
  return DEFAULT_SITE_SETTINGS;
}

export async function getPublishedArticles(options?: {
  categorySlug?: string;
  tagSlug?: string;
  query?: string;
  limit?: number;
  offset?: number;
}): Promise<{ items: PublicArticleDTO[]; total: number }> {
  const { categorySlug, tagSlug, query, limit = 50, offset = 0 } = options ?? {};

  if (process.env.DATABASE_URL) {
    try {
    const where = {
      status: "PUBLISHED" as const,
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(tagSlug ? { tags: { some: { tag: { slug: tagSlug } } } } : {}),
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: "insensitive" as const } },
              { excerpt: { contains: query, mode: "insensitive" as const } },
              { content: { contains: query, mode: "insensitive" as const } },
              { category: { name: { contains: query, mode: "insensitive" as const } } },
              { tags: { some: { tag: { name: { contains: query, mode: "insensitive" as const } } } } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
        take: limit,
        skip: offset,
        include: {
          author: { select: { name: true } },
          category: { select: { name: true, slug: true } },
          tags: { include: { tag: { select: { name: true, slug: true } } } },
        },
      }),
      prisma.article.count({ where }),
    ]);

    return {
      total,
      items: rows.map((r) => ({
        id: r.id,
        title: r.title,
        slug: r.slug,
        excerpt: r.excerpt,
        coverImage: r.coverImage,
        content: r.content,
        readingTime: r.readingTime,
        featured: r.featured,
        publishedAt: r.publishedAt?.toISOString() ?? null,
        updatedAt: r.updatedAt.toISOString(),
        seoTitle: r.seoTitle,
        seoDescription: r.seoDescription,
        ogImage: r.ogImage,
        canonicalUrl: r.canonicalUrl,
        isSecurity: r.isSecurity,
        cveId: r.cveId,
        cvssScore: r.cvssScore,
        cvssVersion: r.cvssVersion,
        affectedProduct: r.affectedProduct,
        vulnClass: r.vulnClass,
        severity: r.severity,
        researchStatus: r.researchStatus,
        disclosureStatus: r.disclosureStatus,
        remediation: r.remediation,
        securityRefs: r.securityRefs,
        testingEnv: r.testingEnv,
        disclosureNotes: r.disclosureNotes,
        labOnlyWarning: r.labOnlyWarning,
        authorName: r.author.name,
        category: r.category,
        tags: r.tags.map((t) => t.tag),
      })),
    };
    } catch {
      // Fallback to seed data when DB is unreachable
    }
  }
  let items = getFallbackArticles();
    if (categorySlug) {
      items = items.filter((a) => a.category.slug === categorySlug);
    }
    if (tagSlug) {
      items = items.filter((a) => a.tags.some((t) => t.slug === tagSlug));
    }
    if (query) {
      const q = query.toLowerCase();
      items = items.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q) ||
          a.category.name.toLowerCase().includes(q) ||
          a.tags.some((t) => t.name.toLowerCase().includes(q))
      );
    }
    return {
      total: items.length,
      items: items.slice(offset, offset + limit),
    };
}

export async function getPublishedArticleBySlug(
  slug: string
): Promise<PublicArticleDTO | null> {
  if (!process.env.DATABASE_URL) {
    return getFallbackArticles().find((a) => a.slug === slug) ?? null;
  }
  try {
    const r = await prisma.article.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: {
        author: { select: { name: true } },
        category: { select: { name: true, slug: true } },
        tags: { include: { tag: { select: { name: true, slug: true } } } },
      },
    });
    if (!r) return null;
    return {
      id: r.id,
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt,
      coverImage: r.coverImage,
      content: r.content,
      readingTime: r.readingTime,
      featured: r.featured,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      updatedAt: r.updatedAt.toISOString(),
      seoTitle: r.seoTitle,
      seoDescription: r.seoDescription,
      ogImage: r.ogImage,
      canonicalUrl: r.canonicalUrl,
      isSecurity: r.isSecurity,
      cveId: r.cveId,
      cvssScore: r.cvssScore,
      cvssVersion: r.cvssVersion,
      affectedProduct: r.affectedProduct,
      vulnClass: r.vulnClass,
      severity: r.severity,
      researchStatus: r.researchStatus,
      disclosureStatus: r.disclosureStatus,
      remediation: r.remediation,
      securityRefs: r.securityRefs,
      testingEnv: r.testingEnv,
      disclosureNotes: r.disclosureNotes,
      labOnlyWarning: r.labOnlyWarning,
      authorName: r.author.name,
      category: r.category,
      tags: r.tags.map((t) => t.tag),
    };
  } catch {
    return getFallbackArticles().find((a) => a.slug === slug) ?? null;
  }
}

export async function getCategories(): Promise<PublicCategoryDTO[]> {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { articles: { where: { status: "PUBLISHED" } } } },
        },
      });
      return rows.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        articleCount: c._count.articles,
      }));
    } catch {
      // Fallback
    }
  }
  const articles = getFallbackArticles();
  return INITIAL_CATEGORIES.map((c, idx) => ({
    id: `cat-${idx + 1}`,
    name: c.name,
    slug: c.slug,
    description: c.description,
    articleCount: articles.filter((a) => a.category.slug === c.slug).length,
  }));
}

export async function getProjects(): Promise<PublicProjectDTO[]> {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await prisma.project.findMany({
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      });
      return rows.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        summary: p.summary,
        stack: p.stack,
        repoUrl: p.repoUrl,
        liveUrl: p.liveUrl,
        featured: p.featured,
      }));
    } catch {
      // Fallback
    }
  }
  return INITIAL_PROJECTS.map((p, idx) => ({
    id: `proj-${idx + 1}`,
    title: p.title,
    slug: p.slug,
    summary: p.summary,
    stack: p.stack,
    repoUrl: p.repoUrl,
    liveUrl: p.liveUrl ?? null,
    featured: p.featured,
  }));
}
