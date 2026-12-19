import { NextResponse } from "next/server";
import { getPublishedArticles } from "@/lib/content/service";

export const revalidate = 3600;

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://itworkswith.harshitborana.cloud";
  const { items } = await getPublishedArticles({ limit: 50 });

  const rssItems = items
    .map(
      (a) => `
    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${siteUrl}/articles/${escapeXml(a.slug)}</link>
      <guid>${siteUrl}/articles/${escapeXml(a.slug)}</guid>
      <description>${escapeXml(a.excerpt)}</description>
      <pubDate>${new Date(a.publishedAt || a.updatedAt).toUTCString()}</pubDate>
      <category>${escapeXml(a.category.name)}</category>
    </item>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>It Works With</title>
    <link>${siteUrl}</link>
    <description>Exploring. Securing. Building.</description>
    <language>en-us</language>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    ${rssItems}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}

