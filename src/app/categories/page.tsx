import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getCategories } from "@/lib/content/service";

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore engineering topics across security, infrastructure, DevOps, and experiments.",
};

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <Container className="py-12 space-y-8">
      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="font-editorial text-4xl font-semibold">Categories</h1>
        <p className="text-muted">Browse articles by engineering discipline.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="rounded-lg border border-border bg-elevated p-6 hover:border-accent/50 transition-colors space-y-2"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-foreground">
                {cat.name}
              </h2>
              <span className="font-mono text-xs text-accent">{cat.articleCount}</span>
            </div>
            <p className="text-sm text-muted leading-relaxed">{cat.description}</p>
          </Link>
        ))}
      </div>
    </Container>
  );
}

