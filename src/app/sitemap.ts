import type { MetadataRoute } from "next";
import { getAllSlugsForSitemap } from "@/db/queries";
import { SITE_CONFIG } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_CONFIG.siteUrl}/`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_CONFIG.siteUrl}/katalog`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_CONFIG.siteUrl}/layanan`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_CONFIG.siteUrl}/tentang`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_CONFIG.siteUrl}/kontak`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const sheepSlugs = await getAllSlugsForSitemap();
  const sheepRoutes: MetadataRoute.Sitemap = sheepSlugs.map((item) => ({
    url: `${SITE_CONFIG.siteUrl}/katalog/${item.slug}`,
    lastModified: item.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...sheepRoutes];
}
