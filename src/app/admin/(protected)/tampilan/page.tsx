import { getSiteSettings } from "@/db/queries";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminTampilanPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-forest-ink tracking-tight">
          Pengaturan Tampilan Website
        </h1>
        <p className="text-sm text-muted mt-1">
          Ubah logo, banner hero, judul, kontak WhatsApp, tautan Google Maps,
          media sosial, dan keyword SEO langsung dari panel admin.
        </p>
      </div>

      <AdminSettingsForm initialSettings={settings} />
    </div>
  );
}
