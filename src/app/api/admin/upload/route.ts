import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { uploadedMedia } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_CLOUDINARY_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DB_FALLBACK_BYTES = 900 * 1024; // 900 KB (sudah dikompres di browser)

function detectImageMime(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

/**
 * Upload foto domba/testimoni/logo yang ramah untuk pemilik UMKM:
 * - Jika Cloudinary aktif di env vars -> upload langsung ke Cloudinary CDN.
 * - Jika Cloudinary belum diatur -> otomatis simpan gambar terkompresi aman
 *   di tabel uploaded_media (disajikan lewat /api/media/[id]) sehingga upload
 *   dari galeri HP langsung berfungsi 100% tanpa perlu setup pihak ketiga.
 */
export async function POST(request: Request) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Form upload tidak valid." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File gambar tidak ditemukan." },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Format gambar harus JPG, PNG, atau WebP." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_CLOUDINARY_BYTES) {
    return NextResponse.json(
      { error: "Ukuran gambar maksimal 5 MB." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedMime = detectImageMime(buffer);
  if (!detectedMime) {
    return NextResponse.json(
      { error: "Isi file bukan gambar JPG, PNG, atau WebP yang valid." },
      { status: 400 }
    );
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  // Jalur 1: Cloudinary CDN (jika sudah dikonfigurasi)
  if (cloudName && apiKey && apiSecret) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = "padepokan-putra-tunggal/domba";
      const signatureBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = createHash("sha1").update(signatureBase).digest("hex");

      const uploadBody = new FormData();
      uploadBody.append("file", file);
      uploadBody.append("api_key", apiKey);
      uploadBody.append("timestamp", String(timestamp));
      uploadBody.append("folder", folder);
      uploadBody.append("signature", signature);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        {
          method: "POST",
          body: uploadBody,
        }
      );

      const result = (await response.json()) as {
        secure_url?: string;
        error?: { message?: string };
      };

      if (response.ok && result.secure_url) {
        return NextResponse.json({
          ok: true,
          storage: "cloudinary",
          imageUrl: result.secure_url,
        });
      }
    } catch (error) {
      console.error("Cloudinary upload failed, falling back:", error);
    }
  }

  // Jalur 2: Penyimpanan langsung terkompresi (mudah dipakai pemilik tanpa setup)
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    );
  }

  if (buffer.length > MAX_DB_FALLBACK_BYTES) {
    return NextResponse.json(
      {
        error:
          "Ukuran gambar setelah kompresi masih di atas 900 KB. Pilih foto yang lebih ringan atau aktifkan Cloudinary.",
      },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [saved] = await db
      .insert(uploadedMedia)
      .values({
        mimeType: detectedMime,
        dataBase64: buffer.toString("base64"),
        sizeBytes: buffer.length,
      })
      .returning({ id: uploadedMedia.id });

    return NextResponse.json({
      ok: true,
      storage: "direct",
      imageUrl: `/api/media/${saved.id}`,
    });
  } catch (error) {
    console.error("POST /api/admin/upload fallback error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan foto ke server." },
      { status: 500 }
    );
  }
}
