import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  CalendarCheck,
  ClipboardCheck,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Package,
  Scissors,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getActiveServices, getSiteSettings } from "@/db/queries";
import {
  MagneticLinkButton,
  ShinyText,
  SwarmSplitText,
} from "@/components/public/AnimatedEffects";
import { JsonLd } from "@/components/public/JsonLd";
import {
  BlurReveal,
  HeroStagger,
  HeroStaggerItem,
} from "@/components/public/MotionPrimitives";
import { ServiceCtaButton } from "@/components/public/ServiceCtaButton";
import { SwarmField } from "@/components/public/SwarmField";
import { SITE_CONFIG } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = "Layanan Jasa — Pemeliharaan Ternak & Jasa Sembelih Domba Subang";
  const description = `Layanan Jasa Pemeliharaan & Perawatan Ternak serta Jasa Sembelih domba di ${settings.brandName}, Cipunagara, Subang. Reservasi jadwal & konfirmasi biaya langsung via WhatsApp.`;

  return {
    title,
    description,
    alternates: { canonical: "/layanan" },
    openGraph: {
      title: `${title} | ${settings.brandName}`,
      description,
      type: "website",
      locale: "id_ID",
      url: `${SITE_CONFIG.siteUrl}/layanan`,
      images: [
        {
          url: settings.bannerUrl,
          alt: `Layanan Jasa ${settings.brandName} Cipunagara Subang`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${settings.brandName}`,
      description,
      images: [settings.bannerUrl],
    },
  };
}

const RESERVATION_STEPS = [
  {
    step: "01",
    title: "Pilih Domba atau Layanan Jasa",
    desc: "Telusuri stok domba di Katalog atau langsung pilih layanan Jasa Pemeliharaan/Perawatan Ternak maupun Jasa Sembelih di halaman ini.",
    icon: Package,
  },
  {
    step: "02",
    title: "Konsultasi & Penjadwalan via WA",
    desc: "Konfirmasikan kebutuhan domba, rencana jadwal perawatan atau penyembelihan, serta lokasi pengiriman langsung bersama Bapak Sahrul Hidayat.",
    icon: MessageCircle,
  },
  {
    step: "03",
    title: "Kesepakatan Biaya & Pelaksanaan",
    desc: "Setelah rincian biaya dan jadwal disepakati di WhatsApp, proses pemeliharaan, penyembelihan, atau pengantaran dilaksanakan sesuai kesepakatan.",
    icon: CalendarCheck,
  },
];

const SERVICE_FAQ_ITEMS = [
  {
    q: "Layanan jasa apa saja yang tersedia di Padepokan Putra Tunggal?",
    a: "Selain penjualan produk ternak domba, Padepokan Putra Tunggal menyediakan dua layanan jasa utama: Jasa Pemeliharaan & Perawatan Ternak serta Jasa Sembelih domba.",
  },
  {
    q: "Bagaimana cara mengetahui biaya dan jadwal layanan jasa?",
    a: "Biaya, jadwal, serta detail teknis pelaksanaan tidak dipatok otomatis di website dan dikonfirmasi langsung melalui WhatsApp resmi pengelola (Bapak Sahrul Hidayat) agar sesuai kebutuhan masing-masing pelanggan.",
  },
  {
    q: "Apakah layanan jasa bisa digabung saat memesan domba dari katalog?",
    a: "Ya. Saat melihat halaman detail domba maupun di Keranjang Minat, Anda dapat mencentang opsi tambahan Jasa Pemeliharaan/Perawatan dan/atau Jasa Sembelih agar langsung tercantum dalam pesan reservasi WhatsApp.",
  },
  {
    q: "Mengapa tidak menggunakan checkout otomatis dan ekspedisi reguler?",
    a: "Domba merupakan komoditas hewan hidup yang memerlukan pengecekan kondisi fisik, penyesuaian bobot aktual, armada angkut khusus ternak, serta kesepakatan jadwal langsung untuk perawatan maupun penyembelihan.",
  },
];

function getServiceCoverImage(serviceType: string): {
  src: string;
  alt: string;
} {
  if (serviceType.toLowerCase().includes("sembelih")) {
    return {
      src: "/images/sheep/domba-aqiqah-lokal-03.jpg",
      alt: "Domba pilihan sehat untuk layanan Jasa Sembelih — Padepokan Putra Tunggal Subang",
    };
  }
  return {
    src: "/images/sheep/indukan-priangan-04.jpg",
    alt: "Kandang perawatan domba bersih — Jasa Pemeliharaan & Perawatan Ternak Padepokan Putra Tunggal Subang",
  };
}

export default async function LayananPage() {
  const [settings, activeServices] = await Promise.all([
    getSiteSettings(),
    getActiveServices(),
  ]);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: SITE_CONFIG.siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Layanan Jasa",
        item: `${SITE_CONFIG.siteUrl}/layanan`,
      },
    ],
  };

  const servicesCatalogSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Layanan Jasa ${settings.brandName}`,
    itemListElement: activeServices.map((svc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: svc.title,
        serviceType: svc.serviceType,
        description: svc.description,
        url: `${SITE_CONFIG.siteUrl}/layanan#${svc.slug}`,
        areaServed: ["Subang", "Jawa Barat", "Banten"],
        provider: {
          "@type": "LocalBusiness",
          name: settings.brandName,
          telephone: `+${settings.whatsappNumber.replace(/\D/g, "")}`,
          address: settings.address,
        },
      },
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SERVICE_FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="pb-10">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={servicesCatalogSchema} />
      <JsonLd data={faqSchema} />

      {/* Full-Bleed Editorial Hero (2 Kolom Seimbang seperti Beranda) */}
      <section className="relative overflow-hidden border-b border-borderline bg-hero">
        <SwarmField />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gold/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-forest/30 blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <HeroStagger className="lg:col-span-7 text-white space-y-5">
              <HeroStaggerItem>
                <p className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-gold/35 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm">
                  <Sparkles className="w-3.5 h-3.5 text-gold shrink-0" />
                  <ShinyText>
                    Model Bisnis Produk &amp; Jasa &bull; Cipunagara, Subang
                  </ShinyText>
                </p>
              </HeroStaggerItem>

              <SwarmSplitText
                text="Layanan Jasa Pendamping Ternak Domba"
                className="font-display text-3xl sm:text-5xl leading-[1.12] tracking-tight text-white"
              />

              <HeroStaggerItem>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                  {settings.brandName} menggabungkan penyediaan{" "}
                  <strong className="text-white">Produk Ternak Domba</strong>{" "}
                  (breeding, pejantan, pembesaran, aqiqah &amp; qurban) bersama{" "}
                  <strong className="text-white">
                    Jasa Pemeliharaan &amp; Perawatan Ternak
                  </strong>{" "}
                  serta <strong className="text-white">Jasa Sembelih</strong>.
                  Seluruh biaya, jadwal, dan teknis pelaksanaan dikonfirmasi
                  langsung via WhatsApp bersama {settings.ownerName}.
                </p>
              </HeroStaggerItem>

              <HeroStaggerItem>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <ServiceCtaButton
                    serviceTitle="Konsultasi Layanan Jasa (Perawatan / Sembelih)"
                    serviceType="perawatan,sembelih"
                    label="Konsultasi Layanan via WA"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-bold text-[#1f2924] shadow-soft hover:brightness-105 transition-all"
                  />
                  <MagneticLinkButton
                    href="/katalog"
                    className="border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 backdrop-blur-sm"
                  >
                    <span>Lihat Katalog Domba</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </MagneticLinkButton>
                </div>
              </HeroStaggerItem>

              <HeroStaggerItem>
                <div className="grid grid-cols-3 gap-3 pt-3 max-w-md border-t border-white/15">
                  <div>
                    <p className="text-lg sm:text-xl font-bold text-gold tabular-nums">
                      {activeServices.length}
                    </p>
                    <p className="text-[11px] text-white/75">
                      Layanan Jasa Aktif
                    </p>
                  </div>
                  <div>
                    <p className="text-lg sm:text-xl font-bold text-gold">
                      Reservasi WA
                    </p>
                    <p className="text-[11px] text-white/75">
                      Penjadwalan Personal
                    </p>
                  </div>
                  <div>
                    <p className="text-lg sm:text-xl font-bold text-gold">
                      Fleksibel
                    </p>
                    <p className="text-[11px] text-white/75">
                      Gabung Katalog / Terpisah
                    </p>
                  </div>
                </div>
              </HeroStaggerItem>
            </HeroStagger>

            {/* Kolom Kanan: Visual Showcase Kandang & Quick Jump Layanan */}
            <div className="lg:col-span-5 space-y-3">
              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/20 shadow-soft bg-[#112219] group">
                <Image
                  src="/images/sheep/pejantan-priangan-01.jpg"
                  alt={`Kandang dan layanan perawatan domba ${settings.brandName} Subang`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  priority
                  fetchPriority="high"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 px-3 py-1 text-[11px] font-semibold text-white">
                    <MapPin className="w-3 h-3 text-gold" />
                    Ditangani Pengelola Kandang
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-xs font-bold leading-snug">
                      {settings.ownerName}
                    </p>
                    <p className="text-[11px] text-white/80">
                      Cipunagara, Subang &bull; WA {settings.whatsappDisplay}
                    </p>
                  </div>
                </div>
              </div>

              {/* Kartu Navigasi Cepat ke 2 Layanan Aktif */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeServices.slice(0, 2).map((svc) => {
                  const isSembelih = svc.serviceType
                    .toLowerCase()
                    .includes("sembelih");
                  const Icon = isSembelih ? Scissors : HeartHandshake;
                  return (
                    <a
                      key={svc.id}
                      href={`#${svc.slug}`}
                      className="group rounded-xl border border-white/15 bg-white/[0.07] hover:bg-white/[0.13] backdrop-blur-sm p-3.5 flex items-center justify-between gap-2.5 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-gold/20 text-gold inline-flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gold/90">
                            {isSembelih ? "Jasa 02" : "Jasa 01"}
                          </p>
                          <p className="text-xs font-bold text-white truncate">
                            {isSembelih ? "Jasa Sembelih" : "Perawatan Ternak"}
                          </p>
                        </div>
                      </div>
                      <ArrowDownRight className="w-4 h-4 text-white/60 group-hover:text-gold transition-colors shrink-0" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Konten Utama */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-10">
        {/* Pilihan Layanan Jasa Kandang */}
        <BlurReveal className="space-y-5" delay={0.05}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-ink mb-1">
                Layanan Aktif
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-forest-ink tracking-tight">
                Pilihan Layanan Jasa Kandang
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted max-w-md leading-relaxed">
              Setiap permintaan layanan dijadwalkan secara personal tanpa sistem
              checkout otomatis agar sesuai kondisi domba dan kebutuhan Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeServices.map((svc, index) => {
              const isSembelih = svc.serviceType
                .toLowerCase()
                .includes("sembelih");
              const Icon = isSembelih ? Scissors : HeartHandshake;
              const cover = getServiceCoverImage(svc.serviceType);

              return (
                <article
                  key={svc.id}
                  id={svc.slug}
                  className="group scroll-mt-24 rounded-2xl border border-borderline bg-surface overflow-hidden shadow-card flex flex-col justify-between hover:border-forest/45 hover:shadow-soft transition-all"
                >
                  <div>
                    {/* Header Foto Editorial */}
                    <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-sand">
                      <Image
                        src={cover.src}
                        alt={cover.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />

                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 px-3 py-1 text-[11px] font-bold text-white">
                          <Icon className="w-3.5 h-3.5 text-gold" />
                          {isSembelih ? "Layanan Sembelih" : "Layanan Perawatan"}
                        </span>
                        <span className="rounded-full bg-gold/90 px-2.5 py-0.5 text-[10px] font-bold text-[#1f2924] tabular-nums">
                          0{index + 1}
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 left-4 right-4 text-white">
                        <h3 className="font-display text-2xl sm:text-[1.65rem] leading-snug drop-shadow-sm">
                          {svc.title}
                        </h3>
                      </div>
                    </div>

                    {/* Isi Kartu */}
                    <div className="p-5 sm:p-6 space-y-4">
                      <p className="text-sm font-semibold text-forest-ink leading-relaxed">
                        {svc.shortDescription}
                      </p>

                      <p className="text-sm text-muted leading-relaxed whitespace-pre-line">
                        {svc.description}
                      </p>

                      {svc.processNote && (
                        <div className="rounded-xl border border-gold/30 bg-sand/45 p-4 space-y-1.5">
                          <p className="text-xs font-bold text-ink inline-flex items-center gap-1.5">
                            <CalendarCheck className="w-3.5 h-3.5 text-gold shrink-0" />
                            Alur &amp; Penjadwalan
                          </p>
                          <p className="text-xs text-muted leading-relaxed">
                            {svc.processNote}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer CTA */}
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-borderline/80 bg-sand/20 space-y-3">
                    <p className="text-[11px] text-muted">
                      Rincian biaya, jadwal, dan teknis pelaksanaan dikonfirmasi
                      langsung via WhatsApp{" "}
                      <strong className="text-ink">{settings.ownerName}</strong>.
                    </p>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <ServiceCtaButton
                        serviceTitle={svc.title}
                        serviceType={svc.serviceType}
                        label="Jadwalkan / Tanya via WA"
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
                      />
                      <Link
                        href="/katalog"
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-borderline bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
                      >
                        Pilih Domba
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </BlurReveal>

        {/* Alur Reservasi Produk & Jasa */}
        <BlurReveal
          delay={0.08}
          className="rounded-2xl border border-borderline bg-surface p-6 sm:p-8 shadow-soft space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 border-b border-borderline">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-ink mb-1">
                WhatsApp-First Reservation
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-forest-ink">
                Alur Reservasi Produk &amp; Jasa
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted max-w-xl leading-relaxed">
              Tidak menggunakan checkout otomatis maupun ekspedisi paket reguler
              karena domba adalah hewan hidup yang memerlukan kesesuaian kondisi
              fisik, armada angkut khusus, serta penjadwalan layanan secara
              langsung.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {RESERVATION_STEPS.map((item) => {
              const StepIcon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-borderline bg-sand/35 p-5 space-y-3 hover:border-forest/35 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 h-10 rounded-xl bg-sage-soft text-forest-ink inline-flex items-center justify-center">
                      <StepIcon className="w-5 h-5" />
                    </span>
                    <span className="rounded-full bg-forest text-white text-[11px] font-bold px-3 py-0.5 tabular-nums">
                      Langkah {item.step}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-forest/20 bg-sage-soft/60 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-forest-ink shrink-0 mt-0.5" />
              <p className="text-xs text-ink leading-relaxed">
                <strong>Transparan &amp; Fleksibel:</strong> Pembayaran (COD
                sesuai kesepakatan, Transfer Bank, atau DANA) baru dilakukan
                setelah Anda sepakat dengan pengelola melalui WhatsApp.
              </p>
            </div>
            <Link
              href="/tentang"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-ink hover:underline shrink-0"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Info Pengiriman &amp; DP
            </Link>
          </div>
        </BlurReveal>

        {/* FAQ Layanan Jasa */}
        <BlurReveal
          delay={0.12}
          className="rounded-2xl border border-borderline bg-surface p-6 sm:p-8 shadow-card space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-ink mb-1">
                Informasi Tambahan
              </p>
              <h2 className="font-display text-2xl text-forest-ink">
                Pertanyaan Umum Layanan Jasa
              </h2>
            </div>
            <ServiceCtaButton
              serviceTitle="Tanya Layanan Jasa Padepokan Putra Tunggal"
              serviceType="perawatan,sembelih"
              label="Tanya Langsung via WA"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-borderline bg-sand/50 px-4 py-2 text-xs font-semibold text-forest-ink hover:bg-sage-soft transition-colors self-start sm:self-auto"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SERVICE_FAQ_ITEMS.map((faq, idx) => (
              <div
                key={faq.q}
                className="rounded-xl border border-borderline bg-sand/30 p-4 sm:p-5 space-y-2"
              >
                <div className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-sage-soft text-[11px] font-bold text-forest-ink shrink-0 tabular-nums mt-0.5">
                    {idx + 1}
                  </span>
                  <h3 className="text-sm font-bold text-ink leading-snug">
                    {faq.q}
                  </h3>
                </div>
                <p className="text-xs text-muted leading-relaxed pl-8">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-borderline flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-forest-ink shrink-0" />
              WhatsApp Resmi:{" "}
              <strong className="text-ink tabular-nums">
                {settings.whatsappDisplay}
              </strong>{" "}
              ({settings.ownerName})
            </span>
            <Link
              href="/kontak"
              className="font-semibold text-forest-ink hover:underline"
            >
              Lihat Alamat &amp; Google Maps &rarr;
            </Link>
          </div>
        </BlurReveal>
      </section>
    </div>
  );
}
