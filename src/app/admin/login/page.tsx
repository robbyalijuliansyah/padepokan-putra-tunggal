import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { SwarmField } from "@/components/public/SwarmField";
import { getSiteSettings } from "@/db/queries";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const settings = await getSiteSettings();

  return (
    <main className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden bg-sand">
      <SwarmField variant="subtle" />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-borderline bg-surface/95 backdrop-blur-md p-7 sm:p-8 shadow-soft space-y-6">
        <div className="flex flex-col items-center text-center gap-2">
          <Logo size={56} logoUrl={settings.logoUrl} showText={false} />
          <h1 className="font-display text-2xl text-forest-ink">
            Login Panel Admin
          </h1>
          <p className="text-xs text-muted">
            Khusus pengelola {settings.brandName} untuk mengelola stok dan
            memantau statistik klik WhatsApp.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="text-xs text-muted text-center">Memuat form...</p>
          }
        >
          <AdminLoginForm />
        </Suspense>
      </div>
    </main>
  );
}
