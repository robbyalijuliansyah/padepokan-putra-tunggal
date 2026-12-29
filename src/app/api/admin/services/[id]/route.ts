import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { services } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { updateServiceSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

export async function GET(_request: Request, context: RouteContext) {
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
  const serviceId = parseId(id);
  if (!serviceId) {
    return NextResponse.json({ error: "ID layanan tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [item] = await db
      .select()
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1);

    if (!item) {
      return NextResponse.json(
        { error: "Layanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ item });
  } catch (error) {
    console.error("GET /api/admin/services/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail layanan." },
      { status: 500 }
    );
  }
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
  const serviceId = parseId(id);
  if (!serviceId) {
    return NextResponse.json({ error: "ID layanan tidak valid." }, { status: 400 });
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

  const parsed = updateServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data pembaruan layanan tidak valid.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const updatePayload: Partial<typeof services.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (parsed.data.title !== undefined) updatePayload.title = parsed.data.title;
    if (parsed.data.slug !== undefined) updatePayload.slug = parsed.data.slug;
    if (parsed.data.serviceType !== undefined)
      updatePayload.serviceType = parsed.data.serviceType;
    if (parsed.data.shortDescription !== undefined)
      updatePayload.shortDescription = parsed.data.shortDescription;
    if (parsed.data.description !== undefined)
      updatePayload.description = parsed.data.description;
    if (parsed.data.processNote !== undefined)
      updatePayload.processNote = parsed.data.processNote;
    if (parsed.data.isActive !== undefined)
      updatePayload.isActive = parsed.data.isActive;
    if (parsed.data.sortOrder !== undefined)
      updatePayload.sortOrder = parsed.data.sortOrder;

    const [updated] = await db
      .update(services)
      .set(updatePayload)
      .where(eq(services.id, serviceId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Layanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, item: updated });
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === "23505") {
      return NextResponse.json(
        { error: "Slug layanan sudah digunakan." },
        { status: 409 }
      );
    }
    console.error("PATCH /api/admin/services/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui layanan jasa." },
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
  const serviceId = parseId(id);
  if (!serviceId) {
    return NextResponse.json({ error: "ID layanan tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(services)
      .where(eq(services.id, serviceId))
      .returning({ id: services.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Layanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/services/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus layanan jasa." },
      { status: 500 }
    );
  }
}
