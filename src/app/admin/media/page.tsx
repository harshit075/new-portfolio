import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminMediaClient } from "@/components/admin/AdminMediaClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const media = await prisma.media
    .findMany({ orderBy: { createdAt: "desc" } })
    .catch(() => []);

  return (
    <AdminShell userEmail={session.email}>
      <h1 className="font-editorial text-3xl font-semibold">Media Library</h1>
      <AdminMediaClient initial={media} />
    </AdminShell>
  );
}

