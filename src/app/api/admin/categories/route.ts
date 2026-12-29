import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { getCategoriesWithCounts } from "@/db/queries";
import { categories } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { categorySchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const items = await getCategoriesWithCounts();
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
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validasi kategori gagal.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(categories)
      .values(parsed.data)
      .returning();

    return NextResponse.json(
      { ok: true, item: { ...created, listingCount: 0 } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/categories error:", error);
    return NextResponse.json(
      { error: "Gagal menambah kategori (pastikan slug belum dipakai)." },
      { status: 500 }
    );
  }
}
