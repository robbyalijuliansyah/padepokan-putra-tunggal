import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { getAllTestimonials } from "@/db/queries";
import { testimonials } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { testimonialSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const items = await getAllTestimonials();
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

  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validasi testimoni gagal.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(testimonials)
      .values({
        buyerName: parsed.data.buyerName,
        city: parsed.data.city,
        quote: parsed.data.quote,
        imageUrl: parsed.data.imageUrl ?? null,
        isPublished: parsed.data.isPublished,
      })
      .returning();

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/testimonials error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan testimoni." },
      { status: 500 }
    );
  }
}
