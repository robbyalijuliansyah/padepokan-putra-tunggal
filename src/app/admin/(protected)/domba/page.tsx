import { getAdminSheepList, getCategoriesWithCounts } from "@/db/queries";
import { AdminSheepTable } from "@/components/admin/AdminSheepTable";

export const dynamic = "force-dynamic";

export default async function AdminDombaPage() {
  const [items, categories] = await Promise.all([
    getAdminSheepList(),
    getCategoriesWithCounts(),
  ]);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-forest-ink tracking-tight">
          Kelola Katalog Domba
        </h1>
        <p className="text-sm text-muted mt-1">
          Tambah atau edit listing, tautkan foto object storage, serta ubah
          status stok dari{" "}
          <strong>Tersedia &rarr; Dipesan DP &rarr; Terjual</strong> tanpa
          menghapus URL lama.
        </p>
      </div>

      <AdminSheepTable initialItems={items} categories={categories} />
    </div>
  );
}
