import { createHash } from "crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { hashPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { resetPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`reset:${ip}`, 10, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Silakan tunggu beberapa menit." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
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
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Token atau kata sandi baru tidak valid (min. 6 karakter)." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const tokenHash = createHash("sha256")
      .update(parsed.data.token)
      .digest("hex");

    const [tokenRow] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!tokenRow) {
      return NextResponse.json(
        { error: "Tautan reset sudah tidak berlaku atau sudah digunakan." },
        { status: 400 }
      );
    }

    const now = new Date();
    await db
      .update(users)
      .set({ passwordHash: hashPassword(parsed.data.password) })
      .where(eq(users.id, tokenRow.userId));

    await db
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(passwordResetTokens.id, tokenRow.id));

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui. Silakan login kembali.",
    });
  } catch (error) {
    console.error("POST /api/admin/reset-password error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui kata sandi." },
      { status: 500 }
    );
  }
}
