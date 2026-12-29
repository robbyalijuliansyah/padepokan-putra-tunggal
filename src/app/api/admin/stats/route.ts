import { NextResponse } from "next/server";
import { getAdminDashboardStats } from "@/db/queries";
import { requireAdminSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const periode = searchParams.get("periode");
    const days = periode === "7" ? 7 : periode === "30" ? 30 : undefined;
    const stats = await getAdminDashboardStats(days);
    return NextResponse.json(stats);
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil statistik dashboard." },
      { status: 500 }
    );
  }
}
