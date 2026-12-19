import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { prisma } from "@/lib/db";
import { getCategories } from "@/lib/content/service";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export const dynamic = "force-dynamic";

export default async function AdminEditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const [article, categories] = await Promise.all([
    prisma.article
      .findUnique({
        where: { id },
        include: { tags: { include: { tag: true } } },
      })
      .catch(() => null),
    getCategories(),
  ]);

  if (!article) notFound();

  return (
    <AdminShell userEmail={session.email}>
      <h1 className="font-editorial text-3xl font-semibold">Edit Article</h1>
      <ArticleEditor
        categories={categories}
        initial={{
          id: article.id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content,
          categoryId: article.categoryId,
          tagNames: article.tags.map((t) => t.tag.name),
          status: article.status,
          featured: article.featured,
          seoTitle: article.seoTitle ?? "",
          seoDescription: article.seoDescription ?? "",
          isSecurity: article.isSecurity,
          cveId: article.cveId ?? "",
          cvssScore: article.cvssScore ?? "",
          severity: article.severity ?? "",
          remediation: article.remediation ?? "",
          labOnlyWarning: article.labOnlyWarning,
        }}
      />
    </AdminShell>
  );
}

