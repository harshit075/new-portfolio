export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export interface SeedProject {
  title: string;
  slug: string;
  summary: string;
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
  featured: boolean;
  sortOrder: number;
}

export interface SeedArticle {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categorySlug: string;
  tags: string[];
  status: "PUBLISHED" | "DRAFT" | "ARCHIVED";
  featured: boolean;
  readingTime: number;
  publishedAt: string;
  isSecurity: boolean;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INFO";
  affectedProduct?: string;
  vulnClass?: string;
  researchStatus?: string;
  disclosureStatus?: string;
  remediation?: string;
  testingEnv?: string;
  disclosureNotes?: string;
  labOnlyWarning?: boolean;
}

export const INITIAL_CATEGORIES: SeedCategory[] = [
  {
    name: "Security",
    slug: "security",
    description: "Defensive security research, container hardening, IAM least-privilege, and incident response.",
    sortOrder: 1,
  },
  {
    name: "Infrastructure",
    slug: "infrastructure",
    description: "AWS, GCP, Kubernetes, Terraform, networking, and resilient cloud architecture.",
    sortOrder: 2,
  },
  {
    name: "DevOps & Engineering",
    slug: "devops-engineering",
    description: "CI/CD pipelines, GitOps, observability, Linux internals, and automation.",
    sortOrder: 3,
  },
  {
    name: "Thoughts & Opinions",
    slug: "thoughts-opinions",
    description: "Perspectives on engineering culture, reliability, and simplicity in software systems.",
    sortOrder: 4,
  },
  {
    name: "Experiments & Projects",
    slug: "experiments-projects",
    description: "Hands-on builds, homelab experiments, and post-mortems from things I built.",
    sortOrder: 5,
  },
  {
    name: "Everything Else",
    slug: "everything-else",
    description: "Personal discoveries, tools, books, and notes worth sharing.",
    sortOrder: 6,
  },
];

export const INITIAL_PROJECTS: SeedProject[] = [
  {
    title: "Multi-Cluster EKS GitOps Platform",
    slug: "multi-cluster-eks-gitops",
    summary: "Production-grade AWS EKS provisioning via Terraform with ArgoCD GitOps delivery, External Secrets, and Prometheus/Grafana observability.",
    stack: ["Terraform", "AWS EKS", "ArgoCD", "Helm", "Prometheus"],
    repoUrl: "https://github.com/harshit075/eks-gitops-infrastructure",
    featured: true,
    sortOrder: 1,
  },
  {
    title: "Zero-Trust Jenkins Shared Library",
    slug: "zero-trust-jenkins-library",
    summary: "Enterprise CI/CD shared library enforcing Trivy image scanning, SBOM generation, and canary Kubernetes rollouts.",
    stack: ["Jenkins", "Groovy", "Trivy", "Docker", "Kubernetes"],
    repoUrl: "https://github.com/harshit075",
    featured: true,
    sortOrder: 2,
  },
  {
    title: "Event-Driven Serverless Pipeline",
    slug: "event-driven-serverless-pipeline",
    summary: "Resilient AWS Lambda + SQS + ECS Fargate data processing pipeline with queue-depth autoscaling and Datadog telemetry.",
    stack: ["AWS Lambda", "SQS", "ECS Fargate", "DynamoDB", "Datadog"],
    repoUrl: "https://github.com/harshit075/aws-serverless-pipeline",
    featured: true,
    sortOrder: 3,
  },
];

