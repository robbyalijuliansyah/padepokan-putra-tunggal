import { NextResponse } from "next/server";
import { getAdminDashboardStats } from "@/db/queries";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  try {
    const stats = await getAdminDashboardStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil statistik dashboard." },
      { status: 500 }
    );
  }
}
