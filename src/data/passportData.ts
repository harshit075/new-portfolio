export type PassportPageIndex = 0 | 1 | 2 | 3 | 4;

export interface MonthlyStamp {
  month: string;
  stamped: boolean;
  label: string;
  detail: string;
  rotation: number;
}

export interface BuiltSystemItem {
  id: string;
  name: string;
  stack: string;
  metric: string;
}

export interface SecurityClearanceGate {
  label: string;
  status: string;
}

export interface PipelineNodeItem {
  id: "commit" | "trivy" | "terraform" | "argocd";
  step: string;
  label: string;
  tool: string;
  detail: string;
}

export interface SloReceiptItem {
  label: string;
  value: string;
}

export interface HeatmapMonthRow {
  month: string;
  days: number[]; // intensity 0..4
}

export const PASSPORT_TOTAL_PAGES = 5;

export const PASSPORT_PAGE_LABELS: Record<PassportPageIndex, string> = {
  0: "COVER",
  1: "01 YEAR",
  2: "02 BUILT",
  3: "03 MARATHON",
  4: "04 NOTES",
};

export const PASSPORT_HOLDER = {
  title: "DEVSECOPS PASSPORT",
  name: "HARSHIT BORANA",
  shortName: "HARSHIT",
  initials: "HB",
  role: "DEVSECOPS ENGINEER",
  org: "KADEL LABS",
  year: "2026",
  passportNo: "HB-2026-SECOPS",
  avatarImage: "/profile.png",
  mrzLine1: "P<DEVSECOPS<<HARSHIT<BORANA<<<<<<<<<<<<<<<<<<",
  mrzLine2: "HB2026<<AWS<EKS<K8S<TRIVY<TERRAFORM<CICD<<<26",
};

export const PASSPORT_YEAR_STATS = [
  { label: "DAYS IN PROD", value: "312" },
  { label: "PIPELINES SHIPPED", value: "48+" },
  { label: "HACKATHONS WON", value: "7" },
];

export const SECURITY_CLEARANCE_GATES: SecurityClearanceGate[] = [
  { label: "TRIVY", status: "0 CRIT" },
  { label: "TFSEC", status: "PASS" },
  { label: "ZERO-TRUST", status: "ACTIVE" },
];

export const PIPELINE_NODES: PipelineNodeItem[] = [
  {
    id: "commit",
    step: "01",
    label: "COMMIT",
    tool: "Git / Pre-Commit",
    detail: "Signed commits + secret-lint hooks block leaked keys before push.",
  },
  {
    id: "trivy",
    step: "02",
    label: "TRIVY SCAN",
    tool: "Trivy & SAST",
    detail: "Trivy container & IaC scanning enforces 0 HIGH/CRITICAL CVEs.",
  },
  {
    id: "terraform",
    step: "03",
    label: "TERRAFORM",
    tool: "Terraform + tfsec",
    detail: "Modular AWS VPC/EKS provisioning validated with tfsec policy checks.",
  },
  {
    id: "argocd",
    step: "04",
    label: "EKS ARGOCD",
    tool: "ArgoCD GitOps",
    detail: "Declarative canary sync to EKS with automated rollback on SLO drift.",
  },
];

export const SLO_RECEIPTS: SloReceiptItem[] = [
  { label: "SLO", value: "99.9% UPTIME" },
  { label: "ERROR BUDGET", value: "98.4% LEFT" },
  { label: "CRIT VULNS", value: "0" },
];

