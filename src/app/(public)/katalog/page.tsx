import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getCategoriesWithCounts, getPublicSheepList } from "@/db/queries";
import { SheepCard } from "@/components/public/SheepCard";
import { catalogQuerySchema } from "@/lib/validation";
import { cn } from "@/lib/utils";
import type { SheepStatus } from "@/db/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Domba Subang — Breeding, Pembesaran, Aqiqah & Qurban",
  description:
    "Cari stok domba breeding, pejantan, pembesaran, serta paket aqiqah dan qurban di Padepokan Putra Tunggal, Cipunagara, Subang. Bisa kirim luar kota termasuk Banten.",
  alternates: { canonical: "/katalog" },
};

const STATUS_FILTERS: Array<{ value: "" | SheepStatus; label: string }> = [
  { value: "", label: "Semua Status" },
  { value: "available", label: "Tersedia" },
  { value: "booked", label: "Dipesan DP" },
  { value: "sold", label: "Terjual" },
];

interface KatalogPageProps {
  searchParams: Promise<{
    kategori?: string;
    status?: string;
    q?: string;
  }>;
}

function buildFilterHref(params: {
  kategori?: string;
  status?: string;
  q?: string;
}): string {
  const sp = new URLSearchParams();
  if (params.kategori && params.kategori !== "semua") {
    sp.set("kategori", params.kategori);
  }
  if (params.status) {
    sp.set("status", params.status);
  }
  if (params.q && params.q.trim()) {
    sp.set("q", params.q.trim());
  }
  const qs = sp.toString();
  return qs ? `/katalog?${qs}` : "/katalog";
}

export default async function KatalogPage({ searchParams }: KatalogPageProps) {
  const rawParams = await searchParams;
  const parsed = catalogQuerySchema.safeParse(rawParams);

  const activeCategory = parsed.success ? parsed.data.kategori : undefined;
  const activeStatus = parsed.success ? parsed.data.status : undefined;
  const activeQuery = parsed.success ? parsed.data.q : undefined;

  const [categories, items] = await Promise.all([
    getCategoriesWithCounts(),
    getPublicSheepList({
      categorySlug: activeCategory,
      status: activeStatus,
      query: activeQuery,
    }),
  ]);

  const totalCount = categories.reduce((sum, c) => sum + c.listingCount, 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-8 shadow-soft">
        {/* Header Bar & Search */}
        <div
          id="cari"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-borderline"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-forest-ink tracking-tight">
              Cari Domba Sesuai Kebutuhan
            </h1>
            <p className="text-sm text-muted mt-1">
              Harga dikonfirmasi langsung melalui WhatsApp agar sesuai bobot
              dan ongkir tujuan Anda.
            </p>
          </div>

          <form
            action="/katalog"
            method="GET"
            className="flex items-center gap-2 w-full lg:w-auto lg:min-w-[360px]"
          >
            {activeCategory && (
              <input type="hidden" name="kategori" value={activeCategory} />
            )}
            {activeStatus && (
              <input type="hidden" name="status" value={activeStatus} />
            )}
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                name="q"
                suppressHydrationWarning
                defaultValue={activeQuery ?? ""}
                placeholder="Cari nama, kode, atau ras..."
                className="w-full rounded-full border border-borderline bg-sand/30 pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/80 focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
              />
            </div>
            <button
              type="submit"
              suppressHydrationWarning
              className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors shrink-0"
            >
              Cari
            </button>
          </form>
        </div>

        {/* Mobile Horizontal Filter Chips */}
        <div className="lg:hidden space-y-2.5 pt-5">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <Link
              href={buildFilterHref({ status: activeStatus, q: activeQuery })}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors",
                !activeCategory
                  ? "bg-sage-soft border-forest/40 text-forest-ink"
                  : "bg-surface border-borderline text-ink"
              )}
            >
              Semua Stok ({totalCount})
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={buildFilterHref({
                  kategori: cat.slug,
                  status: activeStatus,
                  q: activeQuery,
                })}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors",
                  activeCategory === cat.slug
                    ? "bg-sage-soft border-forest/40 text-forest-ink"
                    : "bg-surface border-borderline text-ink"
                )}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {STATUS_FILTERS.map((st) => (
              <Link
                key={st.value || "all"}
                href={buildFilterHref({
                  kategori: activeCategory,
                  status: st.value || undefined,
                  q: activeQuery,
                })}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors",
                  (activeStatus ?? "") === st.value
                    ? "bg-forest border-forest text-white"
                    : "bg-sand/50 border-borderline text-muted"
                )}
              >
                {st.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
          <aside className="hidden lg:block lg:col-span-3 space-y-6">
            <div>
              <h2 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">
                Kategori
              </h2>
              <ul className="space-y-1">
                <li>
                  <Link
                    href={buildFilterHref({
                      status: activeStatus,
                      q: activeQuery,
                    })}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                      !activeCategory
                        ? "bg-sage-soft text-forest-ink"
                        : "text-ink hover:bg-sand/60"
                    )}
                  >
                    <span>Semua Stok</span>
                    <span className="tabular-nums text-xs rounded-full bg-forest text-white px-2 py-0.5">
                      {totalCount}
                    </span>
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={buildFilterHref({
                        kategori: cat.slug,
                        status: activeStatus,
                        q: activeQuery,
                      })}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                        activeCategory === cat.slug
                          ? "bg-sage-soft text-forest-ink font-semibold"
                          : "text-ink hover:bg-sand/60"
                      )}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="tabular-nums text-xs text-muted">
                        {cat.listingCount}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-borderline">
              <h2 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">
                Status Ketersediaan
              </h2>
              <ul className="space-y-1">
                {STATUS_FILTERS.map((st) => (
                  <li key={st.value || "all"}>
                    <Link
                      href={buildFilterHref({
                        kategori: activeCategory,
                        status: st.value || undefined,
                        q: activeQuery,
                      })}
                      className={cn(
                        "block rounded-xl px-3.5 py-2 text-sm transition-colors",
                        (activeStatus ?? "") === st.value
                          ? "bg-sage-soft text-forest-ink font-semibold"
                          : "text-ink hover:bg-sand/60 font-medium"
                      )}
                    >
                      {st.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="lg:col-span-9">
            {items.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {items.map((item) => (
                  <SheepCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-borderline bg-sand/40 p-10 text-center">
                <p className="text-sm font-semibold text-ink mb-1">
                  Tidak ada domba yang cocok dengan filter ini
                </p>
                <p className="text-xs text-muted mb-5">
                  Coba ubah kata kunci pencarian atau tampilkan kembali seluruh
                  stok yang ada.
                </p>
                <Link
                  href="/katalog"
                  className="inline-flex items-center rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
                >
                  Reset Filter
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
