import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { getCategories } from "@/lib/content/service";
import { AdminShell } from "@/components/admin/AdminShell";
import { TaxonomyManager } from "@/components/admin/TaxonomyManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const categories = await getCategories();

  return (
    <AdminShell userEmail={session.email}>
      <h1 className="font-editorial text-3xl font-semibold">Categories</h1>
      <TaxonomyManager
        endpoint="/api/admin/categories"
        title="Category"
        hasDescription
        initial={categories}
      />
    </AdminShell>
  );
}

