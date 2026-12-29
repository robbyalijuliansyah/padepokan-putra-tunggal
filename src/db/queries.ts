import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "./index";
import { SAMPLE_CATEGORIES, SAMPLE_SHEEP_DETAILS } from "./sample-data";
import {
  categories,
  ctaLogs,
  loginLogs,
  services,
  sheepImages,
  sheepListings,
  siteSettings,
  testimonials,
  type Category,
  type CtaActionType,
  type LoginLog,
  type Service,
  type SheepImage,
  type SheepStatus,
  type Testimonial,
} from "./schema";
import {
  DEFAULT_SITE_SETTINGS,
  type PublicSiteSettings,
} from "@/lib/site-defaults";
import {
  DEFAULT_SERVICES,
  parseServiceInterestList,
} from "@/lib/service-defaults";

export interface PublicSheepCard {
  id: number;
  code: string;
  title: string;
  slug: string;
  status: SheepStatus;
  breed: string;
  gender: string;
  ageText: string;
  weightKg: string;
  isFeatured: boolean;
  isSampleData: boolean;
  viewsCount: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  primaryImageUrl: string | null;
  primaryImageAlt: string;
}

export interface PublicSheepDetail extends PublicSheepCard {
  description: string;
  videoUrl: string | null;
  metaDescription: string;
  updatedAt: Date;
  images: SheepImage[];
}

export interface CatalogFilters {
  categorySlug?: string;
  status?: SheepStatus;
  gender?: string;
  sort?: "terbaru" | "bobot_desc" | "bobot_asc";
  query?: string;
  featuredOnly?: boolean;
  limit?: number;
}

export async function getCategoriesWithCounts(): Promise<
  Array<Category & { listingCount: number }>
> {
  if (!isDatabaseConfigured()) return SAMPLE_CATEGORIES;

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        listingCount: sql<number>`count(${sheepListings.id})::int`,
      })
      .from(categories)
      .leftJoin(sheepListings, eq(sheepListings.categoryId, categories.id))
      .groupBy(categories.id)
      .orderBy(asc(categories.id));

    return rows;
  } catch (error) {
    console.error("getCategoriesWithCounts error:", error);
    return [];
  }
}

