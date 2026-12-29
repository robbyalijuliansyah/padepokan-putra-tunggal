import {
  boolean,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const sheepStatusEnum = pgEnum("sheep_status", [
  "available",
  "booked",
  "sold",
]);

export const ctaActionTypeEnum = pgEnum("cta_action_type", [
  "wa_single",
  "wa_cart",
  "wa_chatbot",
  "wa_service",
]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  description: text("description").notNull().default(""),
});

export const sheepListings = pgTable(
  "sheep_listings",
  {
    id: serial("id").primaryKey(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    code: varchar("code", { length: 32 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    slug: varchar("slug", { length: 180 }).notNull().unique(),
    status: sheepStatusEnum("status").notNull().default("available"),
    breed: varchar("breed", { length: 100 }).notNull(),
    gender: varchar("gender", { length: 24 }).notNull(),
    ageText: varchar("age_text", { length: 64 }).notNull(),
    weightKg: numeric("weight_kg", { precision: 5, scale: 1 }).notNull(),
    description: text("description").notNull(),
    videoUrl: text("video_url"),
    metaDescription: varchar("meta_description", { length: 160 }).notNull(),
    isFeatured: boolean("is_featured").notNull().default(false),
    viewsCount: integer("views_count").notNull().default(0),
    isSampleData: boolean("is_sample_data").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("sheep_listings_status_idx").on(table.status),
    index("sheep_listings_category_idx").on(table.categoryId),
    index("sheep_listings_featured_idx").on(table.isFeatured),
  ]
);

export const sheepImages = pgTable(
  "sheep_images",
  {
    id: serial("id").primaryKey(),
    listingId: integer("listing_id")
      .notNull()
      .references(() => sheepListings.id, { onDelete: "cascade" }),
    imageUrl: text("image_url").notNull(),
    altText: varchar("alt_text", { length: 180 }).notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("sheep_images_listing_idx").on(table.listingId)]
);

export const ctaLogs = pgTable(
  "cta_logs",
  {
    id: serial("id").primaryKey(),
    listingId: integer("listing_id").references(() => sheepListings.id, {
      onDelete: "set null",
    }),
    actionType: ctaActionTypeEnum("action_type").notNull(),
    cityInput: varchar("city_input", { length: 120 }),
    serviceInterest: text("service_interest"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("cta_logs_action_idx").on(table.actionType),
    index("cta_logs_created_at_idx").on(table.createdAt),
  ]
);

export const services = pgTable(
  "services",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 160 }).notNull(),
    slug: varchar("slug", { length: 180 }).notNull().unique(),
    serviceType: varchar("service_type", { length: 64 }).notNull(),
    shortDescription: varchar("short_description", { length: 300 }).notNull(),
    description: text("description").notNull(),
    processNote: text("process_note").notNull().default(""),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("services_active_sort_idx").on(table.isActive, table.sortOrder),
  ]
);

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  brandName: varchar("brand_name", { length: 120 }).notNull(),
  ownerName: varchar("owner_name", { length: 120 }).notNull(),
  logoUrl: text("logo_url").notNull(),
  bannerUrl: text("banner_url").notNull(),
  heroBadge: varchar("hero_badge", { length: 120 }).notNull(),
  heroTitle: varchar("hero_title", { length: 180 }).notNull(),
  heroSubtitle: text("hero_subtitle").notNull(),
  heroCtaText: varchar("hero_cta_text", { length: 60 }).notNull(),
  whatsappNumber: varchar("whatsapp_number", { length: 32 }).notNull(),
  whatsappDisplay: varchar("whatsapp_display", { length: 32 }).notNull(),
  contactEmail: varchar("contact_email", { length: 160 }).notNull(),
  address: text("address").notNull(),
  mapsUrl: text("maps_url").notNull(),
  mapsEmbedUrl: text("maps_embed_url").notNull(),
  footerTagline: text("footer_tagline").notNull(),
  seoKeywords: text("seo_keywords").notNull(),
  gscVerification: varchar("gsc_verification", { length: 160 }),
  instagramUrl: text("instagram_url"),
  tiktokUrl: text("tiktok_url"),
  facebookUrl: text("facebook_url"),
  targetMonthlyViews: integer("target_monthly_views").notNull().default(200),
  targetMonthlyCta: integer("target_monthly_cta").notNull().default(30),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("password_reset_tokens_user_idx").on(table.userId)]
);

export const uploadedMedia = pgTable("uploaded_media", {
  id: serial("id").primaryKey(),
  mimeType: varchar("mime_type", { length: 40 }).notNull(),
  dataBase64: text("data_base64").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const testimonials = pgTable(
  "testimonials",
  {
    id: serial("id").primaryKey(),
    buyerName: varchar("buyer_name", { length: 120 }).notNull(),
    city: varchar("city", { length: 120 }).notNull(),
    quote: text("quote").notNull(),
    imageUrl: text("image_url"),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("testimonials_published_idx").on(table.isPublished)]
);

export const loginLogs = pgTable(
  "login_logs",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 160 }).notNull(),
    success: boolean("success").notNull(),
    ipAddress: varchar("ip_address", { length: 80 }).notNull().default("unknown"),
    userAgent: varchar("user_agent", { length: 240 }).notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("login_logs_created_at_idx").on(table.createdAt)]
);

export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type SheepListing = typeof sheepListings.$inferSelect;
export type SheepImage = typeof sheepImages.$inferSelect;
export type CtaLog = typeof ctaLogs.$inferSelect;
export type Service = typeof services.$inferSelect;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type UploadedMedia = typeof uploadedMedia.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type LoginLog = typeof loginLogs.$inferSelect;
export type SheepStatus = (typeof sheepStatusEnum.enumValues)[number];
export type CtaActionType = (typeof ctaActionTypeEnum.enumValues)[number];
