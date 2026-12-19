import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { getProjects } from "@/lib/content/service";

export const metadata: Metadata = {
  title: "Projects",
  description: "Open-source infrastructure modules, CI/CD libraries, and security engineering builds.",
};

export const revalidate = 60;

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <Container className="py-12 space-y-8">
      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="font-editorial text-4xl font-semibold">Projects &amp; Experiments</h1>
        <p className="text-muted max-w-2xl">
          Production automation, Terraform blueprints, and DevSecOps tooling built and documented.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="rounded-lg border border-border bg-elevated p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-xl font-semibold text-foreground">
                  {proj.title}
                </h2>
                {proj.featured && <Badge variant="accent">Featured</Badge>}
              </div>
              <p className="text-sm text-muted leading-relaxed">{proj.summary}</p>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {proj.stack.map((tech) => (
                  <Badge key={tech} variant="outline">
                    {tech}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                {proj.repoUrl && (
                  <a
                    href={proj.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    <span>Repository</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted hover:text-foreground"
                  >
                    <span>Live</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}

