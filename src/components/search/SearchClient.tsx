"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import type { PublicArticleDTO, PublicCategoryDTO } from "@/lib/content/service";

interface SearchClientProps {
  initialQuery: string;
  initialCategory: string;
  initialTag: string;
  categories: PublicCategoryDTO[];
}

function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-accent-soft text-foreground px-0.5 rounded-xs"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

export function SearchClient({
  initialQuery,
  initialCategory,
  initialTag,
  categories,
}: SearchClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [tag, setTag] = useState(initialTag);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PublicArticleDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const runSearch = useCallback(
    async (qVal: string, catVal: string, tagVal: string, pageVal: number) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (qVal.trim()) params.set("q", qVal.trim());
        if (catVal) params.set("category", catVal);
        if (tagVal) params.set("tag", tagVal);
        params.set("page", String(pageVal));
        params.set("limit", "6");

        const res = await fetch(`/api/search?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        setResults(data.items ?? []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category) params.set("category", category);
    if (tag) params.set("tag", tag);
    params.set("page", String(page));
    params.set("limit", "6");

    fetch(`/api/search?${params.toString()}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setResults(data.items ?? []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [query, category, tag, page]);

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          void runSearch(query, category, tag, 1);
        }}
        className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-3"
      >
        <div className="relative">
          <SearchIcon
            className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search titles, content, tags..."
            aria-label="Search articles"
            data-testid="search-input"
            className="w-full h-11 rounded-md border border-border bg-elevated pl-10 pr-4 text-sm text-foreground placeholder:text-muted"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          data-testid="search-category-select"
          className="h-11 rounded-md border border-border bg-elevated px-3 text-sm text-foreground"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </form>

      {tag && (
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-muted">Filtered by tag:</span>
          <Badge variant="accent">#{tag}</Badge>
          <button
            type="button"
            onClick={() => {
              setTag("");
              setPage(1);
            }}
            className="text-muted hover:text-foreground underline cursor-pointer"
          >
            Clear tag
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-sm font-mono text-muted" role="status">
          Searching articles...
        </p>
      ) : results.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-8 text-center space-y-2">
          <p className="font-editorial text-lg text-foreground">No matching articles found</p>
          <p className="text-sm text-muted">
            Try a different keyword or clear the category/tag filter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs font-mono text-muted">
            {total} {total === 1 ? "result" : "results"}
          </p>
          <div className="space-y-4">
            {results.map((article) => (
              <article
                key={article.id}
                className="rounded-lg border border-border bg-elevated p-5 space-y-2"
              >
                <div className="flex items-center gap-2 text-xs text-muted">
                  <Badge variant={article.isSecurity ? "accent" : "default"}>
                    {article.category.name}
                  </Badge>
                  <span>·</span>
                  <time>{formatDate(article.publishedAt)}</time>
                </div>
                <h2 className="font-editorial text-xl font-semibold">
                  <Link
                    href={`/articles/${article.slug}`}
                    className="hover:text-accent transition-colors"
                  >
                    <HighlightText text={article.title} query={query} />
                  </Link>
                </h2>
                <p className="text-sm text-muted">
                  <HighlightText text={article.excerpt} query={query} />
                </p>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="font-mono text-xs text-muted">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
