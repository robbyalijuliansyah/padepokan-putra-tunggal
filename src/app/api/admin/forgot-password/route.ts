import { createHash, randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { SITE_CONFIG } from "@/lib/env";
import { isSmtpConfigured, sendPasswordResetEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/validation";

const GENERIC_MSG =
  "Jika email terdaftar sebagai admin, tautan reset kata sandi telah disiapkan.";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`forgot:${ip}`, 8, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan reset. Coba lagi beberapa menit lagi." },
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

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Masukkan alamat email yang valid." },
      { status: 400 }
    );
  }

  const smtpReady = isSmtpConfigured();
  const isDev = process.env.NODE_ENV !== "production";

  if (!smtpReady && !isDev) {
    return NextResponse.json(
      {
        error:
          "Pengiriman email reset (SMTP) belum dikonfigurasi di server. Hubungi pengelola sistem untuk mengatur SMTP_HOST, SMTP_USER, dan SMTP_PASS.",
      },
      { status: 503 }
    );
  }

  try {
    const db = getDb();
    const [user] = await db
      .select({ id: users.id, email: users.email, name: users.name })
      .from(users)
      .where(eq(users.email, parsed.data.email.toLowerCase()))
      .limit(1);

    let devResetUrl: string | undefined;

    if (user) {
      const rawToken = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(rawToken).digest("hex");
      const expiresAt = new Date(Date.now() + 30 * 60_000);

      await db.insert(passwordResetTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt,
      });

      const origin = request.headers.get("origin") || SITE_CONFIG.siteUrl;
      const resetUrl = `${origin.replace(/\/$/, "")}/admin/reset-password?token=${rawToken}`;

      if (smtpReady) {
        await sendPasswordResetEmail({
          to: user.email,
          name: user.name,
          resetUrl,
        });
      } else if (isDev) {
        devResetUrl = resetUrl;
      }
    }

    if (smtpReady) {
      return NextResponse.json({
        ok: true,
        mode: "smtp",
        message:
          "Jika email terdaftar sebagai admin, tautan reset kata sandi telah dikirim ke kotak masuk email Anda.",
      });
    }

    return NextResponse.json({
      ok: true,
      mode: "local",
      message: devResetUrl
        ? "Mode Lokal aktif (SMTP belum diisi di .env.local). Tautan reset sekali pakai sudah dibuat di database — klik tombol di bawah untuk langsung mengganti kata sandi."
        : GENERIC_MSG,
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (error) {
    console.error("POST /api/admin/forgot-password error:", error);
    return NextResponse.json(
      {
        error:
          "Gagal memproses permintaan reset kata sandi. Periksa konfigurasi SMTP atau database.",
      },
      { status: 500 }
    );
  }
}
