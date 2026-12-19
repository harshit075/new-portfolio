import type { MetadataRoute } from "next";
import { getCategories, getPublishedArticles } from "@/lib/content/service";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://itworkswith.harshitborana.cloud";

  const [{ items: articles }, categories] = await Promise.all([
    getPublishedArticles({ limit: 200 }),
    getCategories(),
  ]);

  const staticRoutes = [
    "",
    "/articles",
    "/categories",
    "/security",
    "/infrastructure",
    "/projects",
    "/about",
    "/now",
    "/uses",
    "/search",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  const articleRoutes = articles.map((a) => ({
    url: `${siteUrl}/articles/${a.slug}`,
    lastModified: new Date(a.updatedAt),
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${siteUrl}/category/${c.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...articleRoutes, ...categoryRoutes];
}

