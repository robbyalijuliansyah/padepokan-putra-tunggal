import { NextResponse } from "next/server";
import { getPublicSheepList } from "@/db/queries";
import { catalogQuerySchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = catalogQuerySchema.safeParse({
    kategori: searchParams.get("kategori") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    q: searchParams.get("q") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parameter pencarian tidak valid." },
      { status: 400 }
    );
  }

  const data = await getPublicSheepList({
    categorySlug: parsed.data.kategori,
    status: parsed.data.status,
    query: parsed.data.q,
  });

  return NextResponse.json({ items: data });
}
