import { getAllTestimonials } from "@/db/queries";
import { AdminTestimonialsManager } from "@/components/admin/AdminTestimonialsManager";

export const dynamic = "force-dynamic";

export default async function AdminTestimoniPage() {
  const items = await getAllTestimonials();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl text-forest-ink tracking-tight">
          Testimoni &amp; Bukti Pengiriman
        </h1>
        <p className="text-sm text-muted mt-1">
          Unggah foto pengiriman nyata dan ulasan pembeli agar pengunjung makin
          yakin memesan dari Padepokan Putra Tunggal.
        </p>
      </div>

      <AdminTestimonialsManager initialItems={items} />
    </div>
  );
}
