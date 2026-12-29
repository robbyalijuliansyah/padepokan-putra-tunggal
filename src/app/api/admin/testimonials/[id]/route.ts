import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { testimonials } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { testimonialSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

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
  const itemId = Number(id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return NextResponse.json({ error: "ID testimoni tidak valid." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = testimonialSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validasi gagal." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [updated] = await db
      .update(testimonials)
      .set(parsed.data)
      .where(eq(testimonials.id, itemId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Testimoni tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, item: updated });
  } catch (error) {
    console.error("PATCH /api/admin/testimonials/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui testimoni." },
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
  const itemId = Number(id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return NextResponse.json({ error: "ID testimoni tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(testimonials)
      .where(eq(testimonials.id, itemId))
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { error: "Testimoni tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, deleted });
  } catch (error) {
    console.error("DELETE /api/admin/testimonials/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus testimoni." },
      { status: 500 }
    );
  }
}
