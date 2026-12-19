import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { ReplayIntroButton } from "@/components/experience/ReplayIntroButton";
import { getSiteSettings } from "@/lib/content/service";

export const metadata: Metadata = {
  title: "About",
  description: "About Harshit Borana and the It Works With engineering publication.",
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-3 border-b border-border pb-6">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Author &amp; Publication
          </p>
          <h1 className="font-editorial text-4xl font-semibold">{settings.authorName}</h1>
          <p className="text-lg text-muted">{settings.tagline}</p>
        </header>

        <div className="prose-editorial space-y-5">
          <p>
            I&apos;m a DevSecOps &amp; Cloud Infrastructure Engineer focused on building
            resilient Kubernetes platforms, automated CI/CD pipelines, and secure cloud
            architectures across AWS and GCP.
          </p>
          <p>
            <strong>It Works With</strong> is my independent engineering journal—a quiet,
            focused space to document real production architectures, Linux &amp; networking
            deep dives, defensive security patterns, and lessons learned from building systems.
          </p>
        </div>

        <section className="rounded-lg border border-border bg-surface p-6 space-y-3">
          <h2 className="font-editorial text-xl font-semibold">Opening Experience</h2>
          <p className="text-sm text-muted">
            Want to revisit the 30-second documentary opening sequence (&ldquo;THE INCIDENT&rdquo;)?
          </p>
          <ReplayIntroButton />
        </section>
      </div>
    </Container>
  );
}

