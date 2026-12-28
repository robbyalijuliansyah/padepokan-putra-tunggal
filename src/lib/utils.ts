import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { SITE_CONFIG } from "./env";
import type { SheepStatus } from "@/db/schema";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatWeight(weightKg: string | number): string {
  const parsed = typeof weightKg === "number" ? weightKg : Number(weightKg);
  if (!Number.isFinite(parsed)) return `${weightKg} kg`;
  return `${parsed.toLocaleString("id-ID", {
    minimumFractionDigits: parsed % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  })} kg`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export const STATUS_LABEL: Record<SheepStatus, string> = {
  available: "Tersedia",
  booked: "Dipesan DP",
  sold: "Terjual",
};

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encoded}`;
}

export function buildSingleSheepWaMessage(item: {
  code: string;
  title: string;
  weightKg: string | number;
  slug: string;
}): string {
  return [
    "Assalamu'alaikum Admin Padepokan Putra Tunggal,",
    "",
    "Saya ingin menanyakan harga dan ketersediaan domba berikut:",
    `- Kode: ${item.code}`,
    `- Nama: ${item.title}`,
    `- Bobot: ${formatWeight(item.weightKg)}`,
    `- Tautan: ${SITE_CONFIG.siteUrl}/katalog/${item.slug}`,
    "",
    "Mohon info harga dan opsi pengirimannya. Terima kasih.",
  ].join("\n");
}

export function buildCartWaMessage(
  items: Array<{
    code: string;
    title: string;
    weightKg: string | number;
    slug: string;
  }>,
  city?: string
): string {
  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. [${item.code}] ${item.title} (${formatWeight(item.weightKg)})`
  );

  return [
    "Assalamu'alaikum Admin Padepokan Putra Tunggal,",
    "",
    "Saya ingin menanyakan harga dan detail untuk pilihan domba berikut:",
    ...lines,
    "",
    city && city.trim().length > 0
      ? `Kota tujuan pengiriman: ${city.trim()}`
      : "Kota tujuan pengiriman: (belum diisi)",
    "",
    "Mohon info ketersediaan, harga, serta estimasi ongkos kirim. Terima kasih.",
  ].join("\n");
}
