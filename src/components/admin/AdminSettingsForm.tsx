"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Save, Upload } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/site-defaults";
import { showErrorAlert, showSuccessAlert } from "@/lib/alerts";
import { compressImageForUpload } from "@/lib/image-compress";

interface AdminSettingsFormProps {
  initialSettings: PublicSiteSettings;
}

const inputCls =
  "w-full rounded-xl border border-borderline bg-sand/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/40 focus:border-forest";

export function AdminSettingsForm({ initialSettings }: AdminSettingsFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<PublicSiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<
    "logoUrl" | "bannerUrl" | null
  >(null);

  async function handleUpload(
    field: "logoUrl" | "bannerUrl",
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(field);
    try {
      const compressed = await compressImageForUpload(file, 1400, 0.85);
      const fd = new FormData();
      fd.append("file", compressed);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (!res.ok || !data.imageUrl) {
        await showErrorAlert(
          "Upload Gagal",
          data.error ?? "Gagal mengunggah gambar."
        );
        return;
      }
      setForm((prev) => ({ ...prev, [field]: data.imageUrl ?? prev[field] }));
      await showSuccessAlert("Gambar Terunggah", "Klik Simpan Perubahan untuk menerapkan ke situs.");
    } catch {
      await showErrorAlert("Koneksi Gagal", "Tidak dapat mengunggah gambar.");
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        await showErrorAlert(
          "Gagal Menyimpan",
          data.error ?? "Periksa kembali isian Anda."
        );
        return;
      }
      await showSuccessAlert(
        "Tampilan Diperbarui",
        "Perubahan logo, judul, kontak, dan SEO langsung aktif di situs publik."
      );
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* Identitas & Logo */}
      <section className="rounded-2xl border border-borderline bg-surface p-6 shadow-card space-y-4">
        <h2 className="text-base font-bold text-forest-ink">
          Identitas Merek &amp; Logo
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Nama Brand / Website
            </label>
            <input
              required
              type="text"
              value={form.brandName}
              onChange={(e) =>
                setForm((p) => ({ ...p, brandName: e.target.value }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Nama Pengelola
            </label>
            <input
              required
              type="text"
              value={form.ownerName}
              onChange={(e) =>
                setForm((p) => ({ ...p, ownerName: e.target.value }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2 rounded-xl border border-borderline bg-sand/25 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">Logo Situs</span>
              <label className="inline-flex items-center gap-1 rounded-full border border-borderline bg-surface px-3 py-1 text-xs font-semibold text-forest-ink hover:bg-sage-soft cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingField === "logoUrl" ? "Upload..." : "Upload"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleUpload("logoUrl", e)}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              required
              type="text"
              value={form.logoUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, logoUrl: e.target.value }))
              }
              placeholder="/images/logo.png atau https://..."
              className={inputCls}
            />
            <div className="relative w-16 h-16 rounded-full overflow-hidden border border-borderline bg-surface">
              <Image
                src={form.logoUrl || "/images/logo.png"}
                alt="Preview logo"
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-borderline bg-sand/25 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">
                Banner Utama (Hero)
              </span>
              <label className="inline-flex items-center gap-1 rounded-full border border-borderline bg-surface px-3 py-1 text-xs font-semibold text-forest-ink hover:bg-sage-soft cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingField === "bannerUrl" ? "Upload..." : "Upload"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleUpload("bannerUrl", e)}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              required
              type="text"
              value={form.bannerUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, bannerUrl: e.target.value }))
              }
              placeholder="/images/banner.png atau https://..."
              className={inputCls}
            />
            <div className="relative w-32 h-16 rounded-lg overflow-hidden border border-borderline bg-sand">
              <Image
                src={form.bannerUrl || "/images/banner.png"}
                alt="Preview banner"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Hero & Teks Beranda */}
      <section className="rounded-2xl border border-borderline bg-surface p-6 shadow-card space-y-4">
        <h2 className="text-base font-bold text-forest-ink">
          Konten Hero Beranda
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Badge Lokasi / Label Kecil
            </label>
            <input
              required
              type="text"
              value={form.heroBadge}
              onChange={(e) =>
                setForm((p) => ({ ...p, heroBadge: e.target.value }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Teks Tombol Utama (CTA)
            </label>
            <input
              required
              type="text"
              value={form.heroCtaText}
              onChange={(e) =>
                setForm((p) => ({ ...p, heroCtaText: e.target.value }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Judul Utama (H1 Hero)
          </label>
          <input
            required
            type="text"
            value={form.heroTitle}
            onChange={(e) =>
              setForm((p) => ({ ...p, heroTitle: e.target.value }))
            }
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Subjudul Hero &amp; Meta Description Beranda
          </label>
          <textarea
            required
            rows={3}
            value={form.heroSubtitle}
            onChange={(e) =>
              setForm((p) => ({ ...p, heroSubtitle: e.target.value }))
            }
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Deskripsi Singkat Footer
          </label>
          <textarea
            required
            rows={2}
            value={form.footerTagline}
            onChange={(e) =>
              setForm((p) => ({ ...p, footerTagline: e.target.value }))
            }
            className={inputCls}
          />
        </div>
      </section>

      {/* Kontak, Maps & Sosial Media */}
      <section className="rounded-2xl border border-borderline bg-surface p-6 shadow-card space-y-4">
        <h2 className="text-base font-bold text-forest-ink">
          Kontak, Google Maps &amp; Media Sosial
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Nomor WA (format 62...)
            </label>
            <input
              required
              type="text"
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  whatsappNumber: e.target.value.replace(/\D/g, ""),
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Nomor WA Tampilan
            </label>
            <input
              required
              type="text"
              value={form.whatsappDisplay}
              onChange={(e) =>
                setForm((p) => ({ ...p, whatsappDisplay: e.target.value }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Email Kontak
            </label>
            <input
              required
              type="email"
              value={form.contactEmail}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactEmail: e.target.value }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Alamat Kandang
          </label>
          <textarea
            required
            rows={2}
            value={form.address}
            onChange={(e) =>
              setForm((p) => ({ ...p, address: e.target.value }))
            }
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Tautan Tombol Google Maps
            </label>
            <input
              required
              type="url"
              value={form.mapsUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, mapsUrl: e.target.value }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              URL Embed Google Maps (iframe src)
            </label>
            <input
              required
              type="url"
              value={form.mapsEmbedUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, mapsEmbedUrl: e.target.value }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Instagram URL (opsional)
            </label>
            <input
              type="url"
              value={form.instagramUrl ?? ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  instagramUrl: e.target.value || null,
                }))
              }
              placeholder="https://instagram.com/..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              TikTok URL (opsional)
            </label>
            <input
              type="url"
              value={form.tiktokUrl ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, tiktokUrl: e.target.value || null }))
              }
              placeholder="https://tiktok.com/@..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Facebook URL (opsional)
            </label>
            <input
              type="url"
              value={form.facebookUrl ?? ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  facebookUrl: e.target.value || null,
                }))
              }
              placeholder="https://facebook.com/..."
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* SEO & Search Console */}
      <section className="rounded-2xl border border-borderline bg-surface p-6 shadow-card space-y-4">
        <h2 className="text-base font-bold text-forest-ink">
          SEO &amp; Google Search Console
        </h2>
        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Keywords Utama &amp; Pendukung (pisahkan dengan koma)
          </label>
          <textarea
            required
            rows={2}
            value={form.seoKeywords}
            onChange={(e) =>
              setForm((p) => ({ ...p, seoKeywords: e.target.value }))
            }
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Kode Verifikasi Google Search Console (opsional)
          </label>
          <input
            type="text"
            value={form.gscVerification ?? ""}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                gscVerification: e.target.value || null,
              }))
            }
            placeholder="Tempel nilai content dari meta google-site-verification"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-borderline">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Target KPI Kunjungan Detail (SMART KPI)
            </label>
            <input
              type="number"
              min={10}
              max={1000000}
              value={form.targetMonthlyViews}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  targetMonthlyViews: Number(e.target.value) || 200,
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Target KPI Klik WhatsApp (SMART KPI)
            </label>
            <input
              type="number"
              min={1}
              max={100000}
              value={form.targetMonthlyCta}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  targetMonthlyCta: Number(e.target.value) || 30,
                }))
              }
              className={inputCls}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? "Menyimpan..." : "Simpan Perubahan Tampilan"}
        </button>
      </div>
    </form>
  );
}
