import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  MapPin,
  Package,
  Scissors,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  getActiveServices,
  getCategoriesWithCounts,
  getPublicSheepList,
  getPublishedTestimonials,
  getSiteSettings,
} from "@/db/queries";
import {
  FarmTicker,
  MagneticLinkButton,
  ShinyText,
  SwarmSplitText,
} from "@/components/public/AnimatedEffects";
import { GoogleMapEmbed } from "@/components/public/GoogleMapEmbed";
import {
  buildLocalBusinessWithServicesSchema,
  JsonLd,
} from "@/components/public/JsonLd";
import {
  BlurReveal,
  HeroStagger,
  HeroStaggerItem,
} from "@/components/public/MotionPrimitives";
import { SheepCarousel } from "@/components/public/SheepCarousel";
import { SwarmField } from "@/components/public/SwarmField";
import { TestimonialsSection } from "@/components/public/TestimonialsSection";
import { SITE_CONFIG } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, categories, featuredSheep, testimonials, activeServices] =
    await Promise.all([
      getSiteSettings(),
      getCategoriesWithCounts(),
      getPublicSheepList({ featuredOnly: true, limit: 12 }),
      getPublishedTestimonials(3),
      getActiveServices(),
    ]);

  const displaySheep =
    featuredSheep.length >= 4
      ? featuredSheep
      : await getPublicSheepList({ limit: 12 });

  const totalStok = categories.reduce((acc, c) => acc + c.listingCount, 0);

  const localBusinessSchema = buildLocalBusinessWithServicesSchema({
    settings,
    siteUrl: SITE_CONFIG.siteUrl,
    services: activeServices,
  });

  return (
    <div className="pb-6">
      <JsonLd data={localBusinessSchema} />

      {/* Hero Section dengan Swarm Rebuild Canvas */}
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

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <HeroStagger className="lg:col-span-6 text-white space-y-5">
              <HeroStaggerItem>
                <p className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-gold/35 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm">
                  <MapPin className="w-3.5 h-3.5 text-gold shrink-0" />
                  <ShinyText>{settings.heroBadge}</ShinyText>
                </p>
              </HeroStaggerItem>

              <SwarmSplitText
                text={settings.heroTitle}
                className="font-display text-3xl sm:text-5xl leading-[1.12] tracking-tight text-white"
              />

              <HeroStaggerItem>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                  {settings.heroSubtitle}
                </p>
                <p className="text-xs sm:text-sm text-gold/95 font-medium mt-2 max-w-xl">
                  Produk Ternak Domba + Layanan Jasa Pemeliharaan/Perawatan &amp;
                  Jasa Sembelih via reservasi WhatsApp.
                </p>
              </HeroStaggerItem>

              <HeroStaggerItem>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <MagneticLinkButton
                    href="/katalog"
                    className="bg-gold px-6 py-3 text-sm font-bold text-[#1f2924] shadow-soft hover:brightness-105"
                  >
                    <span>{settings.heroCtaText}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </MagneticLinkButton>

                  <MagneticLinkButton
                    href="/layanan"
                    className="border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 backdrop-blur-sm"
                  >
                    <span>Layanan Jasa</span>
                  </MagneticLinkButton>
                </div>
              </HeroStaggerItem>

              <HeroStaggerItem>
                <div className="grid grid-cols-3 gap-3 pt-3 max-w-md border-t border-white/15">
                  <div>
                    <p className="text-lg sm:text-xl font-bold text-gold tabular-nums">
                      {totalStok}+
                    </p>
                    <p className="text-[11px] text-white/75">Stok Domba Terdata</p>
                  </div>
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
                      Kirim Dalam &amp; Luar Kota
                    </p>
                  </div>
                </div>
              </HeroStaggerItem>
            </HeroStagger>

            <div className="lg:col-span-6">
              <div className="relative">
                <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-white/25 shadow-soft bg-[#112219] group">
                  <Image
                    src={settings.bannerUrl}
                    alt={`Kandang dan domba ${settings.brandName} Cipunagara Subang`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    unoptimized={!settings.bannerUrl.startsWith("/images/")}
                    priority
                    fetchPriority="high"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-xs text-white">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-sm border border-white/15 px-3 py-1 font-medium">
                      <Sparkles className="w-3.5 h-3.5 text-gold" />
                      Pilih langsung dari kandang
                    </span>
                    <span className="hidden sm:inline-flex items-center rounded-full bg-forest/90 px-3 py-1 font-semibold tabular-nums">
                      WA {settings.whatsappDisplay}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Running Highlight Ticker */}
      <FarmTicker />

      {/* Dua Pilar Layanan: Produk Ternak Domba & Layanan Jasa */}
      <BlurReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10 relative z-10">
        <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-7 shadow-card space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-ink mb-1">
                Dua Pilar Padepokan Putra Tunggal
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-forest-ink tracking-tight">
                Produk Ternak Domba &amp; Layanan Jasa
              </h2>
              <p className="text-xs sm:text-sm text-muted mt-1 max-w-2xl">
                Dirancang dengan katalog digital dan reservasi WhatsApp-first
                untuk menjawab kebutuhan produk domba sekaligus layanan jasa
                pendamping tanpa checkout otomatis.
              </p>
            </div>
            <Link
              href="/layanan"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-ink hover:underline self-start sm:self-auto shrink-0"
            >
              Selengkapnya tentang Jasa
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Pilar 1: Produk Ternak Domba */}
            <Link
              href="/katalog"
              className="group rounded-2xl border border-borderline bg-sand/35 p-5 flex flex-col justify-between gap-4 hover:border-forest/45 hover:bg-sage-soft/45 transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-forest text-white inline-flex items-center justify-center">
                    <Package className="w-5 h-5" />
                  </span>
                  <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-forest-ink">
                    Produk
                  </span>
                </div>
                <h3 className="text-base font-bold text-ink group-hover:text-forest-ink transition-colors">
                  Katalog Produk Ternak Domba
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Pilihan domba untuk breeding/pejantan, pembesaran bakalan,
                  serta kebutuhan aqiqah dan qurban dengan spesifikasi transparan.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-ink">
                Jelajahi Katalog ({totalStok}+ stok)
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>

            {/* Pilar 2: Layanan Jasa Dinamis (Pemeliharaan/Perawatan & Sembelih) */}
            {activeServices.slice(0, 2).map((svc) => {
              const isSembelih = svc.serviceType
                .toLowerCase()
                .includes("sembelih");
              const Icon = isSembelih ? Scissors : HeartHandshake;

              return (
                <Link
                  key={svc.id}
                  href={`/layanan#${svc.slug}`}
                  className="group rounded-2xl border border-borderline bg-sand/35 p-5 flex flex-col justify-between gap-4 hover:border-gold/60 hover:bg-sage-soft/45 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-10 h-10 rounded-xl bg-sage-soft text-forest-ink inline-flex items-center justify-center border border-forest/15">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold-ink">
                        Layanan Jasa
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-ink group-hover:text-forest-ink transition-colors">
                      {svc.title}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">
                      {svc.shortDescription}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-ink">
                    Jadwalkan &amp; Tanya via WA
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </BlurReveal>

      {/* Main Rounded Catalog Preview Container */}
      <BlurReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10 relative z-10">
        <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-8 shadow-soft">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-borderline">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-ink mb-1">
                Katalog Ready Stock
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-forest-ink tracking-tight">
                Stok Pilihan Kandang
              </h2>
              <p className="text-sm text-muted mt-1">
                Klik foto untuk memperbesar, atau pilih beberapa domba ke
                keranjang minat untuk konsultasi harga via WhatsApp.
              </p>
            </div>
            <MagneticLinkButton
              href="/katalog"
              className="bg-sage-soft px-4 py-2 text-sm font-semibold text-forest-ink hover:bg-forest hover:text-white self-start sm:self-auto"
            >
              <span>Semua Stok</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </MagneticLinkButton>
          </div>

          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
              <Link
                href="/katalog"
                className="shrink-0 rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-white"
              >
                Semua Kategori
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/katalog?kategori=${cat.slug}`}
                  className="shrink-0 rounded-full border border-borderline bg-sand/50 px-4 py-1.5 text-xs font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink hover:border-forest/30 transition-colors"
                >
                  {cat.name}{" "}
                  <span className="tabular-nums text-muted ml-1">
                    ({cat.listingCount})
                  </span>
                </Link>
              ))}
            </div>
          )}

          {displaySheep.length > 0 ? (
            <SheepCarousel items={displaySheep} intervalMs={4000} />
          ) : (
            <div className="rounded-2xl border border-dashed border-borderline bg-sand/40 p-10 text-center mt-4">
              <p className="text-sm font-semibold text-ink mb-1">
                Belum ada stok domba yang ditampilkan
              </p>
              <p className="text-xs text-muted max-w-md mx-auto">
                Tambahkan stok melalui Panel Admin atau jalankan{" "}
                <code className="px-1.5 py-0.5 rounded bg-surface border border-borderline">
                  npm run db:seed
                </code>
                .
              </p>
            </div>
          )}
        </div>
      </BlurReveal>

      {/* Keunggulan Ringkas */}
      <BlurReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <h2 className="sr-only">Keunggulan Padepokan Putra Tunggal</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-borderline bg-surface p-5 flex items-start gap-3.5 shadow-card hover:-translate-y-0.5 hover:border-forest/35 transition-all">
            <div className="w-10 h-10 rounded-xl bg-sage-soft text-forest-ink inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">
                Data Spesifikasi Jelas
              </h3>
              <p className="text-xs text-muted leading-relaxed mt-1">
                Setiap listing menampilkan ras, kelamin, umur, bobot timbang,
                dan status ketersediaan terkini.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-borderline bg-surface p-5 flex items-start gap-3.5 shadow-card hover:-translate-y-0.5 hover:border-forest/35 transition-all">
            <div className="w-10 h-10 rounded-xl bg-sage-soft text-forest-ink inline-flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">
                Kirim Dalam &amp; Luar Kota
              </h3>
              <p className="text-xs text-muted leading-relaxed mt-1">
                Berpengalaman melayani pengiriman dari Subang ke luar kota,
                termasuk wilayah Banten.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-borderline bg-surface p-5 flex items-start gap-3.5 shadow-card hover:-translate-y-0.5 hover:border-forest/35 transition-all">
            <div className="w-10 h-10 rounded-xl bg-sage-soft text-forest-ink inline-flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">
                Pembayaran Setelah Deal WA
              </h3>
              <p className="text-xs text-muted leading-relaxed mt-1">
                Tersedia opsi COD, Transfer Bank, atau DANA sesuai kesepakatan
                langsung dengan pengelola kandang.
              </p>
            </div>
          </div>
        </div>
      </BlurReveal>

      {/* Testimoni & Bukti Pengiriman */}
      {testimonials.length > 0 && (
        <BlurReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <TestimonialsSection items={testimonials} />
        </BlurReveal>
      )}

      {/* Google Maps Section */}
      <BlurReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <GoogleMapEmbed
          title={`Lokasi Kandang ${settings.brandName}`}
          address={settings.address}
          mapsUrl={settings.mapsUrl}
          mapsEmbedUrl={settings.mapsEmbedUrl}
          compact
        />
      </BlurReveal>
    </div>
  );
}
