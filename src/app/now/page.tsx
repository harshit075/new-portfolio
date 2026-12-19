import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { getSiteSettings } from "@/lib/content/service";

export const metadata: Metadata = {
  title: "Now",
  description: "What Harshit Borana is currently learning, building, and exploring.",
};

export default async function NowPage() {
  const settings = await getSiteSettings();

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-border pb-6">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">/now</p>
          <h1 className="font-editorial text-4xl font-semibold">What I&apos;m Doing Now</h1>
        </header>

        <div className="prose-editorial space-y-5">
          <p>
            <strong>Currently Exploring:</strong> {settings.currentlyExploring}
          </p>
          <h2>Focus Areas</h2>
          <ul>
            <li>Hardening multi-tenant Kubernetes clusters with Pod Security Standards and Cilium.</li>
            <li>Automating supply-chain security (SBOMs, Trivy, Cosign) inside CI/CD pipelines.</li>
            <li>Writing deep, reproducible infrastructure notes on It Works With.</li>
          </ul>
        </div>
      </div>
    </Container>
  );
}

