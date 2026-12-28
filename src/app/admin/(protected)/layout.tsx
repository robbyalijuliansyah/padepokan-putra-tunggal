import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { SwarmField } from "@/components/public/SwarmField";
import { getSiteSettings } from "@/db/queries";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-sand">
      <AdminSidebar
        adminName={session.name}
        logoUrl={settings.logoUrl}
        brandName={settings.brandName}
      />
      <main className="relative flex-1 min-w-0 overflow-hidden pt-20 pb-10 px-4 sm:px-6 md:pt-8 lg:px-8">
        <SwarmField variant="subtle" className="opacity-45" />
        <div className="relative z-10">{children}</div>
      </main>
    </div>
  );
}
