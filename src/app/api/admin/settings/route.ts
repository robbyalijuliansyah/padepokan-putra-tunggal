import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { getSiteSettings } from "@/db/queries";
import { siteSettings } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { siteSettingsSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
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
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validasi gagal.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const values = {
      id: 1,
      brandName: parsed.data.brandName,
      ownerName: parsed.data.ownerName,
      logoUrl: parsed.data.logoUrl,
      bannerUrl: parsed.data.bannerUrl,
      heroBadge: parsed.data.heroBadge,
      heroTitle: parsed.data.heroTitle,
      heroSubtitle: parsed.data.heroSubtitle,
      heroCtaText: parsed.data.heroCtaText,
      whatsappNumber: parsed.data.whatsappNumber,
      whatsappDisplay: parsed.data.whatsappDisplay,
      contactEmail: parsed.data.contactEmail,
      address: parsed.data.address,
      mapsUrl: parsed.data.mapsUrl,
      mapsEmbedUrl: parsed.data.mapsEmbedUrl,
      footerTagline: parsed.data.footerTagline,
      seoKeywords: parsed.data.seoKeywords,
      gscVerification: parsed.data.gscVerification ?? null,
      instagramUrl: parsed.data.instagramUrl ?? null,
      tiktokUrl: parsed.data.tiktokUrl ?? null,
      facebookUrl: parsed.data.facebookUrl ?? null,
      targetMonthlyViews: parsed.data.targetMonthlyViews ?? 200,
      targetMonthlyCta: parsed.data.targetMonthlyCta ?? 30,
      updatedAt: new Date(),
    };

    const [saved] = await db
      .insert(siteSettings)
      .values(values)
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: values,
      })
      .returning();

    return NextResponse.json({ ok: true, settings: saved });
  } catch (error) {
    console.error("PATCH /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan tampilan website." },
      { status: 500 }
    );
  }
}
