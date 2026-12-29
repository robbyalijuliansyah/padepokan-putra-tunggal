import { SITE_CONFIG } from "./env";

export interface PublicSiteSettings {
  brandName: string;
  ownerName: string;
  logoUrl: string;
  bannerUrl: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  contactEmail: string;
  address: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  footerTagline: string;
  seoKeywords: string;
  gscVerification: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  targetMonthlyViews: number;
  targetMonthlyCta: number;
}

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  brandName: SITE_CONFIG.brandName,
  ownerName: SITE_CONFIG.ownerName,
  logoUrl: "/images/logo.png",
  bannerUrl: "/images/banner.png",
  heroBadge: SITE_CONFIG.shortLocation,
  heroTitle: "Ternak Domba Pilihan dari Kandang Padepokan Putra Tunggal",
  heroSubtitle:
    "Katalog stok siap pilih untuk kebutuhan breeding, pejantan, pembesaran, hingga paket aqiqah dan qurban. Tanya harga dan jadwalkan pengiriman luar kota langsung via WhatsApp.",
  heroCtaText: "Lihat Katalog",
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  whatsappDisplay: SITE_CONFIG.whatsappDisplay,
  contactEmail: SITE_CONFIG.email,
  address: SITE_CONFIG.address,
  mapsUrl: "https://maps.app.goo.gl/dFiswgLHCCCAozUK9",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=-6.5009434,107.8347862&z=16&output=embed",
  footerTagline: `Peternakan domba milik ${SITE_CONFIG.ownerName} di Cipunagara, Subang. Melayani breeding, pejantan, pembesaran, serta paket aqiqah dan qurban.`,
  seoKeywords:
    "ternak domba subang, jual domba cipunagara, domba priangan subang, padepokan putra tunggal, domba breeding pejantan, bakalan pembesaran domba, paket aqiqah subang, domba qurban subang, kirim domba banten",
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? null,
  instagramUrl: null,
  tiktokUrl: null,
  facebookUrl: null,
  targetMonthlyViews: 200,
  targetMonthlyCta: 30,
};
