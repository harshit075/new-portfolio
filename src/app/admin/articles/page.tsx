import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminArticlesClient } from "@/components/admin/AdminArticlesClient";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  let rows: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    featured: boolean;
    updatedAt: string;
    categoryName: string;
  }> = [];

  try {
    const articles = await prisma.article.findMany({
      orderBy: { updatedAt: "desc" },
      include: { category: { select: { name: true } } },
    });
    rows = articles.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      status: a.status,
      featured: a.featured,
      updatedAt: a.updatedAt.toISOString(),
      categoryName: a.category.name,
    }));
  } catch {
    // Graceful when DB offline
  }

  return (
    <AdminShell userEmail={session.email}>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-editorial text-3xl font-semibold">Articles</h1>
        <Button asChild>
          <Link href="/admin/articles/new">New Article</Link>
        </Button>
      </div>
      <AdminArticlesClient initial={rows} />
    </AdminShell>
  );
}

