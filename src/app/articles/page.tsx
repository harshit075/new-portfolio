import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { getPublishedArticles, getCategories } from "@/lib/content/service";

export const metadata: Metadata = {
  title: "Articles",
  description: "Engineering essays, security research, cloud infrastructure, and DevOps guides.",
};

export const revalidate = 60;

export default async function ArticlesPage() {
  const [{ items: articles }, categories] = await Promise.all([
    getPublishedArticles({ limit: 50 }),
    getCategories(),
  ]);

  return (
    <Container className="py-12 space-y-10">
      <header className="space-y-3 border-b border-border pb-8">
        <h1 className="font-editorial text-4xl font-semibold">All Articles</h1>
        <p className="text-muted max-w-2xl">
          Technical notes on cybersecurity, Kubernetes, Terraform, Linux networking, and systems engineering.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="rounded-md border border-border bg-elevated px-3 py-1 text-xs font-mono text-muted hover:text-foreground hover:border-accent/50 transition-colors"
            >
              {cat.name} ({cat.articleCount})
            </Link>
          ))}
        </div>
      </header>

      {articles.length === 0 ? (
        <p className="text-muted">No published articles yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </Container>
  );
}

