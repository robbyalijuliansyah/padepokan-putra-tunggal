import Link from "next/link";
import {
  Archive,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Hourglass,
  MessageCircle,
  Package,
  Target,
} from "lucide-react";
import {
  getAdminDashboardStats,
  getCtaTrendLast7Days,
  getRecentCtaLogs,
  getSiteSettings,
  getTopDestinationCities,
} from "@/db/queries";
import { isDatabaseConfigured } from "@/db";
import { AdminCharts } from "@/components/admin/AdminCharts";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { CountUpNumber } from "@/components/brand/CountUpNumber";
import { SwarmField } from "@/components/public/SwarmField";
import { formatServiceInterestSummary } from "@/lib/service-defaults";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CTA_LABEL = {
  wa_single: "Tanya Satuan",
  wa_cart: "Keranjang Minat",
  wa_chatbot: "Eskalasi Chatbot",
  wa_service: "Layanan Jasa",
} as const;

const PERIOD_OPTIONS = [
  { key: "7", label: "7 Hari", days: 7 },
  { key: "30", label: "30 Hari", days: 30 },
  { key: "all", label: "Semua", days: undefined },
] as const;

interface AdminDashboardPageProps {
  searchParams: Promise<{ periode?: string }>;
}

export default async function AdminDashboardPage({
  searchParams,
}: AdminDashboardPageProps) {
  const { periode } = await searchParams;
  const activeKey = periode === "7" || periode === "30" ? periode : "all";
  const selectedDays =
    activeKey === "7" ? 7 : activeKey === "30" ? 30 : undefined;
  const trendDays = activeKey === "30" ? 30 : 7;
  const periodLabel =
    activeKey === "7"
      ? "7 Hari Terakhir"
      : activeKey === "30"
        ? "30 Hari Terakhir"
        : "Semua Waktu";

  const [stats, recentLogs, trend, cities, settings] = await Promise.all([
    getAdminDashboardStats(selectedDays),
    getRecentCtaLogs(10),
    getCtaTrendLast7Days(trendDays),
    getTopDestinationCities(selectedDays, 6),
    getSiteSettings(),
  ]);
  const dbReady = isDatabaseConfigured();

  const viewsPct = Math.min(
    100,
    Math.round((stats.totalViews / Math.max(1, settings.targetMonthlyViews)) * 100)
  );
  const ctaPct = Math.min(
    100,
    Math.round((stats.ctaCounts.total / Math.max(1, settings.targetMonthlyCta)) * 100)
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {!dbReady && (
        <div className="rounded-2xl border border-gold/50 bg-gold/10 px-4 py-3 text-xs text-ink">
          <strong>Database belum terhubung.</strong> Tambahkan{" "}
          <code className="px-1 py-0.5 rounded bg-surface border border-borderline">
            DATABASE_URL
          </code>{" "}
          di{" "}
          <code className="px-1 py-0.5 rounded bg-surface border border-borderline">
            .env.local
          </code>
          .
        </div>
      )}

      {/* Header Banner Card — Sejajar rapi di Desktop & Simetris di Mobile */}
      <div className="relative overflow-hidden rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <SwarmField variant="subtle" className="opacity-50" />
        <div className="relative z-10 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-gold mb-1">
            Ringkasan Kinerja &amp; Stok
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-forest-ink tracking-tight">
            Dashboard KPI
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1 max-w-lg leading-relaxed">
            Pantau status stok domba, kunjungan halaman, kota tujuan, dan
            konversi WhatsApp untuk evaluasi proyek.
          </p>
        </div>

        {/* Filter Periode & Export CSV — 1 baris sejajar di desktop, simetris penuh di mobile */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-2.5 w-full xl:w-auto shrink-0 pt-3 border-t border-borderline/60 xl:pt-0 xl:border-t-0">
          <div className="grid grid-cols-3 sm:inline-flex items-center rounded-full border border-borderline bg-sand/70 p-1">
            {PERIOD_OPTIONS.map((opt) => (
              <Link
                key={opt.key}
                href={opt.key === "all" ? "/admin" : `/admin?periode=${opt.key}`}
                className={cn(
                  "text-center rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
                  activeKey === opt.key
                    ? "bg-forest text-white shadow-sm"
                    : "text-muted hover:text-ink"
                )}
              >
                {opt.label}
              </Link>
            ))}
          </div>

          <a
            href={`/api/admin/export${activeKey !== "all" ? `?periode=${activeKey}` : ""}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-borderline bg-surface px-4 py-2 text-xs font-semibold text-forest-ink hover:bg-sage-soft transition-colors shadow-sm whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Unduh CSV</span>
          </a>
        </div>
      </div>

      {/* Ringkasan Status Stok */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl border border-borderline bg-surface p-4 sm:p-5 shadow-card hover:border-forest/40 transition-colors">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-semibold text-muted">Total Stok</p>
            <span className="w-8 h-8 rounded-xl bg-sage-soft text-forest-ink inline-flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-ink tabular-nums">
            <CountUpNumber value={stats.totalListings} />
          </p>
          <p className="text-[11px] text-muted mt-1">Seluruh listing terdaftar</p>
        </div>

        <div className="rounded-2xl border border-borderline bg-surface p-4 sm:p-5 shadow-card hover:border-forest/40 transition-colors">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-semibold text-forest-ink">Tersedia</p>
            <span className="w-8 h-8 rounded-xl bg-forest text-white inline-flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-forest-ink tabular-nums">
            <CountUpNumber value={stats.availableCount} />
          </p>
          <p className="text-[11px] text-muted mt-1">Siap dipilih pembeli</p>
        </div>

        <div className="rounded-2xl border border-borderline bg-surface p-4 sm:p-5 shadow-card hover:border-gold/50 transition-colors">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-semibold text-gold">Dipesan DP</p>
            <span className="w-8 h-8 rounded-xl bg-gold/15 text-gold inline-flex items-center justify-center">
              <Hourglass className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-ink tabular-nums">
            <CountUpNumber value={stats.bookedCount} />
          </p>
          <p className="text-[11px] text-muted mt-1">Menunggu pelunasan</p>
        </div>

        <div className="rounded-2xl border border-borderline bg-surface p-4 sm:p-5 shadow-card hover:border-borderline transition-colors">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-semibold text-muted">Terjual</p>
            <span className="w-8 h-8 rounded-xl bg-sand text-muted inline-flex items-center justify-center border border-borderline">
              <Archive className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-muted tabular-nums">
            <CountUpNumber value={stats.soldCount} />
          </p>
          <p className="text-[11px] text-muted mt-1">Arsip portofolio SEO</p>
        </div>
      </div>

      {/* Progres Target KPI SMART vs Realisasi */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Target className="w-4 h-4 text-gold shrink-0" />
            <h2 className="text-sm sm:text-base font-bold text-ink">
              Pencapaian Target KPI
            </h2>
            <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest-ink">
              {periodLabel}
            </span>
          </div>
          <Link
            href="/admin/tampilan"
            className="text-xs font-semibold text-forest-ink hover:underline self-start sm:self-auto"
          >
            Atur target &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          <div className="rounded-xl border border-borderline bg-sand/35 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink truncate">
                Kunjungan Halaman Detail
              </span>
              <span className="tabular-nums font-bold text-forest-ink shrink-0">
                {stats.totalViews} / {settings.targetMonthlyViews} ({viewsPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-borderline overflow-hidden">
              <div
                className="h-full rounded-full bg-forest transition-all"
                style={{ width: `${viewsPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-borderline bg-sand/35 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink truncate">
                Klik CTA WhatsApp
              </span>
              <span className="tabular-nums font-bold text-gold shrink-0">
                {stats.ctaCounts.total} / {settings.targetMonthlyCta} ({ctaPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-borderline overflow-hidden">
              <div
                className="h-full rounded-full bg-gold transition-all"
                style={{ width: `${ctaPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan Kunjungan & Klik CTA — Sejajar & Simetris */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-sage-soft text-forest-ink inline-flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted">
                Total Kunjungan Halaman Detail
              </p>
              <p className="text-3xl font-bold text-ink tabular-nums mt-0.5">
                <CountUpNumber value={stats.totalViews} />
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-borderline text-center">
            <div className="rounded-xl bg-sand/40 py-2 px-2">
              <p className="text-[11px] text-muted">Rata-rata / Domba</p>
              <p className="text-base font-bold text-ink tabular-nums">
                {stats.totalListings > 0
                  ? (stats.totalViews / stats.totalListings).toFixed(1)
                  : "0"}
              </p>
            </div>
            <div className="rounded-xl bg-sand/40 py-2 px-2">
              <p className="text-[11px] text-muted">Rasio Klik WA</p>
              <p className="text-base font-bold text-forest-ink tabular-nums">
                {stats.totalViews > 0
                  ? `${Math.min(100, Math.round((stats.ctaCounts.total / stats.totalViews) * 100))}%`
                  : "0%"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-forest text-white inline-flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted">
                Total Klik CTA WhatsApp ({periodLabel})
              </p>
              <p className="text-3xl font-bold text-forest-ink tabular-nums mt-0.5">
                <CountUpNumber value={stats.ctaCounts.total} />
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-borderline text-center">
            <div className="rounded-xl bg-sand/40 py-2 px-1">
              <p className="text-[11px] text-muted">Satuan</p>
              <p className="text-base font-bold text-ink tabular-nums">
                {stats.ctaCounts.wa_single}
              </p>
            </div>
            <div className="rounded-xl bg-sand/40 py-2 px-1">
              <p className="text-[11px] text-muted">Keranjang</p>
              <p className="text-base font-bold text-ink tabular-nums">
                {stats.ctaCounts.wa_cart}
              </p>
            </div>
            <div className="rounded-xl bg-sand/40 py-2 px-1">
              <p className="text-[11px] text-muted">Chatbot</p>
              <p className="text-base font-bold text-ink tabular-nums">
                {stats.ctaCounts.wa_chatbot}
              </p>
            </div>
            <div className="rounded-xl bg-gold/10 border border-gold/25 py-2 px-1">
              <p className="text-[11px] text-gold font-semibold">Jasa</p>
              <p className="text-base font-bold text-ink tabular-nums">
                {stats.ctaCounts.wa_service}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted pt-1">
            <span>
              Minat Jasa:{" "}
              <strong className="text-ink tabular-nums">
                Perawatan ({stats.serviceInterestCounts.perawatan})
              </strong>{" "}
              &bull;{" "}
              <strong className="text-ink tabular-nums">
                Sembelih ({stats.serviceInterestCounts.sembelih})
              </strong>
            </span>
            <Link
              href="/admin/layanan"
              className="font-semibold text-forest-ink hover:underline"
            >
              Kelola Jasa &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Grafik KPI Interaktif + Top Kota Tujuan */}
      <AdminCharts
        stats={stats}
        trend={trend}
        cities={cities}
        periodLabel={periodLabel}
      />

      {/* Top 5 Domba Paling Dilihat / Diklik */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-5 h-5 text-forest-ink" />
          <h2 className="text-base font-bold text-ink">
            5 Domba Paling Sering Dilihat &amp; Diklik
          </h2>
        </div>

        {stats.topListings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-borderline text-xs text-muted uppercase">
                  <th className="py-2.5 pr-4">Kode</th>
                  <th className="py-2.5 pr-4">Nama Domba</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4 text-right">Dilihat</th>
                  <th className="py-2.5 text-right">Klik WA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline/70">
                {stats.topListings.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-sand/30 transition-colors"
                  >
                    <td className="py-3 pr-4 font-semibold tabular-nums text-muted whitespace-nowrap">
                      {row.code}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-ink">
                      <Link
                        href={`/katalog/${row.slug}`}
                        target="_blank"
                        className="hover:text-forest-ink hover:underline"
                      >
                        {row.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums font-medium">
                      {row.viewsCount}
                    </td>
                    <td className="py-3 text-right tabular-nums font-bold text-forest-ink">
                      {row.ctaCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Belum ada data statistik domba yang tercatat.
          </p>
        )}
      </div>

      {/* 10 Aktivitas CTA WhatsApp Terbaru */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-forest-ink" />
          <h2 className="text-base font-bold text-ink">
            Aktivitas Klik WhatsApp Terbaru
          </h2>
        </div>

        {recentLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-borderline text-xs text-muted uppercase">
                  <th className="py-2.5 pr-4">Waktu</th>
                  <th className="py-2.5 pr-4">Jenis CTA</th>
                  <th className="py-2.5 pr-4">Domba</th>
                  <th className="py-2.5 pr-4">Minat Jasa</th>
                  <th className="py-2.5">Kota Tujuan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline/70">
                {recentLogs.map((log) => {
                  const serviceLabel = formatServiceInterestSummary(
                    log.serviceInterest
                  );
                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-sand/30 transition-colors"
                    >
                      <td className="py-2.5 pr-4 text-xs text-muted whitespace-nowrap tabular-nums">
                        {new Date(log.createdAt).toLocaleString("id-ID", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="py-2.5 pr-4 whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            log.actionType === "wa_service"
                              ? "bg-gold/15 text-gold"
                              : "bg-sage-soft text-forest-ink"
                          )}
                        >
                          {CTA_LABEL[log.actionType]}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-ink">
                        {log.listingTitle && log.listingSlug ? (
                          <Link
                            href={`/katalog/${log.listingSlug}`}
                            target="_blank"
                            className="hover:text-forest-ink hover:underline font-medium"
                          >
                            [{log.listingCode}] {log.listingTitle}
                          </Link>
                        ) : (
                          <span className="text-muted">Umum / Banyak item</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-xs">
                        {serviceLabel ? (
                          <span className="inline-flex items-center rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                            {serviceLabel}
                          </span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="py-2.5 text-xs text-muted">
                        {log.cityInput || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Belum ada aktivitas klik WhatsApp yang tercatat di{" "}
            <code className="px-1 py-0.5 rounded bg-sand border border-borderline">
              cta_logs
            </code>
            .
          </p>
        )}
      </div>
    </div>
  );
}