export async function getPublicSheepList(
  filters: CatalogFilters = {}
): Promise<PublicSheepCard[]> {
  if (!isDatabaseConfigured()) {
    let list = SAMPLE_SHEEP_DETAILS.slice();
    if (filters.categorySlug && filters.categorySlug !== "semua") {
      list = list.filter((i) => i.categorySlug === filters.categorySlug);
    }
    if (filters.status) {
      list = list.filter((i) => i.status === filters.status);
    }
    if (filters.gender) {
      list = list.filter((i) => i.gender === filters.gender);
    }
    if (filters.featuredOnly) {
      list = list.filter((i) => i.isFeatured);
    }
    if (filters.query && filters.query.trim().length > 0) {
      const q = filters.query.trim().toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.code.toLowerCase().includes(q) ||
          i.breed.toLowerCase().includes(q)
      );
    }
    if (filters.sort === "bobot_desc") {
      list.sort((a, b) => Number(b.weightKg) - Number(a.weightKg));
    } else if (filters.sort === "bobot_asc") {
      list.sort((a, b) => Number(a.weightKg) - Number(b.weightKg));
    }
    return list.slice(0, filters.limit ?? 60);
  }

  try {
    const db = getDb();
    const conditions = [];

    if (filters.categorySlug && filters.categorySlug !== "semua") {
      conditions.push(eq(categories.slug, filters.categorySlug));
    }

    if (filters.status) {
      conditions.push(eq(sheepListings.status, filters.status));
    }

    if (filters.gender) {
      conditions.push(eq(sheepListings.gender, filters.gender));
    }

    if (filters.featuredOnly) {
      conditions.push(eq(sheepListings.isFeatured, true));
    }

    if (filters.query && filters.query.trim().length > 0) {
      const pattern = `%${filters.query.trim()}%`;
      conditions.push(
        or(
          ilike(sheepListings.title, pattern),
          ilike(sheepListings.code, pattern),
          ilike(sheepListings.breed, pattern)
        )
      );
    }

    const orderClauses =
      filters.sort === "bobot_desc"
        ? [desc(sql`${sheepListings.weightKg}::numeric`), desc(sheepListings.updatedAt)]
        : filters.sort === "bobot_asc"
          ? [asc(sql`${sheepListings.weightKg}::numeric`), desc(sheepListings.updatedAt)]
          : [
              sql`CASE ${sheepListings.status} WHEN 'available' THEN 1 WHEN 'booked' THEN 2 ELSE 3 END`,
              desc(sheepListings.updatedAt),
            ];

    const baseQuery = db
      .select({
        id: sheepListings.id,
        code: sheepListings.code,
        title: sheepListings.title,
        slug: sheepListings.slug,
        status: sheepListings.status,
        breed: sheepListings.breed,
        gender: sheepListings.gender,
        ageText: sheepListings.ageText,
        weightKg: sheepListings.weightKg,
        isFeatured: sheepListings.isFeatured,
        isSampleData: sheepListings.isSampleData,
        viewsCount: sheepListings.viewsCount,
        categoryId: categories.id,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(sheepListings)
      .innerJoin(categories, eq(sheepListings.categoryId, categories.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(...orderClauses)
      .limit(filters.limit ?? 60);

    const listings = await baseQuery;
    if (listings.length === 0) return [];

    const ids = listings.map((item) => item.id);
    const images = await db
      .select()
      .from(sheepImages)
      .where(inArray(sheepImages.listingId, ids))
      .orderBy(asc(sheepImages.sortOrder), asc(sheepImages.id));

    const firstImageByListing = new Map<number, SheepImage>();
    for (const img of images) {
      if (!firstImageByListing.has(img.listingId)) {
        firstImageByListing.set(img.listingId, img);
      }
    }

    return listings.map((item) => {
      const img = firstImageByListing.get(item.id);
      return {
        ...item,
        primaryImageUrl: img?.imageUrl ?? null,
        primaryImageAlt:
          img?.altText ?? `${item.title} — Padepokan Putra Tunggal Subang`,
      };
    });
  } catch (error) {
    console.error("getPublicSheepList error:", error);
    return [];
  }
}

export async function getSheepBySlug(
  slug: string
): Promise<PublicSheepDetail | null> {
  if (!isDatabaseConfigured()) {
    return SAMPLE_SHEEP_DETAILS.find((item) => item.slug === slug) ?? null;
  }

  try {
    const db = getDb();
    const [row] = await db
      .select({
        id: sheepListings.id,
        code: sheepListings.code,
        title: sheepListings.title,
        slug: sheepListings.slug,
        status: sheepListings.status,
        breed: sheepListings.breed,
        gender: sheepListings.gender,
        ageText: sheepListings.ageText,
        weightKg: sheepListings.weightKg,
        description: sheepListings.description,
        videoUrl: sheepListings.videoUrl,
        metaDescription: sheepListings.metaDescription,
        isFeatured: sheepListings.isFeatured,
        isSampleData: sheepListings.isSampleData,
        viewsCount: sheepListings.viewsCount,
        updatedAt: sheepListings.updatedAt,
        categoryId: categories.id,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(sheepListings)
      .innerJoin(categories, eq(sheepListings.categoryId, categories.id))
      .where(eq(sheepListings.slug, slug))
      .limit(1);

    if (!row) return null;

    const images = await db
      .select()
      .from(sheepImages)
      .where(eq(sheepImages.listingId, row.id))
      .orderBy(asc(sheepImages.sortOrder), asc(sheepImages.id));

    return {
      ...row,
      images,
      primaryImageUrl: images[0]?.imageUrl ?? null,
      primaryImageAlt:
        images[0]?.altText ?? `${row.title} — Padepokan Putra Tunggal Subang`,
    };
  } catch (error) {
    console.error("getSheepBySlug error:", error);
    return null;
  }
}

export async function incrementSheepViews(listingId: number): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    const db = getDb();
    await db
      .update(sheepListings)
      .set({ viewsCount: sql`${sheepListings.viewsCount} + 1` })
      .where(eq(sheepListings.id, listingId));
  } catch (error) {
    console.error("incrementSheepViews error:", error);
  }
}

export async function getAllSlugsForSitemap(): Promise<
  Array<{ slug: string; updatedAt: Date }>
> {
  if (!isDatabaseConfigured()) {
    return SAMPLE_SHEEP_DETAILS.map((i) => ({
      slug: i.slug,
      updatedAt: i.updatedAt,
    }));
  }
  try {
    const db = getDb();
    return await db
      .select({
        slug: sheepListings.slug,
        updatedAt: sheepListings.updatedAt,
      })
      .from(sheepListings)
      .orderBy(desc(sheepListings.updatedAt));
  } catch (error) {
    console.error("getAllSlugsForSitemap error:", error);
    return [];
  }
}

export interface AdminDashboardStats {
  totalListings: number;
  availableCount: number;
  bookedCount: number;
  soldCount: number;
  totalViews: number;
  ctaCounts: {
    wa_single: number;
    wa_cart: number;
    wa_chatbot: number;
    wa_service: number;
    total: number;
  };
  serviceInterestCounts: {
    perawatan: number;
    sembelih: number;
    other: number;
    totalWithService: number;
  };
  topListings: Array<{
    id: number;
    code: string;
    title: string;
    slug: string;
    status: SheepStatus;
    viewsCount: number;
    ctaCount: number;
  }>;
}

export interface RecentCtaLogItem {
  id: number;
  actionType: CtaActionType;
  cityInput: string | null;
  serviceInterest: string | null;
  createdAt: Date;
  listingCode: string | null;
  listingTitle: string | null;
  listingSlug: string | null;
}

export async function getActiveServices(): Promise<Service[]> {
  if (!isDatabaseConfigured()) return DEFAULT_SERVICES;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(asc(services.sortOrder), asc(services.id));

    return rows.length > 0 ? rows : DEFAULT_SERVICES;
  } catch (error) {
    console.warn(
      "getActiveServices fallback (jalankan npm run db:migrate-services jika tabel services belum dibuat):",
      error instanceof Error ? error.message : error
    );
    return DEFAULT_SERVICES;
  }
}

export async function getAllServices(): Promise<Service[]> {
  if (!isDatabaseConfigured()) return DEFAULT_SERVICES;

  try {
    const db = getDb();
    return await db
      .select()
      .from(services)
      .orderBy(asc(services.sortOrder), asc(services.id));
  } catch (error) {
    console.warn(
      "getAllServices fallback:",
      error instanceof Error ? error.message : error
    );
    return DEFAULT_SERVICES;
  }
}

export async function getSiteSettings(): Promise<PublicSiteSettings> {
  if (!isDatabaseConfigured()) return DEFAULT_SITE_SETTINGS;

  try {
    const db = getDb();
    const [row] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);

    if (!row) return DEFAULT_SITE_SETTINGS;

    return {
      brandName: row.brandName,
      ownerName: row.ownerName,
      logoUrl: row.logoUrl,
      bannerUrl: row.bannerUrl,
      heroBadge: row.heroBadge,
      heroTitle: row.heroTitle,
      heroSubtitle: row.heroSubtitle,
      heroCtaText: row.heroCtaText,
      whatsappNumber: row.whatsappNumber,
      whatsappDisplay: row.whatsappDisplay,
      contactEmail: row.contactEmail,
      address: row.address,
      mapsUrl: row.mapsUrl,
      mapsEmbedUrl: row.mapsEmbedUrl,
      footerTagline: row.footerTagline,
      seoKeywords: row.seoKeywords,
      gscVerification: row.gscVerification,
      instagramUrl: row.instagramUrl,
      tiktokUrl: row.tiktokUrl,
      facebookUrl: row.facebookUrl,
      targetMonthlyViews: row.targetMonthlyViews ?? 200,
      targetMonthlyCta: row.targetMonthlyCta ?? 30,
    };
  } catch (error) {
    console.error("getSiteSettings error:", error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export interface DailyCtaPoint {
  dateLabel: string;
  wa_single: number;
  wa_cart: number;
  wa_chatbot: number;
  wa_service: number;
  total: number;
}

export async function getCtaTrendLast7Days(
  daysCount = 7
): Promise<DailyCtaPoint[]> {
  const safeDays = daysCount === 30 ? 30 : 7;
  const days: DailyCtaPoint[] = [];
  const keyMap = new Map<string, DailyCtaPoint>();

  for (let i = safeDays - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
    });
    const pt: DailyCtaPoint = {
      dateLabel: label,
      wa_single: 0,
      wa_cart: 0,
      wa_chatbot: 0,
      wa_service: 0,
      total: 0,
    };
    days.push(pt);
    keyMap.set(key, pt);
  }

  if (!isDatabaseConfigured()) return days;

  try {
    const db = getDb();
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (safeDays - 1));

    const rows = await db
      .select({
        actionType: ctaLogs.actionType,
        createdAt: ctaLogs.createdAt,
      })
      .from(ctaLogs)
      .where(sql`${ctaLogs.createdAt} >= ${start.toISOString()}`);

    for (const row of rows) {
      const key = new Date(row.createdAt).toISOString().slice(0, 10);
      const pt = keyMap.get(key);
      if (pt) {
        if (row.actionType in pt) {
          pt[row.actionType] += 1;
        }
        pt.total += 1;
      }
    }
    return days;
  } catch (error) {
    console.error("getCtaTrendLast7Days error:", error);
    return days;
  }
}

export interface CityStatPoint {
  city: string;
  count: number;
}

export async function getTopDestinationCities(
  days?: number,
  limit = 6
): Promise<CityStatPoint[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    const db = getDb();
    const conditions = [
      sql`${ctaLogs.cityInput} IS NOT NULL`,
      sql`trim(${ctaLogs.cityInput}) <> ''`,
    ];
    if (days && days > 0) {
      const start = new Date();
      start.setDate(start.getDate() - days);
      conditions.push(sql`${ctaLogs.createdAt} >= ${start.toISOString()}`);
    }

    const rows = await db
      .select({
        city: sql<string>`trim(${ctaLogs.cityInput})`,
        count: sql<number>`count(*)::int`,
      })
      .from(ctaLogs)
      .where(and(...conditions))
      .groupBy(sql`trim(${ctaLogs.cityInput})`)
      .orderBy(desc(sql`count(*)`))
      .limit(limit);

    return rows;
  } catch (error) {
    console.error("getTopDestinationCities error:", error);
    return [];
  }
}

