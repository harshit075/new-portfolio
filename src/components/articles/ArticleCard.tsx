import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import type { PublicArticleDTO } from "@/lib/content/service";

export function ArticleCard({
  article,
  featured = false,
}: {
  article: PublicArticleDTO;
  featured?: boolean;
}) {
  return (
    <article
      className={`group rounded-lg border border-border bg-elevated p-5 sm:p-6 transition-colors hover:border-accent/50 ${
        featured ? "md:p-8" : ""
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted mb-3">
        <Link href={`/category/${article.category.slug}`}>
          <Badge variant={article.isSecurity ? "accent" : "default"}>
            {article.category.name}
          </Badge>
        </Link>
        {article.severity && (
          <Badge variant="outline">{article.severity}</Badge>
        )}
        <span aria-hidden="true">·</span>
        <time dateTime={article.publishedAt ?? undefined}>
          {formatDate(article.publishedAt)}
        </time>
        <span aria-hidden="true">·</span>
        <span>{article.readingTime} min read</span>
      </div>

      <h3
        className={`font-editorial font-semibold text-foreground group-hover:text-accent transition-colors ${
          featured ? "text-2xl sm:text-3xl mb-3" : "text-xl mb-2"
        }`}
      >
        <Link href={`/articles/${article.slug}`}>{article.title}</Link>
      </h3>

      <p className="text-sm sm:text-base text-muted leading-relaxed mb-4">
        {article.excerpt}
      </p>

      {article.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {article.tags.map((tag) => (
            <Link
              key={tag.slug}
              href={`/search?tag=${encodeURIComponent(tag.slug)}`}
              className="font-mono text-xs text-muted hover:text-foreground"
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}

