import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { TaxonomyManager } from "@/components/admin/TaxonomyManager";

export const dynamic = "force-dynamic";

export default async function AdminTagsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const tags = await prisma.tag
    .findMany({ orderBy: { name: "asc" } })
    .catch(() => []);

  return (
    <AdminShell userEmail={session.email}>
      <h1 className="font-editorial text-3xl font-semibold">Tags</h1>
      <TaxonomyManager endpoint="/api/admin/tags" title="Tag" initial={tags} />
    </AdminShell>
  );
}

