import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { getProjects } from "@/lib/content/service";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminProjectsClient } from "@/components/admin/AdminProjectsClient";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const projects = await getProjects();

  return (
    <AdminShell userEmail={session.email}>
      <h1 className="font-editorial text-3xl font-semibold">Projects</h1>
      <AdminProjectsClient initial={projects} />
    </AdminShell>
  );
}

