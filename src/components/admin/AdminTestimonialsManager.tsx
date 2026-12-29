"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import type { Testimonial } from "@/db/schema";
import { showErrorAlert, showSuccessAlert, showToast } from "@/lib/alerts";
import { compressImageForUpload } from "@/lib/image-compress";

interface AdminTestimonialsManagerProps {
  initialItems: Testimonial[];
}

const inputCls =
  "w-full rounded-xl border border-borderline bg-sand/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/40 focus:border-forest";

export function AdminTestimonialsManager({
  initialItems,
}: AdminTestimonialsManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [buyerName, setBuyerName] = useState("");
  const [city, setCity] = useState("");
  const [quote, setQuote] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageForUpload(file, 1080, 0.82);
      const fd = new FormData();
      fd.append("file", compressed);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (!res.ok || !data.imageUrl) {
        await showErrorAlert("Upload Gagal", data.error ?? "Gagal unggah foto.");
        return;
      }
      setImageUrl(data.imageUrl);
      await showToast("Foto bukti pengiriman berhasil diunggah!");
    } catch {
      await showErrorAlert("Koneksi Gagal", "Tidak dapat mengunggah foto.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: buyerName.trim(),
          city: city.trim(),
          quote: quote.trim(),
          imageUrl: imageUrl || null,
          isPublished: true,
        }),
      });
      const data = (await res.json()) as { item?: Testimonial; error?: string };
      if (!res.ok || !data.item) {
        await showErrorAlert(
          "Gagal Menyimpan",
          data.error ?? "Periksa kembali isian."
        );
        return;
      }
      setItems((prev) => [data.item!, ...prev]);
      setBuyerName("");
      setCity("");
      setQuote("");
      setImageUrl("");
      await showSuccessAlert(
        "Testimoni Ditambahkan",
        "Bukti pengiriman & ulasan langsung tampil di Beranda dan Tentang."
      );
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Gagal menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(item: Testimonial) {
    try {
      const res = await fetch(`/api/admin/testimonials/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      if (!res.ok) return;
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, isPublished: !it.isPublished } : it
        )
      );
      await showToast(
        !item.isPublished ? "Testimoni ditampilkan." : "Testimoni disembunyikan."
      );
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Gagal mengubah status.");
    }
  }

  async function handleDelete(item: Testimonial) {
    try {
      const res = await fetch(`/api/admin/testimonials/${item.id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      await showToast("Testimoni dihapus.");
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Gagal menghapus testimoni.");
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Form Tambah Cepat */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card space-y-4"
      >
        <h2 className="text-base font-bold text-forest-ink">
          Tambah Testimoni / Bukti Pengiriman Baru
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Nama Pembeli
            </label>
            <input
              required
              type="text"
              placeholder="Contoh: Bapak Ahmad"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Kota / Daerah Tujuan
            </label>
            <input
              required
              type="text"
              placeholder="Contoh: Bandung / Serang / Subang"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Ulasan / Keterangan Pengiriman
          </label>
          <textarea
            required
            rows={2}
            minLength={8}
            placeholder="Contoh: Pengiriman lancar ke luar kota, domba sehat sesuai foto..."
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-full border border-borderline bg-sand/50 px-4 py-2 text-xs font-semibold text-forest-ink hover:bg-sage-soft cursor-pointer">
            <Camera className="w-4 h-4" />
            {uploading ? "Mengunggah..." : "Upload Foto Bukti Kirim (opsional)"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={handlePhotoUpload}
              className="sr-only"
            />
          </label>

          {imageUrl && (
            <div className="relative w-16 h-12 rounded-lg overflow-hidden border border-borderline">
              <Image
                src={imageUrl}
                alt="Preview bukti pengiriman"
                fill
                unoptimized
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/65 text-white inline-flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={saving || uploading}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-forest px-6 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            {saving ? "Menyimpan..." : "Simpan Testimoni"}
          </button>
        </div>
      </form>

      {/* Daftar Testimoni */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-borderline bg-surface p-4 flex flex-col justify-between gap-3 shadow-card"
          >
            <div className="flex gap-3">
              {item.imageUrl && (
                <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-borderline bg-sand shrink-0">
                  <Image
                    src={item.imageUrl}
                    alt={item.buyerName}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink">{item.buyerName}</p>
                <p className="text-xs text-muted">{item.city}</p>
                <p className="text-xs text-ink/90 mt-1.5 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-borderline">
              <span className="text-[11px] font-semibold text-muted">
                {item.isPublished ? "Tampil di Situs" : "Disembunyikan"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-borderline px-3 py-1 text-xs font-semibold text-ink hover:bg-sage-soft"
                >
                  {item.isPublished ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Sembunyikan
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Tampilkan
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-red-500/30 px-3 py-1 text-xs font-semibold text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