export async function getPublishedTestimonials(
  limit = 6
): Promise<Testimonial[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const db = getDb();
    return await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.isPublished, true))
      .orderBy(desc(testimonials.createdAt))
      .limit(limit);
  } catch (error) {
    console.error("getPublishedTestimonials error:", error);
    return [];
  }
}

export async function getAllTestimonials(): Promise<Testimonial[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const db = getDb();
    return await db
      .select()
      .from(testimonials)
      .orderBy(desc(testimonials.createdAt))
      .limit(100);
  } catch (error) {
    console.error("getAllTestimonials error:", error);
    return [];
  }
}

export async function getRecentLoginLogs(limit = 15): Promise<LoginLog[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const db = getDb();
    return await db
      .select()
      .from(loginLogs)
      .orderBy(desc(loginLogs.createdAt))
      .limit(limit);
  } catch (error) {
    console.error("getRecentLoginLogs error:", error);
    return [];
  }
}

export async function getRecentCtaLogs(
  limit = 10
): Promise<RecentCtaLogItem[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    const db = getDb();
    return await db
      .select({
        id: ctaLogs.id,
        actionType: ctaLogs.actionType,
        cityInput: ctaLogs.cityInput,
        serviceInterest: ctaLogs.serviceInterest,
        createdAt: ctaLogs.createdAt,
        listingCode: sheepListings.code,
        listingTitle: sheepListings.title,
        listingSlug: sheepListings.slug,
      })
      .from(ctaLogs)
      .leftJoin(sheepListings, eq(ctaLogs.listingId, sheepListings.id))
      .orderBy(desc(ctaLogs.createdAt))
      .limit(limit);
  } catch {
    // Fallback aman bila kolom service_interest belum dimigrasi di database
    try {
      const db = getDb();
      const rows = await db
        .select({
          id: ctaLogs.id,
          actionType: ctaLogs.actionType,
          cityInput: ctaLogs.cityInput,
          createdAt: ctaLogs.createdAt,
          listingCode: sheepListings.code,
          listingTitle: sheepListings.title,
          listingSlug: sheepListings.slug,
        })
        .from(ctaLogs)
        .leftJoin(sheepListings, eq(ctaLogs.listingId, sheepListings.id))
        .orderBy(desc(ctaLogs.createdAt))
        .limit(limit);
      return rows.map((row) => ({ ...row, serviceInterest: null }));
    } catch (error) {
      console.error("getRecentCtaLogs error:", error);
      return [];
    }
  }
}

