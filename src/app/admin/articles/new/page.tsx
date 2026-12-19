import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { getCategories } from "@/lib/content/service";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export const dynamic = "force-dynamic";

export default async function AdminNewArticlePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const categories = await getCategories();

  return (
    <AdminShell userEmail={session.email}>
      <h1 className="font-editorial text-3xl font-semibold">New Article</h1>
      <ArticleEditor categories={categories} />
    </AdminShell>
  );
}

