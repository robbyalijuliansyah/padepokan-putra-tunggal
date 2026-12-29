import { z } from "zod";

export const sheepStatusSchema = z.enum(["available", "booked", "sold"]);
export const ctaActionTypeSchema = z.enum(["wa_single", "wa_cart", "wa_chatbot"]);

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .url("Format URL tidak valid.")
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL hanya boleh menggunakan protokol https:// atau http://.");

export const loginSchema = z.object({
  email: z.string().trim().email("Email tidak valid.").max(160),
  password: z.string().min(6, "Password minimal 6 karakter.").max(128),
});

export const ctaLogPayloadSchema = z.object({
  listingId: z.number().int().positive().nullable().optional(),
  actionType: ctaActionTypeSchema,
  cityInput: z.string().trim().max(120).optional().nullable(),
});

export const catalogQuerySchema = z.object({
  kategori: z.string().trim().max(120).optional(),
  status: sheepStatusSchema.optional(),
  q: z.string().trim().max(100).optional(),
});

export const createSheepSchema = z.object({
  categoryId: z.coerce.number().int().positive("Kategori wajib dipilih."),
  code: z.string().trim().min(2, "Kode wajib diisi.").max(32),
  title: z.string().trim().min(3, "Judul minimal 3 karakter.").max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  status: sheepStatusSchema.default("available"),
  breed: z.string().trim().min(2).max(100),
  gender: z.enum(["Jantan", "Betina", "Campuran"]),
  ageText: z.string().trim().min(2).max(64),
  weightKg: z.coerce
    .number()
    .positive("Bobot harus lebih dari 0 kg.")
    .max(300, "Bobot tidak wajar."),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter.").max(2000),
  videoUrl: z
    .union([safeHttpUrlSchema, z.literal(""), z.null()])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  metaDescription: z
    .string()
    .trim()
    .min(10, "Meta description minimal 10 karakter.")
    .max(160, "Meta description maksimal 160 karakter."),
  isFeatured: z.boolean().optional().default(false),
  isSampleData: z.boolean().optional().default(false),
  images: z
    .array(
      z.object({
        imageUrl: safeHttpUrlSchema,
        altText: z.string().trim().min(3, "Alt text foto wajib diisi.").max(180),
        sortOrder: z.number().int().min(0).default(0),
      })
    )
    .optional()
    .default([]),
});

export const updateSheepSchema = createSheepSchema.partial().extend({
  status: sheepStatusSchema.optional(),
  primaryImage: z
    .object({
      imageUrl: safeHttpUrlSchema,
      altText: z.string().trim().min(3, "Alt text foto wajib diisi.").max(180),
    })
    .optional(),
});

export const safeAssetUrlSchema = z
  .string()
  .trim()
  .refine((val) => {
    if (val.startsWith("/images/")) return !val.includes("..");
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL gambar/logo harus berupa https://, http://, atau path lokal /images/...");

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(120),
  ownerName: z.string().trim().min(2).max(120),
  logoUrl: safeAssetUrlSchema,
  bannerUrl: safeAssetUrlSchema,
  heroBadge: z.string().trim().min(2).max(120),
  heroTitle: z.string().trim().min(5).max(180),
  heroSubtitle: z.string().trim().min(10).max(500),
  heroCtaText: z.string().trim().min(2).max(60),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{9,20}$/, "Nomor WA hanya boleh angka (contoh: 6281237843737)."),
  whatsappDisplay: z.string().trim().min(8).max(32),
  contactEmail: z.string().trim().email("Format email tidak valid.").max(160),
  address: z.string().trim().min(10).max(400),
  mapsUrl: safeHttpUrlSchema,
  mapsEmbedUrl: safeHttpUrlSchema,
  footerTagline: z.string().trim().min(10).max(350),
  seoKeywords: z.string().trim().min(5).max(600),
  gscVerification: z
    .union([z.string().trim().max(160), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  instagramUrl: z
    .union([safeHttpUrlSchema, z.literal(""), z.null()])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  tiktokUrl: z
    .union([safeHttpUrlSchema, z.literal(""), z.null()])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  facebookUrl: z
    .union([safeHttpUrlSchema, z.literal(""), z.null()])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Masukkan email admin yang valid.").max(160),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(32, "Token reset tidak valid.").max(128),
  password: z
    .string()
    .min(6, "Kata sandi baru minimal 6 karakter.")
    .max(128),
});

export const chatRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Pesan tidak boleh kosong.")
    .max(500, "Pesan maksimal 500 karakter."),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1000),
      })
    )
    .max(10)
    .optional()
    .default([]),
});
