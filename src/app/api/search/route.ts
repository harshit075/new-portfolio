import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPublishedArticles } from "@/lib/content/service";

const searchQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  category: z.string().trim().max(80).optional().default(""),
  tag: z.string().trim().max(80).optional().default(""),
  page: z.coerce.number().int().min(1).max(100).optional().default(1),
  limit: z.coerce.number().int().min(1).max(24).optional().default(10),
});

export async function GET(req: NextRequest) {
  const raw = {
    q: req.nextUrl.searchParams.get("q") ?? undefined,
    category: req.nextUrl.searchParams.get("category") ?? undefined,
    tag: req.nextUrl.searchParams.get("tag") ?? undefined,
    page: req.nextUrl.searchParams.get("page") ?? undefined,
    limit: req.nextUrl.searchParams.get("limit") ?? undefined,
  };

  const parsed = searchQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid search parameters", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { q, category, tag, page, limit } = parsed.data;
  const offset = (page - 1) * limit;

  const { items, total } = await getPublishedArticles({
    query: q || undefined,
    categorySlug: category || undefined,
    tagSlug: tag || undefined,
    limit,
    offset,
  });

  return NextResponse.json({
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

