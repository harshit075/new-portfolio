import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Uses",
  description: "Tools, cloud platforms, editors, and CLI utilities used daily.",
};

const USES_SECTIONS = [
  {
    title: "Cloud & Orchestration",
    items: [
      "AWS (EKS, EC2, IAM, S3, Lambda, SQS) & GCP",
      "Kubernetes, Helm, ArgoCD, and Kustomize",
      "Terraform & OpenTofu for declarative Infrastructure as Code",
    ],
  },
  {
    title: "Security & Observability",
    items: [
      "Trivy, tfsec, Checkov, and Semgrep for automated DevSecOps gates",
      "Prometheus, Grafana, OpenTelemetry, and Datadog",
      "WireGuard, nftables, and tcpdump for network debugging",
    ],
  },
  {
    title: "Workstation & Editor",
    items: [
      "macOS + zsh + tmux + Neovim / VS Code",
      "Docker Desktop & kind for local multi-node cluster testing",
      "PostgreSQL, Prisma ORM, and Next.js for internal tooling",
    ],
  },
];

export default function UsesPage() {
  return (
    <Container className="py-12">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-border pb-6">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">/uses</p>
          <h1 className="font-editorial text-4xl font-semibold">Tools &amp; Technologies</h1>
          <p className="text-muted">The stack I rely on for infrastructure, security, and writing.</p>
        </header>

        <div className="space-y-8">
          {USES_SECTIONS.map((sec) => (
            <section key={sec.title} className="space-y-3">
              <h2 className="font-editorial text-2xl font-semibold">{sec.title}</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-muted">
                {sec.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Container>
  );
}

