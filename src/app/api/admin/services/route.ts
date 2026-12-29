import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { getAllServices } from "@/db/queries";
import { services } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { createServiceSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  try {
    const items = await getAllServices();
    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET /api/admin/services error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar layanan jasa." },
      { status: 500 }
    );
  }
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

  const parsed = createServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data layanan jasa tidak valid.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(services)
      .values({
        title: parsed.data.title,
        slug: parsed.data.slug,
        serviceType: parsed.data.serviceType,
        shortDescription: parsed.data.shortDescription,
        description: parsed.data.description,
        processNote: parsed.data.processNote,
        isActive: parsed.data.isActive,
        sortOrder: parsed.data.sortOrder,
      })
      .returning();

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === "23505") {
      return NextResponse.json(
        { error: "Slug layanan sudah digunakan. Gunakan slug lain." },
        { status: 409 }
      );
    }
    console.error("POST /api/admin/services error:", error);
    return NextResponse.json(
      {
        error:
          "Gagal menambahkan layanan. Pastikan migrasi tabel services sudah dijalankan.",
      },
      { status: 500 }
    );
  }
}
