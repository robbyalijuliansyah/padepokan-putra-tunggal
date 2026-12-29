import type { Service } from "@/db/schema";
import type { PublicSiteSettings } from "@/lib/site-defaults";

interface JsonLdProps {
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}

export function buildLocalBusinessWithServicesSchema(params: {
  settings: PublicSiteSettings;
  siteUrl: string;
  services: Service[];
}): Record<string, unknown> {
  const { settings, siteUrl, services } = params;

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: settings.brandName,
    description: settings.heroSubtitle,
    url: siteUrl,
    telephone: `+${settings.whatsappNumber.replace(/\D/g, "")}`,
    email: settings.contactEmail,
    image: settings.bannerUrl.startsWith("http")
      ? settings.bannerUrl
      : `${siteUrl}${settings.bannerUrl}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Dusun Tongtolokan RT/RW 011/006, Desa Manyingsal",
      addressLocality: "Cipunagara, Subang",
      addressRegion: "Jawa Barat",
      postalCode: "41257",
      addressCountry: "ID",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -6.5009434,
      longitude: 107.8347862,
    },
    hasMap: settings.mapsUrl,
    areaServed: ["Subang", "Jawa Barat", "Banten"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Produk Ternak Domba & Layanan Jasa ${settings.brandName}`,
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Katalog Produk Ternak Domba (Breeding, Pembesaran, Aqiqah & Qurban)",
            serviceType: "Penjualan Ternak Domba",
            description:
              "Katalog stok domba siap pilih dengan reservasi dan konfirmasi harga langsung via WhatsApp.",
            url: `${siteUrl}/katalog`,
          },
        },
        ...services.map((svc) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: svc.title,
            serviceType: svc.serviceType,
            description: svc.shortDescription,
            url: `${siteUrl}/layanan#${svc.slug}`,
          },
        })),
      ],
    },
  };
}
