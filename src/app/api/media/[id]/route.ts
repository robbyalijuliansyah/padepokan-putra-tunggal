import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { uploadedMedia } from "@/db/schema";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return new NextResponse("Not found", { status: 404 });
  }

  const { id } = await context.params;
  const mediaId = Number(id);
  if (!Number.isInteger(mediaId) || mediaId <= 0) {
    return new NextResponse("Invalid ID", { status: 400 });
  }

  try {
    const db = getDb();
    const [row] = await db
      .select()
      .from(uploadedMedia)
      .where(eq(uploadedMedia.id, mediaId))
      .limit(1);

    if (!row) {
      return new NextResponse("Not found", { status: 404 });
    }

    const bytes = Buffer.from(row.dataBase64, "base64");
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": row.mimeType,
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("GET /api/media/[id] error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
