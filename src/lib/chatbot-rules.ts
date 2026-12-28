import { SITE_CONFIG } from "./env";

export interface QuickReplyItem {
  id: string;
  label: string;
  answer: string;
  link?: { label: string; href: string };
}

export const CHATBOT_QUICK_REPLIES: QuickReplyItem[] = [
  {
    id: "lokasi",
    label: "Lokasi Kandang",
    answer: `Kandang kami berlokasi di ${SITE_CONFIG.address} (pengelola: ${SITE_CONFIG.ownerName}). Silakan buat janji kunjungan melalui WhatsApp terlebih dahulu agar kami bisa menyiapkan waktu terbaik.`,
    link: { label: "Lihat Halaman Kontak", href: "/kontak" },
  },
  {
    id: "kirim-luar-kota",
    label: "Kirim Luar Kota",
    answer:
      "Kami melayani pengiriman dalam kota Subang maupun luar kota, termasuk pengalaman kirim ke wilayah Banten. Ongkos kirim dan jadwal armada disepakati langsung bersama admin melalui WhatsApp sesuai kota tujuan dan jumlah domba.",
    link: { label: "Info Pengiriman & FAQ", href: "/tentang" },
  },
  {
    id: "pembayaran",
    label: "Opsi Pembayaran",
    answer:
      "Setelah stok dan harga disepakati di WhatsApp, pembayaran DP atau pelunasan dapat dilakukan melalui COD (sesuai kesepakatan), Transfer Bank, atau DANA. Website ini tidak memproses pembayaran online otomatis.",
  },
  {
    id: "lihat-stok",
    label: "Lihat Stok",
    answer:
      "Status ketersediaan domba (Tersedia, Dipesan DP, Terjual) selalu diperbarui di halaman Katalog. Untuk kepastian harga terbaru per ekor atau paket, silakan gunakan tombol Tanya Harga via WA.",
    link: { label: "Buka Katalog", href: "/katalog" },
  },
];

export function matchChatbotReply(input: string): QuickReplyItem {
  const normalized = input.toLowerCase().trim();

  if (/lokasi|alamat|kandang|dimana|di mana|subang|cipunagara|manyingsal/.test(normalized)) {
    return CHATBOT_QUICK_REPLIES[0];
  }
  if (/kirim|ongkir|luar kota|banten|antar|ekspedisi|pengiriman/.test(normalized)) {
    return CHATBOT_QUICK_REPLIES[1];
  }
  if (/bayar|pembayaran|cod|dana|transfer|dp|rekening/.test(normalized)) {
    return CHATBOT_QUICK_REPLIES[2];
  }
  if (/stok|tersedia|katalog|domba|pejantan|aqiqah|qurban|pembesaran/.test(normalized)) {
    return CHATBOT_QUICK_REPLIES[3];
  }

  return {
    id: "fallback",
    label: "Info Umum",
    answer:
      "Untuk pertanyaan harga spesifik, stok terbaru, atau kebutuhan paket khusus, silakan lanjut chat langsung bersama admin kami di WhatsApp agar mendapatkan informasi yang akurat.",
    link: { label: "Buka Katalog", href: "/katalog" },
  };
}
