import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { loginLogs, users } from "@/db/schema";
import { setAdminSessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`login:${ip}`, 10, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Silakan tunggu beberapa menit." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi pada server." },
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Email atau password tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.data.email.toLowerCase()))
      .limit(1);

    const userAgent = (request.headers.get("user-agent") ?? "").slice(0, 240);

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      await db
        .insert(loginLogs)
        .values({
          email: parsed.data.email.toLowerCase(),
          success: false,
          ipAddress: ip.slice(0, 80),
          userAgent,
        })
        .catch(() => {});

      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    await db
      .insert(loginLogs)
      .values({
        email: user.email,
        success: true,
        ipAddress: ip.slice(0, 80),
        userAgent,
      })
      .catch(() => {});

    await setAdminSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    return NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    console.error("POST /api/admin/login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses login." },
      { status: 500 }
    );
  }
}
