import type { Service } from "@/db/schema";

const DEFAULT_UPDATED_AT = new Date("2026-12-29T00:00:00Z");

export const DEFAULT_SERVICES: Service[] = [
  {
    id: 1,
    title: "Jasa Pemeliharaan & Perawatan Ternak",
    slug: "jasa-pemeliharaan-perawatan-ternak",
    serviceType: "perawatan",
    shortDescription:
      "Layanan pendampingan pemeliharaan dan perawatan domba di kandang Padepokan Putra Tunggal sesuai kesepakatan bersama pengelola.",
    description:
      "Layanan pemeliharaan dan perawatan ternak domba ditangani langsung oleh pengelola kandang Padepokan Putra Tunggal di Cipunagara, Subang. Layanan ini dapat dimanfaatkan baik untuk domba yang baru dipilih dari katalog maupun kebutuhan perawatan sesuai kesepakatan. Rincian biaya, jangka waktu pemeliharaan, serta jadwal penanganan dikonfirmasi langsung melalui WhatsApp resmi Bapak Sahrul Hidayat.",
    processNote:
      "Hubungi WhatsApp resmi untuk konsultasi kebutuhan pemeliharaan domba Anda, lalu sepakati jadwal, mekanisme perawatan, dan konfirmasi biaya secara langsung bersama pengelola kandang.",
    isActive: true,
    sortOrder: 1,
    updatedAt: DEFAULT_UPDATED_AT,
  },
  {
    id: 2,
    title: "Jasa Sembelih",
    slug: "jasa-sembelih",
    serviceType: "sembelih",
    shortDescription:
      "Layanan penyembelihan domba berdasarkan reservasi dan penjadwalan langsung bersama pengelola Padepokan Putra Tunggal.",
    description:
      "Padepokan Putra Tunggal menyediakan Jasa Sembelih domba yang dapat dijadwalkan secara terpisah maupun bersamaan dengan pemesanan domba dari katalog. Detail biaya layanan, jadwal pelaksanaan, lokasi/pengambilan, serta kebutuhan teknis lainnya dikonfirmasi dan disepakati langsung melalui WhatsApp resmi Bapak Sahrul Hidayat.",
    processNote:
      "Ajukan permintaan jadwal melalui WhatsApp resmi, sebutkan apakah domba berasal dari katalog Padepokan Putra Tunggal, kemudian sepakati waktu pelaksanaan dan rincian biaya bersama pengelola.",
    isActive: true,
    sortOrder: 2,
    updatedAt: DEFAULT_UPDATED_AT,
  },
];

export const SERVICE_INTEREST_OPTIONS = [
  {
    key: "perawatan",
    label: "Jasa Pemeliharaan & Perawatan Ternak",
    shortLabel: "Jasa Pemeliharaan/Perawatan",
  },
  {
    key: "sembelih",
    label: "Jasa Sembelih",
    shortLabel: "Jasa Sembelih",
  },
] as const;

export function parseServiceInterestList(raw?: string | null): string[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((part) => part.trim().toLowerCase())
        .filter(Boolean)
    )
  );
}

export function formatServiceInterestLabel(key: string): string {
  const normalized = key.trim().toLowerCase();
  if (normalized === "perawatan") return "Jasa Pemeliharaan/Perawatan";
  if (normalized === "sembelih") return "Jasa Sembelih";
  return key.trim();
}

export function formatServiceInterestSummary(raw?: string | null): string {
  const items = parseServiceInterestList(raw);
  if (items.length === 0) return "";
  return items.map(formatServiceInterestLabel).join(", ");
}
