import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { ArticleBody } from "@/components/articles/ArticleBody";
import { SecurityAdvisoryCard } from "@/components/articles/SecurityAdvisoryCard";
import { extractTableOfContents, renderSafeMarkdown } from "@/lib/content/markdown";
import { getPublishedArticleBySlug } from "@/lib/content/service";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://itworkswith.harshitborana.cloud";
  const canonical = article.canonicalUrl || `${siteUrl}/articles/${article.slug}`;

  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: article.seoTitle || article.title,
      description: article.seoDescription || article.excerpt,
      url: canonical,
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt,
      authors: [article.authorName],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) notFound();

  const [html, toc] = await Promise.all([
    renderSafeMarkdown(article.content),
    Promise.resolve(extractTableOfContents(article.content)),
  ]);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://itworkswith.harshitborana.cloud";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Person", name: article.authorName },
    publisher: { "@type": "Organization", name: "It Works With" },
    mainEntityOfPage: `${siteUrl}/articles/${article.slug}`,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Articles", item: `${siteUrl}/articles` },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${siteUrl}/articles/${article.slug}`,
      },
    ],
  };

  return (
    <Container className="py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs font-mono text-muted flex items-center gap-2">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/articles" className="hover:text-foreground">
            Articles
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/category/${article.category.slug}`} className="hover:text-foreground">
            {article.category.name}
          </Link>
        </nav>

        <header className="space-y-4 border-b border-border pb-8 mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Badge variant={article.isSecurity ? "accent" : "default"}>
              {article.category.name}
            </Badge>
            <span aria-hidden="true">·</span>
            <time dateTime={article.publishedAt ?? undefined}>
              {formatDate(article.publishedAt)}
            </time>
            <span aria-hidden="true">·</span>
            <span>{article.readingTime} min read</span>
            <span aria-hidden="true">·</span>
            <span>By {article.authorName}</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold leading-tight text-foreground">
            {article.title}
          </h1>

          <p className="text-lg text-muted leading-relaxed">{article.excerpt}</p>
        </header>

        <SecurityAdvisoryCard article={article} />

        {toc.length > 0 && (
          <nav
            aria-label="Table of Contents"
            className="mb-8 rounded-lg border border-border bg-surface p-4"
          >
            <p className="font-mono text-xs uppercase tracking-wider text-muted mb-2.5">
              On this page
            </p>
            <ul className="space-y-1 text-sm">
              {toc.map((item) => (
                <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
                  <a
                    href={`#${item.id}`}
                    className="text-muted hover:text-accent transition-colors"
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <ArticleBody html={html} />

        {article.tags.length > 0 && (
          <footer className="mt-12 border-t border-border pt-6 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted uppercase">Tags:</span>
            {article.tags.map((tag) => (
              <Link
                key={tag.slug}
                href={`/search?tag=${encodeURIComponent(tag.slug)}`}
                className="rounded border border-border bg-surface px-2.5 py-0.5 font-mono text-xs text-muted hover:text-foreground"
              >
                #{tag.name}
              </Link>
            ))}
          </footer>
        )}
      </div>
    </Container>
  );
}

