import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { PublicArticleDTO } from "@/lib/content/service";

export function SecurityAdvisoryCard({ article }: { article: PublicArticleDTO }) {
  if (!article.isSecurity) return null;

  const severityVariant =
    article.severity === "CRITICAL" || article.severity === "HIGH"
      ? "danger"
      : article.severity === "MEDIUM"
      ? "warning"
      : "accent";

  const fields = [
    { label: "CVE Identifier", value: article.cveId },
    {
      label: "CVSS Score",
      value: article.cvssScore
        ? `${article.cvssScore}${article.cvssVersion ? ` (v${article.cvssVersion})` : ""}`
        : null,
    },
    { label: "Affected Product", value: article.affectedProduct },
    { label: "Classification", value: article.vulnClass },
    { label: "Research Status", value: article.researchStatus },
    { label: "Disclosure Status", value: article.disclosureStatus },
    { label: "Testing Environment", value: article.testingEnv },
  ].filter((f) => Boolean(f.value));

  return (
    <aside
      aria-label="Security Research Metadata"
      className="my-8 rounded-lg border border-border bg-surface p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Security Research &amp; Defensive Metadata</span>
        </div>
        {article.severity && (
          <Badge variant={severityVariant}>Severity: {article.severity}</Badge>
        )}
      </div>

      {article.labOnlyWarning && (
        <div className="flex items-start gap-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-foreground">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Authorized &amp; Lab-Only Notice:</strong> Techniques documented here are
            for defensive engineering, authorized security testing, and isolated lab verification only.
          </p>
        </div>
      )}

      {fields.length > 0 && (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {fields.map((f) => (
            <div key={f.label} className="space-y-0.5">
              <dt className="text-xs font-mono uppercase tracking-wider text-muted">
                {f.label}
              </dt>
              <dd className="font-medium text-foreground">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {article.remediation && (
        <div className="border-t border-border pt-3 text-sm">
          <p className="text-xs font-mono uppercase tracking-wider text-muted mb-1">
            Recommended Remediation
          </p>
          <p className="text-foreground">{article.remediation}</p>
        </div>
      )}

      {article.disclosureNotes && (
        <p className="text-xs text-muted border-t border-border pt-2.5">
          {article.disclosureNotes}
        </p>
      )}
    </aside>
  );
}

