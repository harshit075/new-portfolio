import type { Metadata } from "next";
import { Server } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { getPublishedArticles } from "@/lib/content/service";

export const metadata: Metadata = {
  title: "Infrastructure",
  description: "AWS, GCP, Kubernetes, Terraform, Linux networking, and production DevOps architecture.",
};

export const revalidate = 60;

export default async function InfrastructurePage() {
  const { items } = await getPublishedArticles({ limit: 50 });
  const infraItems = items.filter(
    (a) =>
      a.category.slug === "infrastructure" ||
      a.category.slug === "devops-engineering"
  );

  return (
    <Container className="py-12 space-y-8">
      <header className="space-y-3 border-b border-border pb-6">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
          <Server className="h-4 w-4" aria-hidden="true" />
          <span>Infrastructure Publication</span>
        </div>
        <h1 className="font-editorial text-4xl font-semibold">
          Cloud Infrastructure &amp; DevOps
        </h1>
        <p className="text-muted max-w-2xl">
          Terraform modules, Kubernetes GitOps architectures, Linux internals, and deployment documentation.
        </p>
      </header>

      {infraItems.length === 0 ? (
        <p className="text-muted">No infrastructure articles published yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {infraItems.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </Container>
  );
}

