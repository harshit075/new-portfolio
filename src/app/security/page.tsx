import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { getPublishedArticles } from "@/lib/content/service";

export const metadata: Metadata = {
  title: "Security",
  description: "Defensive cybersecurity research, container hardening, DevSecOps gates, and responsible disclosure notes.",
};

export const revalidate = 60;

export default async function SecurityPage() {
  const { items } = await getPublishedArticles({ categorySlug: "security" });

  return (
    <Container className="py-12 space-y-8">
      <header className="space-y-3 border-b border-border pb-6">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Security Publication</span>
        </div>
        <h1 className="font-editorial text-4xl font-semibold">Security Research &amp; Hardening</h1>
        <p className="text-muted max-w-2xl">
          Defensive security patterns, authorized lab experiments, and practical remediation for cloud and container workloads.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="text-muted">No security articles published yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </Container>
  );
}

