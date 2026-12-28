import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, ExternalLink, Video } from "lucide-react";
import {
  getPublicSheepList,
  getSheepBySlug,
  incrementSheepViews,
} from "@/db/queries";
import { JsonLd } from "@/components/public/JsonLd";
import { SheepCard } from "@/components/public/SheepCard";
import { SheepDetailActions } from "@/components/public/SheepDetailActions";
import { SheepGallery } from "@/components/public/SheepGallery";
import { SITE_CONFIG } from "@/lib/env";
import { formatWeight } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface DetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getSheepBySlug(slug);

  if (!item) {
    return {
      title: "Domba Tidak Ditemukan",
    };
  }

  return {
    title: `${item.title} (${item.code})`,
    description: item.metaDescription,
    alternates: {
      canonical: `/katalog/${item.slug}`,
    },
    openGraph: {
      title: item.title,
      description: item.metaDescription,
      type: "website",
      images: item.primaryImageUrl ? [item.primaryImageUrl] : ["/images/banner.png"],
    },
  };
}

export default async function SheepDetailPage({ params }: DetailPageProps) {
  const { slug } = await params;
  const item = await getSheepBySlug(slug);

  if (!item) {
    notFound();
  }

  // Catat jumlah kunjungan halaman secara ringan
  await incrementSheepViews(item.id);

  const availablePeers = await getPublicSheepList({
    status: "available",
    limit: 6,
  });
  const relatedItems = availablePeers
    .filter((peer) => peer.id !== item.id)
    .slice(0, 3);

  const gallery =
    item.images.length > 0
      ? item.images
      : [
          {
            id: 0,
            listingId: item.id,
            imageUrl: "/images/banner.png",
            altText: item.primaryImageAlt,
            sortOrder: 0,
          },
        ];

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${item.title} (${item.code})`,
    description: item.metaDescription,
    sku: item.code,
    category: item.categoryName,
    image: gallery.map((g) =>
      g.imageUrl.startsWith("http")
        ? g.imageUrl
        : `${SITE_CONFIG.siteUrl}${g.imageUrl}`
    ),
    brand: {
      "@type": "Brand",
      name: SITE_CONFIG.brandName,
    },
    offers: {
      "@type": "Offer",
      url: `${SITE_CONFIG.siteUrl}/katalog/${item.slug}`,
      availability:
        item.status === "available"
          ? "https://schema.org/InStock"
          : item.status === "booked"
            ? "https://schema.org/LimitedAvailability"
            : "https://schema.org/SoldOut",
      priceCurrency: "IDR",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: SITE_CONFIG.siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Katalog",
        item: `${SITE_CONFIG.siteUrl}/katalog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: item.title,
        item: `${SITE_CONFIG.siteUrl}/katalog/${item.slug}`,
      },
    ],
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted mb-4">
        <Link href="/" className="hover:text-forest-ink">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/katalog" className="hover:text-forest-ink">Katalog</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-ink font-medium truncate max-w-[220px] sm:max-w-none">{item.title}</span>
      </nav>

      <Link
        href="/katalog"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-ink hover:underline mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Katalog
      </Link>

      <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-8 shadow-soft">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Galeri Foto Interaktif */}
          <div className="lg:col-span-6 space-y-3">
            <SheepGallery images={gallery} status={item.status} />

            {item.videoUrl && (
              <a
                href={item.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-borderline bg-sand/50 px-4 py-2 text-xs font-semibold text-ink hover:bg-sage-soft transition-colors"
              >
                <Video className="w-4 h-4 text-forest-ink" />
                Tonton Video Dokumentasi
                <ExternalLink className="w-3.5 h-3.5 text-muted" />
              </a>
            )}
          </div>

          {/* Spesifikasi & CTA */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
              <span className="rounded-full bg-sage-soft text-forest-ink px-3 py-1">
                {item.categoryName}
              </span>
              <span className="text-muted tabular-nums">Kode {item.code}</span>
              {item.isSampleData && (
                <span className="rounded-full border border-gold/50 bg-gold/10 text-ink px-2.5 py-0.5">
                  Data Contoh
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight leading-snug mb-3">
              {item.title}
            </h1>

            <p className="text-sm font-semibold text-forest-ink mb-5">
              Harga: Tanya Harga via WhatsApp
            </p>

            <dl className="grid grid-cols-2 gap-3 mb-6">
              <div className="rounded-xl border border-borderline bg-sand/40 p-3.5">
                <dt className="text-xs text-muted">Ras / Jenis</dt>
                <dd className="text-sm font-bold text-ink mt-0.5">
                  {item.breed}
                </dd>
              </div>
              <div className="rounded-xl border border-borderline bg-sand/40 p-3.5">
                <dt className="text-xs text-muted">Kelamin</dt>
                <dd className="text-sm font-bold text-ink mt-0.5">
                  {item.gender}
                </dd>
              </div>
              <div className="rounded-xl border border-borderline bg-sand/40 p-3.5">
                <dt className="text-xs text-muted">Umur</dt>
                <dd className="text-sm font-bold text-ink mt-0.5 tabular-nums">
                  {item.ageText}
                </dd>
              </div>
              <div className="rounded-xl border border-borderline bg-sand/40 p-3.5">
                <dt className="text-xs text-muted">Bobot</dt>
                <dd className="text-sm font-bold text-ink mt-0.5 tabular-nums">
                  {formatWeight(item.weightKg)}
                </dd>
              </div>
            </dl>

            <div className="mb-6">
              <h2 className="text-sm font-bold text-ink mb-2">
                Keterangan Lengkap
              </h2>
              <p className="text-sm text-muted leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            </div>

            <div className="mt-auto pt-4 border-t border-borderline">
              <SheepDetailActions
                id={item.id}
                code={item.code}
                title={item.title}
                slug={item.slug}
                weightKg={item.weightKg}
                breed={item.breed}
                status={item.status}
                imageUrl={item.primaryImageUrl}
              />
            </div>
          </div>
        </div>
      </div>

      {relatedItems.length > 0 && (
        <div className="mt-10 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-forest-ink tracking-tight">
              Stok Lain yang Tersedia
            </h2>
            <Link
              href="/katalog?status=available"
              className="text-sm font-semibold text-forest-ink hover:underline"
            >
              Lihat Semua
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedItems.map((peer) => (
              <SheepCard key={peer.id} item={peer} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
