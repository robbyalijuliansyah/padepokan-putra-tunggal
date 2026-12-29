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
    "Katalog produk ternak domba (breeding, pejantan, pembesaran, aqiqah & qurban) sekaligus layanan Jasa Pemeliharaan/Perawatan Ternak dan Jasa Sembelih dengan reservasi langsung via WhatsApp.",
  heroCtaText: "Lihat Katalog",
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  whatsappDisplay: SITE_CONFIG.whatsappDisplay,
  contactEmail: SITE_CONFIG.email,
  address: SITE_CONFIG.address,
  mapsUrl: "https://maps.app.goo.gl/dFiswgLHCCCAozUK9",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=-6.5009434,107.8347862&z=16&output=embed",
  footerTagline: `Peternakan domba milik ${SITE_CONFIG.ownerName} di Cipunagara, Subang. Melayani penjualan ternak domba serta Jasa Pemeliharaan/Perawatan Ternak dan Jasa Sembelih via reservasi WhatsApp.`,
  seoKeywords:
    "ternak domba subang, jual domba cipunagara, domba priangan subang, padepokan putra tunggal, domba breeding pejantan, bakalan pembesaran domba, paket aqiqah subang, domba qurban subang, kirim domba banten, jasa pemeliharaan domba subang, jasa perawatan ternak cipunagara, jasa sembelih domba subang, reservasi domba subang",
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? null,
  instagramUrl: null,
  tiktokUrl: null,
  facebookUrl: null,
  targetMonthlyViews: 200,
  targetMonthlyCta: 30,
};
