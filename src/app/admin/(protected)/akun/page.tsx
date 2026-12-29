import { redirect } from "next/navigation";
import { AdminAccountManager } from "@/components/admin/AdminAccountManager";
import { getRecentLoginLogs } from "@/db/queries";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminAkunPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const logs = await getRecentLoginLogs(15);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl text-forest-ink tracking-tight">
          Akun &amp; Keamanan
        </h1>
        <p className="text-sm text-muted mt-1">
          Kelola profil pengelola, ubah kata sandi secara langsung, dan pantau
          riwayat login panel admin.
        </p>
      </div>

      <AdminAccountManager
        initialName={session.name}
        initialEmail={session.email}
        loginLogs={logs}
      />
    </div>
  );
}