export async function getAdminSheepList(): Promise<PublicSheepDetail[]> {
  if (!isDatabaseConfigured()) return SAMPLE_SHEEP_DETAILS;

  const db = getDb();
  const rows = await db
    .select({
      id: sheepListings.id,
      code: sheepListings.code,
      title: sheepListings.title,
      slug: sheepListings.slug,
      status: sheepListings.status,
      breed: sheepListings.breed,
      gender: sheepListings.gender,
      ageText: sheepListings.ageText,
      weightKg: sheepListings.weightKg,
      description: sheepListings.description,
      videoUrl: sheepListings.videoUrl,
      metaDescription: sheepListings.metaDescription,
      isFeatured: sheepListings.isFeatured,
      isSampleData: sheepListings.isSampleData,
      viewsCount: sheepListings.viewsCount,
      updatedAt: sheepListings.updatedAt,
      categoryId: categories.id,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(sheepListings)
    .innerJoin(categories, eq(sheepListings.categoryId, categories.id))
    .orderBy(desc(sheepListings.updatedAt))
    .limit(200);

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const imgs = await db
    .select()
    .from(sheepImages)
    .where(inArray(sheepImages.listingId, ids))
    .orderBy(asc(sheepImages.sortOrder), asc(sheepImages.id));

  const imgMap = new Map<number, SheepImage[]>();
  for (const img of imgs) {
    const existing = imgMap.get(img.listingId) ?? [];
    existing.push(img);
    imgMap.set(img.listingId, existing);
  }

  return rows.map((row) => {
    const listingImages = imgMap.get(row.id) ?? [];
    return {
      ...row,
      images: listingImages,
      primaryImageUrl: listingImages[0]?.imageUrl ?? null,
      primaryImageAlt:
        listingImages[0]?.altText ??
        `${row.title} — Padepokan Putra Tunggal Subang`,
    };
  });
}

export async function getAdminDashboardStats(
  days?: number
): Promise<AdminDashboardStats> {
  const emptyStats: AdminDashboardStats = {
    totalListings: 0,
    availableCount: 0,
    bookedCount: 0,
    soldCount: 0,
    totalViews: 0,
    ctaCounts: {
      wa_single: 0,
      wa_cart: 0,
      wa_chatbot: 0,
      wa_service: 0,
      total: 0,
    },
    serviceInterestCounts: {
      perawatan: 0,
      sembelih: 0,
      other: 0,
      totalWithService: 0,
    },
    topListings: [],
  };

  if (!isDatabaseConfigured()) return emptyStats;

  const db = getDb();

  const statusRows = await db
    .select({
      status: sheepListings.status,
      count: sql<number>`count(*)::int`,
      views: sql<number>`coalesce(sum(${sheepListings.viewsCount}), 0)::int`,
    })
    .from(sheepListings)
    .groupBy(sheepListings.status);

  let availableCount = 0;
  let bookedCount = 0;
  let soldCount = 0;
  let totalViews = 0;

  for (const row of statusRows) {
    totalViews += row.views;
    if (row.status === "available") availableCount = row.count;
    if (row.status === "booked") bookedCount = row.count;
    if (row.status === "sold") soldCount = row.count;
  }

  let ctaSinceIso: string | null = null;
  if (days && days > 0) {
    const start = new Date();
    start.setDate(start.getDate() - days);
    ctaSinceIso = start.toISOString();
  }

  const ctaRows = await db
    .select({
      actionType: ctaLogs.actionType,
      count: sql<number>`count(*)::int`,
    })
    .from(ctaLogs)
    .where(ctaSinceIso ? sql`${ctaLogs.createdAt} >= ${ctaSinceIso}` : undefined)
    .groupBy(ctaLogs.actionType);

  const ctaCounts = {
    wa_single: 0,
    wa_cart: 0,
    wa_chatbot: 0,
    wa_service: 0,
    total: 0,
  };
  for (const row of ctaRows) {
    if (row.actionType in ctaCounts) {
      ctaCounts[row.actionType] = row.count;
    }
    ctaCounts.total += row.count;
  }

  const serviceInterestCounts = {
    perawatan: 0,
    sembelih: 0,
    other: 0,
    totalWithService: 0,
  };

  try {
    const serviceRows = await db
      .select({
        serviceInterest: ctaLogs.serviceInterest,
      })
      .from(ctaLogs)
      .where(
        and(
          sql`${ctaLogs.serviceInterest} IS NOT NULL`,
          sql`trim(${ctaLogs.serviceInterest}) <> ''`,
          ctaSinceIso ? sql`${ctaLogs.createdAt} >= ${ctaSinceIso}` : undefined
        )
      );

    for (const row of serviceRows) {
      const tokens = parseServiceInterestList(row.serviceInterest);
      if (tokens.length === 0) continue;
      serviceInterestCounts.totalWithService += 1;
      for (const token of tokens) {
        if (token === "perawatan") serviceInterestCounts.perawatan += 1;
        else if (token === "sembelih") serviceInterestCounts.sembelih += 1;
        else serviceInterestCounts.other += 1;
      }
    }
  } catch {
    // Aman bila kolom service_interest belum dimigrasi
  }

  const topListings = await db
    .select({
      id: sheepListings.id,
      code: sheepListings.code,
      title: sheepListings.title,
      slug: sheepListings.slug,
      status: sheepListings.status,
      viewsCount: sheepListings.viewsCount,
      ctaCount: sql<number>`count(${ctaLogs.id})::int`,
    })
    .from(sheepListings)
    .leftJoin(ctaLogs, eq(ctaLogs.listingId, sheepListings.id))
    .groupBy(sheepListings.id)
    .orderBy(
      desc(sql`${sheepListings.viewsCount} + count(${ctaLogs.id})`),
      desc(sheepListings.updatedAt)
    )
    .limit(5);

  return {
    totalListings: availableCount + bookedCount + soldCount,
    availableCount,
    bookedCount,
    soldCount,
    totalViews,
    ctaCounts,
    serviceInterestCounts,
    topListings,
  };
}
