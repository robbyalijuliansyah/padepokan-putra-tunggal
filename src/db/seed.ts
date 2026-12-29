import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import {
  categories,
  services,
  sheepImages,
  sheepListings,
  users,
} from "./schema";
import { hashPassword } from "../lib/password";
import { DEFAULT_SERVICES } from "../lib/service-defaults";

config({ path: ".env.local" });
config({ path: ".env" });

async function seed() {
  const db = getDb();

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const adminName = process.env.ADMIN_NAME?.trim() || "Admin Padepokan";
  const isPasswordPlaceholder =
    !adminPassword ||
    adminPassword.length < 6 ||
    /ganti-dengan|change-me|password/i.test(adminPassword);

  if (!adminEmail || isPasswordPlaceholder) {
    console.warn(
      "1. Melewati pembuatan akun admin: ADMIN_PASSWORD di .env.local masih kosong/placeholder (min. 6 karakter unik)."
    );
  } else {
    console.log("1. Menyiapkan akun admin...");
    await db
      .insert(users)
      .values({
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        name: adminName,
      })
      .onConflictDoNothing({ target: users.email });
  }

  console.log("2. Menyiapkan kategori katalog...");
  const categorySeed = [
    {
      name: "Breeding / Pejantan",
      slug: "breeding",
      description:
        "Pejantan dan indukan pilihan sehat untuk kebutuhan ternak dan pengembangan kandang.",
    },
    {
      name: "Pembesaran",
      slug: "pembesaran",
      description:
        "Bakalan domba siap gemuk dengan pakan teratur dan kondisi fisik prima.",
    },
    {
      name: "Paket Aqiqah / Qurban",
      slug: "aqiqah-qurban",
      description:
        "Pilihan domba siap potong sesuai syariat untuk kebutuhan aqiqah dan qurban.",
    },
  ];

  for (const cat of categorySeed) {
    await db
      .insert(categories)
      .values(cat)
      .onConflictDoNothing({ target: categories.slug });
  }

  const allCategories = await db.select().from(categories);
  const catMap = new Map(allCategories.map((c) => [c.slug, c.id]));

  const breedingId = catMap.get("breeding");
  const pembesaranId = catMap.get("pembesaran");
  const aqiqahId = catMap.get("aqiqah-qurban");

  if (!breedingId || !pembesaranId || !aqiqahId) {
    throw new Error("Kategori gagal dimuat saat proses seed.");
  }

  console.log("3. Menyiapkan contoh stok domba (is_sample_data = true)...");
  const sampleListings = [
    {
      categoryId: breedingId,
      code: "PPT-01",
      title: "Pejantan Priangan Tanduk Melingkar #01",
      slug: "pejantan-priangan-tanduk-melingkar-01",
      status: "available" as const,
      breed: "Domba Priangan",
      gender: "Jantan",
      ageText: "±1,5 tahun",
      weightKg: "42.5",
      description:
        "Data contoh awal untuk demonstrasi katalog. Pejantan bertubuh proporsional, nafsu makan baik, cocok untuk kebutuhan breeding.",
      videoUrl: null,
      metaDescription:
        "Pejantan Domba Priangan #01 bobot 42,5 kg siap breeding di Padepokan Putra Tunggal, Cipunagara, Subang.",
      isFeatured: true,
      isSampleData: true,
      imageUrl: "/images/sheep/pejantan-priangan-01.jpg",
    },
    {
      categoryId: pembesaranId,
      code: "PPT-02",
      title: "Bakalan Jantan Siap Gemuk #02",
      slug: "bakalan-jantan-siap-gemuk-02",
      status: "available" as const,
      breed: "Domba Garut Cross",
      gender: "Jantan",
      ageText: "±8 bulan",
      weightKg: "26.0",
      description:
        "Data contoh awal untuk demonstrasi katalog. Bakalan lincah dengan postur kaki kokoh, cocok untuk program pembesaran 3–6 bulan.",
      videoUrl: null,
      metaDescription:
        "Bakalan jantan Domba Garut Cross #02 bobot 26 kg siap pembesaran di Padepokan Putra Tunggal, Subang.",
      isFeatured: true,
      isSampleData: true,
      imageUrl: "/images/sheep/bakalan-garut-cross-02.jpg",
    },
    {
      categoryId: aqiqahId,
      code: "PPT-03",
      title: "Domba Siap Aqiqah Grade A #03",
      slug: "domba-siap-aqiqah-grade-a-03",
      status: "booked" as const,
      breed: "Domba Lokal",
      gender: "Jantan",
      ageText: "±1 tahun",
      weightKg: "31.5",
      description:
        "Data contoh awal untuk demonstrasi katalog. Saat ini sudah masuk tanda jadi (DP). Hubungi WhatsApp untuk cek stok serupa yang masih tersedia.",
      videoUrl: null,
      metaDescription:
        "Domba siap aqiqah Grade A #03 bobot 31,5 kg — status dipesan DP di Padepokan Putra Tunggal, Subang.",
      isFeatured: true,
      isSampleData: true,
      imageUrl: "/images/sheep/domba-aqiqah-lokal-03.jpg",
    },
    {
      categoryId: breedingId,
      code: "PPT-04",
      title: "Indukan Sehat Produktif #04",
      slug: "indukan-sehat-produktif-04",
      status: "sold" as const,
      breed: "Domba Priangan",
      gender: "Betina",
      ageText: "±2 tahun",
      weightKg: "35.0",
      description:
        "Data contoh awal berstatus terjual untuk verifikasi portofolio dan anti-404 SEO. Silakan tanyakan stok indukan terbaru via WhatsApp.",
      videoUrl: null,
      metaDescription:
        "Arsip penjualan indukan Domba Priangan #04 Padepokan Putra Tunggal, Cipunagara, Subang.",
      isFeatured: false,
      isSampleData: true,
      imageUrl: "/images/sheep/indukan-priangan-04.jpg",
    },
  ];

  for (const { imageUrl, ...item } of sampleListings) {
    await db
      .insert(sheepListings)
      .values(item)
      .onConflictDoNothing({ target: sheepListings.slug });

    const [row] = await db
      .select({ id: sheepListings.id })
      .from(sheepListings)
      .where(eq(sheepListings.slug, item.slug))
      .limit(1);

    if (row) {
      const existingImages = await db
        .select({ id: sheepImages.id })
        .from(sheepImages)
        .where(eq(sheepImages.listingId, row.id))
        .limit(1);

      if (existingImages.length === 0) {
        await db.insert(sheepImages).values({
          listingId: row.id,
          imageUrl,
          altText: `${item.title} — Padepokan Putra Tunggal Subang`,
          sortOrder: 0,
        });
      }
    }
  }

  console.log("4. Menyiapkan 2 layanan jasa faktual (idempoten)...");
  for (const svc of DEFAULT_SERVICES) {
    await db
      .insert(services)
      .values({
        title: svc.title,
        slug: svc.slug,
        serviceType: svc.serviceType,
        shortDescription: svc.shortDescription,
        description: svc.description,
        processNote: svc.processNote,
        isActive: svc.isActive,
        sortOrder: svc.sortOrder,
      })
      .onConflictDoNothing({ target: services.slug });
  }

  console.log("Seed selesai dengan aman.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed gagal:", err);
    process.exit(1);
  });
