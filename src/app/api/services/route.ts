import { NextResponse } from "next/server";
import { getActiveServices } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getActiveServices();
    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET /api/services error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar layanan jasa." },
      { status: 500 }
    );
  }
}
