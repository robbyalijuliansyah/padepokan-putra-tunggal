import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { sheepImages, sheepListings } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { updateSheepSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * Hanya menyediakan PATCH (tanpa DELETE permanen).
 * Sesuai AGENTS.md: domba yang laku wajib diubah ke status = 'sold'
 * agar URL lama tidak menjadi error 404.
 */
export async function PATCH(request: Request, context: RouteContext) {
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

  const { id } = await context.params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return NextResponse.json({ error: "ID domba tidak valid." }, { status: 400 });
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

  const parsed = updateSheepSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validasi gagal.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const updates: Partial<typeof sheepListings.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (parsed.data.categoryId !== undefined) updates.categoryId = parsed.data.categoryId;
  if (parsed.data.code !== undefined) updates.code = parsed.data.code;
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.slug !== undefined) updates.slug = parsed.data.slug;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.breed !== undefined) updates.breed = parsed.data.breed;
  if (parsed.data.gender !== undefined) updates.gender = parsed.data.gender;
  if (parsed.data.ageText !== undefined) updates.ageText = parsed.data.ageText;
  if (parsed.data.weightKg !== undefined) updates.weightKg = parsed.data.weightKg.toFixed(1);
  if (parsed.data.description !== undefined) updates.description = parsed.data.description;
  if (parsed.data.videoUrl !== undefined) updates.videoUrl = parsed.data.videoUrl;
  if (parsed.data.metaDescription !== undefined) updates.metaDescription = parsed.data.metaDescription;
  if (parsed.data.isFeatured !== undefined) updates.isFeatured = parsed.data.isFeatured;
  if (parsed.data.isSampleData !== undefined) updates.isSampleData = parsed.data.isSampleData;

  try {
    const db = getDb();
    const [updated] = await db
      .update(sheepListings)
      .set(updates)
      .where(eq(sheepListings.id, listingId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Data domba tidak ditemukan." }, { status: 404 });
    }

    if (parsed.data.images && parsed.data.images.length > 0) {
      await db
        .delete(sheepImages)
        .where(eq(sheepImages.listingId, listingId));

      await db.insert(sheepImages).values(
        parsed.data.images.map((img, idx) => ({
          listingId,
          imageUrl: img.imageUrl,
          altText: img.altText,
          sortOrder: img.sortOrder ?? idx,
        }))
      );
    } else if (parsed.data.primaryImage) {
      const existing = await db
        .select({ id: sheepImages.id })
        .from(sheepImages)
        .where(eq(sheepImages.listingId, listingId))
        .orderBy(asc(sheepImages.sortOrder), asc(sheepImages.id))
        .limit(1);

      if (existing[0]) {
        await db
          .update(sheepImages)
          .set({
            imageUrl: parsed.data.primaryImage.imageUrl,
            altText: parsed.data.primaryImage.altText,
          })
          .where(eq(sheepImages.id, existing[0].id));
      } else {
        await db.insert(sheepImages).values({
          listingId,
          imageUrl: parsed.data.primaryImage.imageUrl,
          altText: parsed.data.primaryImage.altText,
          sortOrder: 0,
        });
      }
    }

    return NextResponse.json({ ok: true, item: updated });
  } catch (error) {
    console.error("PATCH /api/admin/sheep/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui data domba." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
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

  const { id } = await context.params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return NextResponse.json({ error: "ID domba tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(sheepListings)
      .where(eq(sheepListings.id, listingId))
      .returning({ id: sheepListings.id, code: sheepListings.code });

    if (!deleted) {
      return NextResponse.json(
        { error: "Data domba tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, deleted });
  } catch (error) {
    console.error("DELETE /api/admin/sheep/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus data domba." },
      { status: 500 }
    );
  }
}
