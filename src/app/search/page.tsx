import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SearchClient } from "@/components/search/SearchClient";
import { getCategories } from "@/lib/content/service";

export const metadata: Metadata = {
  title: "Search",
  description: "Search across all published articles, security notes, and infrastructure guides.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; tag?: string }>;
}) {
  const [{ q = "", category = "", tag = "" }, categories] = await Promise.all([
    searchParams,
    getCategories(),
  ]);

  return (
    <Container className="py-12 space-y-8">
      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="font-editorial text-4xl font-semibold">Search</h1>
        <p className="text-muted">
          Search across titles, excerpts, body content, categories, and tags.
        </p>
      </header>

      <SearchClient
        initialQuery={q}
        initialCategory={category}
        initialTag={tag}
        categories={categories}
      />
    </Container>
  );
}