export const INITIAL_ARTICLES: SeedArticle[] = [
  {
    title: "Hardening Kubernetes Admission with Non-Root Distroless Containers and Trivy Gates",
    slug: "hardening-kubernetes-admission-trivy-gates",
    excerpt: "How to eliminate critical container CVEs before deployment using multi-stage distroless builds, Pod Security Standards, and CI/CD Trivy gates.",
    categorySlug: "security",
    tags: ["kubernetes", "trivy", "devsecops", "containers"],
    status: "PUBLISHED",
    featured: true,
    readingTime: 6,
    publishedAt: "2026-12-01T09:00:00.000Z",
    isSecurity: true,
    severity: "HIGH",
    affectedProduct: "Containerized Workloads on Kubernetes >= 1.28",
    vulnClass: "Privilege Escalation & Unpatched Base Image Dependencies",
    researchStatus: "Defensive Architecture Guide",
    disclosureStatus: "Not Applicable (Hardening Pattern)",
    remediation: "Enforce restricted Pod Security Standards, runAsNonRoot: true, readOnlyRootFilesystem: true, and fail CI builds on HIGH/CRITICAL CVEs.",
    testingEnv: "Isolated local kind / EKS lab cluster",
    disclosureNotes: "All checks documented here are intended strictly for authorized defensive hardening and CI/CD verification.",
    labOnlyWarning: true,
    content: `## Why Default Container Images Leak Attack Surface

Most production container incidents begin with two avoidable defaults: shipping a full Debian/Ubuntu userspace (complete with package managers and shells) and running the application as \`UID 0\`.

> **Defensive Principle:** If an attacker achieves code execution inside a container without a shell, package manager, or root privileges, lateral movement becomes dramatically harder.

## Step 1: Multi-Stage Distroless Dockerfile

Build your artifacts in a full SDK stage, then copy only the compiled output into a minimal non-root runtime image:

\`\`\`dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN npm run build

FROM gcr.io/distroless/nodejs20-debian12:nonroot
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
USER 65532:65532
EXPOSE 3000
CMD ["server.js"]
\`\`\`

## Step 2: Gate CI/CD with Trivy

Before pushing to your container registry, block images containing \`HIGH\` or \`CRITICAL\` vulnerabilities:

\`\`\`bash
trivy image --exit-code 1 --severity HIGH,CRITICAL --ignore-unfixed ghcr.io/harshit075/app:latest
\`\`\`

## Step 3: Enforce Pod Security Context

In your Kubernetes deployment manifest, lock down capabilities and filesystem writes:

\`\`\`yaml
securityContext:
  runAsNonRoot: true
  runAsUser: 65532
  readOnlyRootFilesystem: true
  allowPrivilegeEscalation: false
  capabilities:
    drop: ["ALL"]
\`\`\`

## Verification Checklist

| Control | Expected State | Verification |
| --- | --- | --- |
| Non-root UID | \`65532\` | \`kubectl exec ... -- id\` |
| Root FS | Read-only | Write attempt to \`/etc\` fails |
| Trivy Gate | 0 Critical | CI pipeline step exits 0 |
`,
  },
  {
    title: "Designing Multi-Cluster AWS EKS with Terraform and ArgoCD GitOps",
    slug: "multi-cluster-aws-eks-terraform-argocd",
    excerpt: "A repeatable blueprint for provisioning isolated VPCs, managed EKS node groups, and declarative ArgoCD sync without manual console drift.",
    categorySlug: "infrastructure",
    tags: ["terraform", "aws", "eks", "argocd", "gitops"],
    status: "PUBLISHED",
    featured: false,
    readingTime: 5,
    publishedAt: "2026-11-18T10:30:00.000Z",
    isSecurity: false,
    content: `## Separation of Concerns: Infra vs. App State

Keeping Terraform responsible for cluster and network primitives while letting ArgoCD reconcile Kubernetes workloads prevents state-lock contention and drift.

## Terraform EKS Module Layout

\`\`\`hcl
module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 20.0"

  cluster_name    = "prod-platform-eks"
  cluster_version = "1.30"

  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets

  cluster_endpoint_public_access = false
}
\`\`\`

## Declarative ArgoCD Application

\`\`\`yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: core-services
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/harshit075/gitops-manifests.git
    targetRevision: main
    path: clusters/prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
\`\`\`
`,
  },
  {
    title: "Linux Network Namespaces and How Containers Actually Isolate Traffic",
    slug: "linux-network-namespaces-container-isolation",
    excerpt: "Understanding veth pairs, bridges, and iptables/nftables under the hood of Docker and Kubernetes pod networking.",
    categorySlug: "devops-engineering",
    tags: ["linux", "networking", "docker", "kubernetes"],
    status: "PUBLISHED",
    featured: false,
    readingTime: 4,
    publishedAt: "2026-11-04T08:00:00.000Z",
    isSecurity: false,
    content: `## Every Container Is Just Processes + Namespaces

When you run a container, the Linux kernel isolates its network stack using \`CLONE_NEWNET\`. You can reproduce the exact same isolation manually with \`ip netns\`:

\`\`\`bash
sudo ip netns add lab-ns
sudo ip link add veth-host type veth peer name veth-ns
sudo ip link set veth-ns netns lab-ns
sudo ip netns exec lab-ns ip addr add 10.200.1.2/24 dev veth-ns
sudo ip netns exec lab-ns ip link set veth-ns up
\`\`\`

Understanding this primitive makes debugging CNI plugins, CoreDNS timeouts, and service meshes far less mysterious.
`,
  },
  {
    title: "Why Boring Infrastructure Wins Production",
    slug: "why-boring-infrastructure-wins-production",
    excerpt: "Reflections on choosing predictable PostgreSQL, clear NGINX reverse proxies, and observable containers over hype-driven complexity.",
    categorySlug: "thoughts-opinions",
    tags: ["architecture", "reliability", "sre"],
    status: "PUBLISHED",
    featured: false,
    readingTime: 3,
    publishedAt: "2026-10-20T12:00:00.000Z",
    isSecurity: false,
    content: `## Complexity Has a Carrying Cost

Every new distributed queue, service mesh, or custom operator adds cognitive load during a 3:00 AM incident. Choose technology you can debug with \`ss\`, \`journalctl\`, and clear logs.
`,
  },
];

export const DEFAULT_SITE_SETTINGS = {
  id: "default",
  siteName: "It Works With",
  tagline: "Exploring. Securing. Building.",
  description:
    "A personal space for engineering thoughts, security research, infrastructure experiments and things worth sharing.",
  authorName: "Harshit Borana",
  currentlyExploring:
    "eBPF runtime observability, Kubernetes Gateway API, and supply-chain attestation with Sigstore.",
  contactEmail: "harshit@itworkswith.harshitborana.cloud",
  githubUrl: "https://github.com/harshit075",
  linkedinUrl: "https://linkedin.com/in/harshitborana",
};

