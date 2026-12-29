import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { users } from "@/db/schema";
import { requireAdminSession, setAdminSessionCookie } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { updateAccountSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  let session;
  try {
    session = await requireAdminSession();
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

  const parsed = updateAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validasi profil gagal.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Akun admin tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!verifyPassword(parsed.data.currentPassword, existing.passwordHash)) {
      return NextResponse.json(
        { error: "Kata sandi saat ini salah." },
        { status: 400 }
      );
    }

    const nextEmail = parsed.data.email.toLowerCase();
    const updates: Partial<typeof users.$inferInsert> = {
      name: parsed.data.name,
      email: nextEmail,
    };
    if (parsed.data.newPassword) {
      updates.passwordHash = hashPassword(parsed.data.newPassword);
    }

    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, existing.id))
      .returning({ id: users.id, email: users.email, name: users.name });

    await setAdminSessionCookie(updated);

    return NextResponse.json({ ok: true, user: updated });
  } catch (error) {
    console.error("PATCH /api/admin/account error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui profil admin (pastikan email belum dipakai)." },
      { status: 500 }
    );
  }
}
