import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  let stats = { published: 0, drafts: 0, categories: 0, projects: 0 };
  let recentLogs: Array<{ id: string; action: string; summary: string; createdAt: Date }> = [];

  try {
    const [published, drafts, categories, projects, logs] = await Promise.all([
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.article.count({ where: { status: "DRAFT" } }),
      prisma.category.count(),
      prisma.project.count(),
      prisma.adminActivityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);
    stats = { published, drafts, categories, projects };
    recentLogs = logs;
  } catch {
    // Graceful when DB is not connected yet
  }

  return (
    <AdminShell userEmail={session.email}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold">Editorial Dashboard</h1>
          <p className="text-sm text-muted">Manage articles, security advisories, and site settings.</p>
        </div>
        <Button asChild>
          <Link href="/admin/articles/new">New Article</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Published", value: stats.published },
          { label: "Drafts", value: stats.drafts },
          { label: "Categories", value: stats.categories },
          { label: "Projects", value: stats.projects },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-border bg-elevated p-5 space-y-1"
          >
            <p className="font-mono text-xs uppercase text-muted">{card.label}</p>
            <p className="font-editorial text-3xl font-semibold">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-semibold">Recent Admin Activity</h2>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-muted">No recorded activity yet.</p>
        ) : (
          <div className="rounded-lg border border-border bg-elevated divide-y divide-border">
            {recentLogs.map((log) => (
              <div
                key={log.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <div>
                  <span className="font-mono text-xs text-accent mr-2">{log.action}</span>
                  <span>{log.summary}</span>
                </div>
                <span className="font-mono text-xs text-muted">
                  {formatDate(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  );
}

