import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { getPublicSheepList } from "@/db/queries";
import { sheepImages, sheepListings } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { createSheepSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const items = await getPublicSheepList({ limit: 200 });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const parsed = createSheepSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validasi gagal.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(sheepListings)
      .values({
        categoryId: parsed.data.categoryId,
        code: parsed.data.code,
        title: parsed.data.title,
        slug: parsed.data.slug,
        status: parsed.data.status,
        breed: parsed.data.breed,
        gender: parsed.data.gender,
        ageText: parsed.data.ageText,
        weightKg: parsed.data.weightKg.toFixed(1),
        description: parsed.data.description,
        videoUrl: parsed.data.videoUrl ?? null,
        metaDescription: parsed.data.metaDescription,
        isFeatured: parsed.data.isFeatured,
        isSampleData: parsed.data.isSampleData,
        updatedAt: new Date(),
      })
      .returning();

    if (parsed.data.images.length > 0) {
      await db.insert(sheepImages).values(
        parsed.data.images.map((img, index) => ({
          listingId: created.id,
          imageUrl: img.imageUrl,
          altText: img.altText,
          sortOrder: img.sortOrder ?? index,
        }))
      );
    }

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/sheep error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan data domba (pastikan slug belum digunakan)." },
      { status: 500 }
    );
  }
}