export const MONTHLY_STAMPS: MonthlyStamp[] = [
  { month: "JAN", stamped: true, label: "BFG 2ND", detail: "Build for Good Hackathon — 2nd Prize", rotation: -6 },
  { month: "FEB", stamped: true, label: "KADEL", detail: "Joined Kadel Labs as Trainee DevOps", rotation: 4 },
  { month: "MAR", stamped: true, label: "CI/CD", detail: "Automated GitLab & Jenkins Pipelines", rotation: -3 },
  { month: "APR", stamped: true, label: "EKS OPS", detail: "Multi-Cluster EKS GitOps with ArgoCD", rotation: 7 },
  { month: "MAY", stamped: true, label: "DOCKER", detail: "Containerized Microservices & ECR", rotation: -5 },
  { month: "JUN", stamped: true, label: "MONITOR", detail: "Prometheus & Grafana Observability", rotation: 3 },
  { month: "JUL", stamped: true, label: "TERRAFORM", detail: "Modular IaC VPC & IAM Provisioning", rotation: -7 },
  { month: "AUG", stamped: true, label: "PROMOTED", detail: "Promoted to DevOps Engineer @ Kadel", rotation: 5 },
  { month: "SEP", stamped: true, label: "SERVERLESS", detail: "AWS Lambda + SQS Event Pipeline", rotation: -4 },
  { month: "OCT", stamped: true, label: "TRIVY SEC", detail: "Trivy Image Scanning & Zero-Trust", rotation: 6 },
  { month: "NOV", stamped: true, label: "TENANCY", detail: "Multi-Tenant On-Prem & Cloud Infra", rotation: -2 },
  { month: "DEC", stamped: true, label: "PASSPORT", detail: "DevSecOps Portfolio & Builder Passport", rotation: 4 },
];

export const BUILT_SYSTEMS: BuiltSystemItem[] = [
  {
    id: "jenkins-lib",
    name: "Jenkins Shared Library",
    stack: "Groovy • Trivy • K8s • Helm",
    metric: "100% Standardized CI/CD",
  },
  {
    id: "eks-gitops",
    name: "Multi-Cluster EKS GitOps",
    stack: "Terraform • AWS EKS • ArgoCD",
    metric: "3–10 Auto-Scaled Nodes",
  },
  {
    id: "serverless-pipe",
    name: "Event-Driven Serverless",
    stack: "Lambda • SQS • Fargate • Datadog",
    metric: "Queue-Depth Auto-Scale",
  },
];

export const MARATHON_STATS = {
  deploymentsCount: 1420,
  uptimeSla: "99.9%",
  agentStepsTotal: 2840,
  turnsLabel: "312 ACTIVE DAYS",
  trackSubtitle: "If each deployment is a footstep...",
  trackStatus: "Zero-downtime, zero-trust delivery in stride.",
};

/**
 * Generates a Kubernetes-style YAML manifest for the Passport-as-IaC toggle.
 */
export function buildPassportYamlManifest(): string {
  return [
    "apiVersion: devsecops.io/v1",
    "kind: DevSecOpsPassport",
    "metadata:",
    "  name: harshit-borana",
    `  passportNo: ${PASSPORT_HOLDER.passportNo}`,
    `  year: "${PASSPORT_HOLDER.year}"`,
    "spec:",
    `  role: ${PASSPORT_HOLDER.role}`,
    `  organization: ${PASSPORT_HOLDER.org}`,
    `  uptimeSla: "${MARATHON_STATS.uptimeSla}"`,
    "  securityGates: [trivy, tfsec, zero-trust]",
    "  stack: [aws, eks, terraform, argocd, jenkins]",
  ].join("\n");
}

/**
 * Generates a deterministic 12-month x 26-column activity matrix (values 0..4)
 * so SSR and client renders match without hydration mismatches.
 */
export function generateDeterministicHeatmap(): HeatmapMonthRow[] {
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return months.map((month, mIdx) => {
    const days: number[] = [];
    for (let d = 0; d < 26; d++) {
      const seed = (mIdx * 31 + d * 17 + 7) % 19;
      if (seed < 4) days.push(0);
      else if (seed < 9) days.push(1);
      else if (seed < 13) days.push(2);
      else if (seed < 17) days.push(3);
      else days.push(4);
    }
    return { month, days };
  });
}

export function clampPassportPage(page: number): PassportPageIndex {
  if (page <= 0) return 0;
  if (page >= PASSPORT_TOTAL_PAGES - 1) return (PASSPORT_TOTAL_PAGES - 1) as PassportPageIndex;
  return Math.floor(page) as PassportPageIndex;
}

export function getNextPassportPage(current: PassportPageIndex): PassportPageIndex {
  return clampPassportPage(current + 1);
}

export function getPrevPassportPage(current: PassportPageIndex): PassportPageIndex {
  return clampPassportPage(current - 1);
}
