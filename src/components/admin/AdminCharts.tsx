"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AdminDashboardStats,
  CityStatPoint,
  DailyCtaPoint,
} from "@/db/queries";

interface AdminChartsProps {
  stats: AdminDashboardStats;
  trend: DailyCtaPoint[];
  cities: CityStatPoint[];
  periodLabel: string;
}

export function AdminCharts({
  stats,
  trend,
  cities,
  periodLabel,
}: AdminChartsProps) {
  const statusData = [
    { name: "Tersedia", value: stats.availableCount, color: "#1E4631" },
    { name: "Dipesan DP", value: stats.bookedCount, color: "#C08A3E" },
    { name: "Terjual", value: stats.soldCount, color: "#8B958F" },
  ].filter((d) => d.value > 0);

  const channelData = [
    { name: "Tanya Satuan", jumlah: stats.ctaCounts.wa_single },
    { name: "Keranjang Minat", jumlah: stats.ctaCounts.wa_cart },
    { name: "Chatbot", jumlah: stats.ctaCounts.wa_chatbot },
    { name: "Layanan Jasa", jumlah: stats.ctaCounts.wa_service },
  ];

  const topSheepData = stats.topListings.map((row) => ({
    name: row.code,
    fullTitle: row.title,
    Dilihat: row.viewsCount,
    "Klik WA": row.ctaCount,
  }));

  const tooltipStyle = {
    backgroundColor: "rgb(var(--color-surface-rgb))",
    borderColor: "rgb(var(--color-border-rgb))",
    borderRadius: "12px",
    color: "rgb(var(--color-ink-rgb))",
    fontSize: "12px",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* 1. Tren Klik WhatsApp */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 shadow-card">
        <h2 className="text-sm font-bold text-ink mb-1">
          Tren Klik WhatsApp ({periodLabel})
        </h2>
        <p className="text-xs text-muted mb-4">
          Total interaksi CTA harian dari pengunjung website.
        </p>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="ctaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1E4631" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#1E4631" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(140,150,144,0.22)"
              />
              <XAxis
                dataKey="dateLabel"
                tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="total"
                name="Total Klik WA"
                stroke="#2F6F4E"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#ctaFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Komposisi Status Stok (Donut) */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 shadow-card">
        <h2 className="text-sm font-bold text-ink mb-1">
          Komposisi Status Stok Domba
        </h2>
        <p className="text-xs text-muted mb-4">
          Distribusi stok tersedia, dipesan (DP), dan terjual.
        </p>
        <div className="h-60 w-full">
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted">
              Belum ada data stok domba.
            </div>
          )}
        </div>
      </div>

      {/* 3. Kanal Konversi CTA WhatsApp */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 shadow-card">
        <h2 className="text-sm font-bold text-ink mb-1">
          Klik CTA Berdasarkan Kanal
        </h2>
        <p className="text-xs text-muted mb-4">
          Perbandingan asal klik WhatsApp dari detail domba, keranjang, chatbot,
          dan halaman layanan jasa.
        </p>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={channelData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(140,150,144,0.22)"
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar
                dataKey="jumlah"
                name="Jumlah Klik"
                fill="#C08A3E"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Top 5 Domba Paling Dilihat vs Klik WA */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 shadow-card">
        <h2 className="text-sm font-bold text-ink mb-1">
          Top 5 Domba: Dilihat vs Klik WA
        </h2>
        <p className="text-xs text-muted mb-4">
          Performa ketertarikan pengunjung per kode domba.
        </p>
        <div className="h-60 w-full">
          {topSheepData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSheepData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(140,150,144,0.22)"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="Dilihat"
                  fill="#2F6F4E"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="Klik WA"
                  fill="#D8A24E"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted">
              Belum ada data kunjungan domba.
            </div>
          )}
        </div>
      </div>

      {/* 5. Top Kota Tujuan Pengiriman */}
      <div className="lg:col-span-2 rounded-2xl border border-borderline bg-surface p-5 shadow-card">
        <h2 className="text-sm font-bold text-ink mb-1">
          Top Kota Tujuan Pengiriman ({periodLabel})
        </h2>
        <p className="text-xs text-muted mb-4">
          Berdasarkan isian kota tujuan pengunjung pada Keranjang Minat sebelum
          menghubungi WhatsApp.
        </p>
        <div className="h-56 w-full">
          {cities.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cities} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(140,150,144,0.22)"
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }}
                />
                <YAxis
                  type="category"
                  dataKey="city"
                  width={110}
                  tick={{ fontSize: 11, fill: "rgb(var(--color-ink-rgb))" }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="count"
                  name="Permintaan"
                  fill="#2F6F4E"
                  radius={[0, 8, 8, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted">
              Belum ada data kota tujuan yang diisi pengunjung di Keranjang
              Minat pada periode ini.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
