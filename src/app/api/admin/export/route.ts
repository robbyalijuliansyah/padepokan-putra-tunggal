import { NextResponse } from "next/server";
import {
  getAdminDashboardStats,
  getAdminSheepList,
  getRecentCtaLogs,
  getTopDestinationCities,
} from "@/db/queries";
import { requireAdminSession } from "@/lib/auth";
import { formatServiceInterestSummary } from "@/lib/service-defaults";
import { STATUS_LABEL } from "@/lib/utils";

function csvCell(val: string | number | null | undefined): string {
  const str = String(val ?? "");
  // Lindungi dari CSV formula injection di Excel
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const periode = searchParams.get("periode");
  const days = periode === "7" ? 7 : periode === "30" ? 30 : undefined;

  const [stats, listings, logs, cities] = await Promise.all([
    getAdminDashboardStats(days),
    getAdminSheepList(),
    getRecentCtaLogs(200),
    getTopDestinationCities(days, 20),
  ]);

  const lines: string[] = [];

  lines.push("RINGKASAN KPI PADEPOKAN PUTRA TUNGGAL");
  lines.push(
    [
      csvCell("Periode"),
      csvCell(days ? `${days} Hari Terakhir` : "Semua Waktu"),
      csvCell("Tanggal Export"),
      csvCell(new Date().toLocaleString("id-ID")),
    ].join(",")
  );
  lines.push("");
  lines.push("Metrik,Nilai");
  lines.push(`Total Stok,${stats.totalListings}`);
  lines.push(`Stok Tersedia,${stats.availableCount}`);
  lines.push(`Stok Dipesan DP,${stats.bookedCount}`);
  lines.push(`Stok Terjual (Arsip),${stats.soldCount}`);
  lines.push(`Total Kunjungan Detail,${stats.totalViews}`);
  lines.push(`Total Klik CTA WA,${stats.ctaCounts.total}`);
  lines.push(`CTA Tanya Satuan,${stats.ctaCounts.wa_single}`);
  lines.push(`CTA Keranjang Minat,${stats.ctaCounts.wa_cart}`);
  lines.push(`CTA Chatbot AI,${stats.ctaCounts.wa_chatbot}`);
  lines.push(`CTA Layanan Jasa,${stats.ctaCounts.wa_service}`);

  lines.push("");
  lines.push("MINAT LAYANAN JASA (BREAKDOWN SERVICE INTEREST)");
  lines.push("Jenis Layanan Jasa,Jumlah Permintaan");
  lines.push(
    [
      csvCell("Jasa Pemeliharaan & Perawatan Ternak"),
      csvCell(stats.serviceInterestCounts.perawatan),
    ].join(",")
  );
  lines.push(
    [
      csvCell("Jasa Sembelih"),
      csvCell(stats.serviceInterestCounts.sembelih),
    ].join(",")
  );
  if (stats.serviceInterestCounts.other > 0) {
    lines.push(
      [csvCell("Layanan Lainnya"), csvCell(stats.serviceInterestCounts.other)].join(
        ","
      )
    );
  }
  lines.push(
    [
      csvCell("Total Interaksi dengan Minat Jasa"),
      csvCell(stats.serviceInterestCounts.totalWithService),
    ].join(",")
  );

  lines.push("");
  lines.push("TOP KOTA TUJUAN PENGIRIMAN");
  lines.push("Kota Tujuan,Jumlah Permintaan");
  for (const c of cities) {
    lines.push([csvCell(c.city), csvCell(c.count)].join(","));
  }

  lines.push("");
  lines.push("DAFTAR STOK DOMBA");
  lines.push("Kode,Nama,Kategori,Ras,Kelamin,Umur,Bobot (kg),Status,Dilihat");
  for (const item of listings) {
    lines.push(
      [
        csvCell(item.code),
        csvCell(item.title),
        csvCell(item.categoryName),
        csvCell(item.breed),
        csvCell(item.gender),
        csvCell(item.ageText),
        csvCell(item.weightKg),
        csvCell(STATUS_LABEL[item.status]),
        csvCell(item.viewsCount),
      ].join(",")
    );
  }

  lines.push("");
  lines.push("LOG AKTIVITAS KLIK WHATSAPP (TERBARU)");
  lines.push("Waktu,Jenis CTA,Kode Domba,Nama Domba,Minat Jasa,Kota Tujuan");
  for (const log of logs) {
    lines.push(
      [
        csvCell(new Date(log.createdAt).toLocaleString("id-ID")),
        csvCell(log.actionType),
        csvCell(log.listingCode ?? ""),
        csvCell(log.listingTitle ?? "Umum"),
        csvCell(formatServiceInterestSummary(log.serviceInterest)),
        csvCell(log.cityInput ?? ""),
      ].join(",")
    );
  }

  // Tambahkan UTF-8 BOM agar Excel langsung membaca karakter Indonesia dengan rapi
  const csvContent = "\uFEFF" + lines.join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-kpi-padepokan-${stamp}.csv"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
