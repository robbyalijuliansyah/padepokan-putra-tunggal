import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, User } from "lucide-react";
import { getSiteSettings } from "@/db/queries";
import { GoogleMapEmbed } from "@/components/public/GoogleMapEmbed";
import { JsonLd } from "@/components/public/JsonLd";
import { BlurReveal } from "@/components/public/MotionPrimitives";
import { buildWhatsAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kontak & Lokasi Kandang Subang",
  description:
    "Alamat kandang Padepokan Putra Tunggal di Dusun Tongtolokan, Desa Manyingsal, Kec. Cipunagara, Kab. Subang, Google Maps, dan kontak WhatsApp resmi.",
  alternates: { canonical: "/kontak" },
};

const FAQ_ITEMS = [
  {
    q: "Bagaimana cara menanyakan harga dan memesan domba?",
    a: "Pilih domba di halaman Katalog, lalu klik Tanya WA atau tambahkan beberapa ekor ke Keranjang Minat untuk mengirim satu pesan rangkuman ke WhatsApp admin.",
  },
  {
    q: "Apakah melayani pengiriman ke luar kota Subang?",
    a: "Ya, kami melayani pengiriman dalam maupun luar kota, termasuk pengalaman pengiriman ke wilayah Banten. Biaya kirim menyesuaikan jarak dan jumlah domba.",
  },
  {
    q: "Metode pembayaran apa saja yang tersedia?",
    a: "Pembayaran dilakukan setelah kesepakatan di WhatsApp melalui opsi COD (sesuai kesepakatan), Transfer Bank, atau DANA.",
  },
  {
    q: "Apakah bisa datang langsung untuk mengecek kondisi domba?",
    a: "Tentu bisa. Mohon konfirmasi jadwal kunjungan melalui WhatsApp agar pengelola siap menyambut di kandang.",
  },
  {
    q: "Apakah tersedia Jasa Pemeliharaan/Perawatan Ternak dan Jasa Sembelih?",
    a: "Ya, selain produk ternak domba, Padepokan Putra Tunggal juga melayani Jasa Pemeliharaan & Perawatan Ternak serta Jasa Sembelih. Rincian biaya, jadwal, dan teknisnya dikonfirmasi langsung melalui WhatsApp resmi Bapak Sahrul Hidayat.",
  },
  {
    q: "Mengapa pemesanan dilakukan lewat reservasi WhatsApp dan bukan checkout otomatis?",
    a: "Karena domba adalah hewan hidup yang memerlukan pengecekan kondisi fisik, penyesuaian bobot aktual, armada angkut khusus ternak, serta kesepakatan jadwal untuk layanan perawatan atau penyembelihan.",
  },
];

export default async function KontakPage() {
  const settings = await getSiteSettings();
  const waHref = buildWhatsAppUrl(
    `Assalamu'alaikum ${settings.brandName}, saya ingin menanyakan jadwal kunjungan / stok domba.`
  );

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <JsonLd data={faqSchema} />

      <BlurReveal className="rounded-2xl border border-borderline bg-surface p-6 sm:p-10 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-wider text-gold-ink mb-2">
          Kontak Resmi
        </p>
        <h1 className="font-display text-3xl sm:text-4xl text-forest-ink mb-3">
          Hubungi &amp; Kunjungi Kandang
        </h1>
        <p className="text-sm text-muted max-w-2xl mb-8">
          Silakan hubungi kami langsung melalui WhatsApp untuk respon paling
          cepat terkait ketersediaan stok, foto/video terbaru, dan estimasi
          pengiriman.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-borderline bg-sand/40 p-5 space-y-2">
            <User className="w-5 h-5 text-forest-ink" />
            <p className="text-xs font-semibold text-muted">Pengelola</p>
            <p className="text-sm font-bold text-ink">{settings.ownerName}</p>
          </div>

          <div className="rounded-2xl border border-borderline bg-sand/40 p-5 space-y-2">
            <MessageCircle className="w-5 h-5 text-forest-ink" />
            <p className="text-xs font-semibold text-muted">WhatsApp</p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-bold text-forest-ink hover:underline tabular-nums block"
            >
              {settings.whatsappDisplay}
            </a>
          </div>

          <div className="rounded-2xl border border-borderline bg-sand/40 p-5 space-y-2">
            <Mail className="w-5 h-5 text-forest-ink" />
            <p className="text-xs font-semibold text-muted">Email</p>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="text-sm font-bold text-ink hover:text-forest-ink break-all block"
            >
              {settings.contactEmail}
            </a>
          </div>

          <div className="rounded-2xl border border-borderline bg-sand/40 p-5 space-y-2">
            <MapPin className="w-5 h-5 text-gold" />
            <p className="text-xs font-semibold text-muted">Alamat Kandang</p>
            <p className="text-xs font-semibold text-ink leading-relaxed">
              {settings.address}
            </p>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Chat WhatsApp Sekarang
        </a>
      </BlurReveal>

      <BlurReveal delay={0.08}>
        <GoogleMapEmbed
          title={`Lokasi Google Maps — ${settings.brandName}`}
          address={settings.address}
          mapsUrl={settings.mapsUrl}
          mapsEmbedUrl={settings.mapsEmbedUrl}
        />
      </BlurReveal>

      <BlurReveal
        delay={0.12}
        className="rounded-2xl border border-borderline bg-surface p-6 sm:p-8 shadow-card"
      >
        <h2 className="text-xl font-bold text-forest-ink mb-5">
          Pertanyaan Umum (FAQ)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQ_ITEMS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-xl border border-borderline bg-sand/30 p-4 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-ink">{faq.q}</h3>
              <p className="text-xs text-muted leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </BlurReveal>
    </section>
  );
}
