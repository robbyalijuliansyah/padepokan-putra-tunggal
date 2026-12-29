import { NextResponse } from "next/server";
import { generateGroundedChatReply } from "@/lib/ai-chat";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { chatRequestSchema } from "@/lib/validation";

export const maxDuration = 30;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`chat:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error:
          "Terlalu banyak pesan dalam satu menit. Silakan tunggu sebentar atau lanjut via WhatsApp.",
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan chat tidak valid." },
      { status: 400 }
    );
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Pesan tidak valid (maksimal 500 karakter)." },
      { status: 400 }
    );
  }

  try {
    const result = await generateGroundedChatReply(
      parsed.data.message,
      parsed.data.history
    );
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("POST /api/chat error:", error);
    return NextResponse.json(
      {
        error:
          "Maaf, asisten sedang sibuk. Silakan klik tombol Lanjut Chat Admin di WhatsApp.",
      },
      { status: 500 }
    );
  }
}
