import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { ResetPasswordForm } from "@/components/admin/ResetPasswordForm";
import { SwarmField } from "@/components/public/SwarmField";
import { getSiteSettings } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage() {
  const settings = await getSiteSettings();

  return (
    <main className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden bg-sand">
      <SwarmField variant="subtle" />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-borderline bg-surface/95 backdrop-blur-md p-7 sm:p-8 shadow-soft space-y-6">
        <div className="flex flex-col items-center text-center gap-2">
          <Logo size={56} logoUrl={settings.logoUrl} showText={false} />
          <h1 className="font-display text-2xl text-forest-ink">
            Atur Ulang Kata Sandi
          </h1>
          <p className="text-xs text-muted">
            Buat kata sandi baru untuk akun admin {settings.brandName}.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="text-xs text-muted text-center">Memuat form...</p>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </main>
  );
}
