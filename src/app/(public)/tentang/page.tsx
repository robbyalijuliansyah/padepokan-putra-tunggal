import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  Compass,
  HeartHandshake,
  MessageCircle,
  Truck,
} from "lucide-react";
import { getPublishedTestimonials, getSiteSettings } from "@/db/queries";
import { GoogleMapEmbed } from "@/components/public/GoogleMapEmbed";
import { BlurReveal } from "@/components/public/MotionPrimitives";
import { TestimonialsSection } from "@/components/public/TestimonialsSection";
import { buildWhatsAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tentang Kami — Model Produk & Jasa Ternak Domba Subang",
  description:
    "Profil Padepokan Putra Tunggal di Cipunagara, Subang: model bisnis Produk Ternak Domba serta Jasa Pemeliharaan/Perawatan Ternak & Jasa Sembelih dengan reservasi WhatsApp.",
  alternates: { canonical: "/tentang" },
};

export default async function TentangPage() {
  const [settings, testimonials] = await Promise.all([
    getSiteSettings(),
    getPublishedTestimonials(6),
  ]);
  const waHref = buildWhatsAppUrl(
    `Assalamu'alaikum ${settings.brandName}, saya ingin menanyakan info pengiriman luar kota.`
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <BlurReveal className="rounded-2xl border border-borderline bg-surface p-6 sm:p-10 shadow-soft">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-gold-ink">
              Profil Usaha
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-forest-ink leading-tight">
              {settings.brandName}
            </h1>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Dikelola langsung oleh{" "}
              <strong className="text-ink">{settings.ownerName}</strong> di{" "}
              {settings.address}. Kami menggabungkan penyediaan{" "}
              <strong className="text-ink">Produk Ternak Domba</strong>{" "}
              (breeding, pejantan, pembesaran, aqiqah &amp; qurban) bersama{" "}
              <strong className="text-ink">
                Jasa Pemeliharaan &amp; Perawatan Ternak
              </strong>{" "}
              serta <strong className="text-ink">Jasa Sembelih</strong> dengan
              komunikasi langsung yang transparan.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
              >
                Lihat Katalog
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/layanan"
                className="inline-flex items-center gap-2 rounded-full border border-borderline bg-sand/50 px-5 py-2.5 text-sm font-semibold text-forest-ink hover:bg-sage-soft transition-colors"
              >
                Layanan Jasa
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-borderline bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-sage-soft transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-forest-ink" />
                Chat WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-borderline bg-sand">
              <Image
                src={settings.bannerUrl}
                alt={`Kandang ${settings.brandName}`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                unoptimized={!settings.bannerUrl.startsWith("/images/")}
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </BlurReveal>

      {/* Model Bisnis Produk & Jasa + Alasan Reservasi WA & Local SEO */}
      <BlurReveal className="grid grid-cols-1 md:grid-cols-2 gap-6" delay={0.05}>
        <div className="rounded-2xl border border-borderline bg-surface p-6 space-y-3 shadow-card">
          <div className="w-10 h-10 rounded-full bg-sage-soft text-forest-ink inline-flex items-center justify-center">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-ink">
            Model Bisnis Produk &amp; Jasa
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            {settings.brandName} tidak hanya memasarkan{" "}
            <strong className="text-ink">produk ternak domba</strong> (breeding,
            pejantan, pembesaran, aqiqah, dan qurban), tetapi juga menghadirkan
            dua layanan jasa pendamping:{" "}
            <strong className="text-ink">
              Jasa Pemeliharaan &amp; Perawatan Ternak
            </strong>{" "}
            serta <strong className="text-ink">Jasa Sembelih</strong>. Kombinasi
            ini memudahkan pelanggan yang membutuhkan hewan sekaligus
            pendampingan perawatan maupun penyembelihan dalam satu koordinasi.
          </p>
          <Link
            href="/layanan"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-ink hover:underline"
          >
            Pelajari detail Layanan Jasa
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl border border-borderline bg-surface p-6 space-y-3 shadow-card">
          <div className="w-10 h-10 rounded-full bg-sage-soft text-forest-ink inline-flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-ink">
            Mengapa Reservasi WhatsApp-First &amp; Local SEO?
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Domba merupakan komoditas hewan hidup yang memerlukan pengecekan
            kondisi fisik, kesepakatan bobot terbaru, armada angkut khusus
            ternak, serta penjadwalan layanan secara personal — sehingga alur{" "}
            <strong className="text-ink">
              katalog digital &amp; reservasi WhatsApp
            </strong>{" "}
            jauh lebih sesuai dibanding checkout otomatis atau ekspedisi paket
            reguler. Website ini juga mengutamakan strategi{" "}
            <strong className="text-ink">organik dan Local SEO</strong> agar
            tetap mudah ditemukan di pencarian lokal Subang &amp; sekitarnya
            secara aman terhadap kebijakan iklan platform digital terkait hewan
            hidup.
          </p>
        </div>
      </BlurReveal>

      <BlurReveal className="grid grid-cols-1 md:grid-cols-2 gap-6" delay={0.08}>
        <div className="rounded-2xl border border-borderline bg-surface p-6 space-y-3 shadow-card">
          <div className="w-10 h-10 rounded-full bg-sage-soft text-forest-ink inline-flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-ink">
            Pengiriman Dalam &amp; Luar Kota
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Domba dapat diambil langsung ke kandang di Cipunagara, Subang, atau
            dikirim menggunakan armada angkut hewan. Kami juga berpengalaman
            mengirim domba ke luar kota, termasuk wilayah{" "}
            <strong className="text-ink">Banten</strong>. Estimasi ongkos kirim
            dan jadwal berangkat dikonfirmasi bersama admin melalui WhatsApp.
          </p>
        </div>

        <div className="rounded-2xl border border-borderline bg-surface p-6 space-y-3 shadow-card">
          <div className="w-10 h-10 rounded-full bg-sage-soft text-forest-ink inline-flex items-center justify-center">
            <Banknote className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-ink">
            Prosedur DP &amp; Pembayaran
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Website ini berfungsi sebagai katalog dan konsultasi cepat — tidak
            ada transaksi online otomatis. Setelah jenis domba, harga, dan ongkir
            disepakati di WhatsApp, pembayaran DP atau pelunasan dapat dilakukan
            melalui <strong className="text-ink">COD</strong>,{" "}
            <strong className="text-ink">Transfer Bank</strong>, atau{" "}
            <strong className="text-ink">DANA</strong>.
          </p>
        </div>
      </BlurReveal>

      {testimonials.length > 0 && (
        <BlurReveal delay={0.1}>
          <TestimonialsSection items={testimonials} />
        </BlurReveal>
      )}

      <BlurReveal delay={0.12}>
        <GoogleMapEmbed
          title={`Peta Lokasi ${settings.brandName}`}
          address={settings.address}
          mapsUrl={settings.mapsUrl}
          mapsEmbedUrl={settings.mapsEmbedUrl}
          compact
        />
      </BlurReveal>
    </section>
  );
}
