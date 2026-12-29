import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { ctaLogs } from "@/db/schema";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { ctaLogPayloadSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`cta:${ip}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi sebentar." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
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

  const parsed = ctaLogPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data log tidak valid.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, recorded: false });
  }

  try {
    const db = getDb();
    await db.insert(ctaLogs).values({
      listingId: parsed.data.listingId,
      actionType: parsed.data.actionType,
      cityInput: parsed.data.cityInput,
      serviceInterest: parsed.data.serviceInterest,
    });

    return NextResponse.json({ ok: true, recorded: true }, { status: 201 });
  } catch (error) {
    // Fallback aman bila kolom service_interest atau enum wa_service belum dimigrasi di DB
    if (parsed.data.actionType !== "wa_service") {
      try {
        const db = getDb();
        await db.insert(ctaLogs).values({
          listingId: parsed.data.listingId,
          actionType: parsed.data.actionType,
          cityInput: parsed.data.cityInput,
        });
        return NextResponse.json({ ok: true, recorded: true }, { status: 201 });
      } catch {
        // Lanjut lapor error di bawah
      }
    }
    console.error("POST /api/cta-logs error:", error);
    return NextResponse.json(
      { error: "Gagal mencatat log klik WhatsApp." },
      { status: 500 }
    );
  }
}
