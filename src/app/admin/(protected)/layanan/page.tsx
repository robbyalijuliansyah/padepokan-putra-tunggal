import type { Metadata } from "next";
import { getAllServices } from "@/db/queries";
import { AdminServicesManager } from "@/components/admin/AdminServicesManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Layanan Jasa | Panel Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayananPage() {
  const items = await getAllServices();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-gold mb-1">
          Pilar Jasa Padepokan
        </p>
        <h1 className="font-display text-2xl sm:text-3xl text-forest-ink tracking-tight">
          Kelola Layanan Jasa
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Atur informasi Jasa Pemeliharaan &amp; Perawatan Ternak serta Jasa
          Sembelih yang tampil di halaman publik <code>/layanan</code> dan
          menjadi rujukan Asisten AI.
        </p>
      </div>

      <AdminServicesManager initialItems={items} />
    </div>
  );
}
