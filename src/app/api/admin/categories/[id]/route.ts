import { count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { categories, sheepListings } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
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
  const categoryId = Number(id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json({ error: "ID kategori tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [{ total }] = await db
      .select({ total: count() })
      .from(sheepListings)
      .where(eq(sheepListings.categoryId, categoryId));

    if (total > 0) {
      return NextResponse.json(
        {
          error: `Kategori masih dipakai oleh ${total} data domba. Pindahkan dulu dombanya ke kategori lain.`,
        },
        { status: 409 }
      );
    }

    const [deleted] = await db
      .delete(categories)
      .where(eq(categories.id, categoryId))
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { error: "Kategori tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, deleted });
  } catch (error) {
    console.error("DELETE /api/admin/categories/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus kategori." },
      { status: 500 }
    );
  }
}
