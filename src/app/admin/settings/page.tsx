import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { getSiteSettings } from "@/lib/content/service";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const settings = await getSiteSettings();

  return (
    <AdminShell userEmail={session.email}>
      <h1 className="font-editorial text-3xl font-semibold">Publication Settings</h1>
      <AdminSettingsClient initial={settings} />
    </AdminShell>
  );
}

