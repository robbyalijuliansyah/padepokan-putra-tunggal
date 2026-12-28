export const SITE_CONFIG = {
  brandName: "Padepokan Putra Tunggal",
  ownerName: "Bapak Sahrul Hidayat",
  address:
    "Dusun Tongtolokan RT/RW 011/006, Desa Manyingsal, Kec. Cipunagara, Kab. Subang, Jawa Barat 41257",
  shortLocation: "Cipunagara, Subang, Jawa Barat",
  whatsappDisplay: "0812-3784-3737",
  whatsappNumber: (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "6281237843737"
  ).replace(/\D/g, ""),
  email:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "padepokanputratunggal25@gmail.com",
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, ""),
} as const;

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET belum diatur atau kurang dari 32 karakter di environment variables."
    );
  }
  return secret;
}
