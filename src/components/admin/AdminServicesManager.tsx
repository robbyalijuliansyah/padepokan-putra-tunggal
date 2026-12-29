"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HeartHandshake,
  Pencil,
  Plus,
  Scissors,
  Trash2,
  X,
} from "lucide-react";
import type { Service } from "@/db/schema";
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessAlert,
  showToast,
} from "@/lib/alerts";
import { slugify } from "@/lib/utils";

interface AdminServicesManagerProps {
  initialItems: Service[];
}

const inputCls =
  "w-full rounded-xl border border-borderline bg-sand/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/40 focus:border-forest";

const EMPTY_FORM = {
  title: "",
  slug: "",
  serviceType: "perawatan",
  shortDescription: "",
  description: "",
  processNote: "",
  isActive: true,
  sortOrder: "0",
};

export function AdminServicesManager({
  initialItems,
}: AdminServicesManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<Service[]>(initialItems);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function startEdit(item: Service) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      serviceType: item.serviceType,
      shortDescription: item.shortDescription,
      description: item.description,
      processNote: item.processNote,
      isActive: item.isActive,
      sortOrder: String(item.sortOrder),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function handleTitleChange(value: string) {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: editingId ? prev.slug : slugify(value),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: (form.slug.trim() || slugify(form.title)).toLowerCase(),
        serviceType: form.serviceType.trim().toLowerCase(),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        processNote: form.processNote.trim(),
        isActive: form.isActive,
        sortOrder: Number(form.sortOrder) || 0,
      };

      const url = editingId
        ? `/api/admin/services/${editingId}`
        : "/api/admin/services";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { item?: Service; error?: string };
      if (!res.ok || !data.item) {
        await showErrorAlert(
          "Gagal Menyimpan",
          data.error ?? "Periksa kembali isian formulir layanan."
        );
        return;
      }

      if (editingId) {
        setItems((prev) =>
          prev
            .map((it) => (it.id === editingId ? data.item! : it))
            .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
        );
        await showSuccessAlert(
          "Layanan Diperbarui",
          "Perubahan layanan jasa langsung tampil di halaman /layanan dan Chatbot AI."
        );
      } else {
        setItems((prev) =>
          [...prev, data.item!].sort(
            (a, b) => a.sortOrder - b.sortOrder || a.id - b.id
          )
        );
        await showSuccessAlert(
          "Layanan Ditambahkan",
          "Layanan jasa baru berhasil disimpan."
        );
      }

      resetForm();
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Tidak dapat menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(item: Service) {
    try {
      const res = await fetch(`/api/admin/services/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = (await res.json()) as { item?: Service; error?: string };
      if (!res.ok || !data.item) {
        await showErrorAlert(
          "Gagal Mengubah Status",
          data.error ?? "Tidak dapat memperbarui status layanan."
        );
        return;
      }
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? data.item! : it))
      );
      await showToast(
        data.item.isActive
          ? "Layanan ditampilkan di website."
          : "Layanan dinonaktifkan sementara."
      );
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Gagal menghubungi server.");
    }
  }

  async function handleDelete(item: Service) {
    const confirmed = await showConfirmAlert({
      title: `Hapus "${item.title}"?`,
      text: "Data layanan akan dihapus permanen. Jika hanya ingin menyembunyikan sementara, gunakan tombol Nonaktifkan.",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    });
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/admin/services/${item.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        await showErrorAlert(
          "Gagal Menghapus",
          data.error ?? "Layanan tidak dapat dihapus."
        );
        return;
      }
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      if (editingId === item.id) resetForm();
      await showToast("Layanan jasa berhasil dihapus.");
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Gagal menghubungi server.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Formulir Tambah / Edit Layanan */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-borderline">
          <div>
            <h2 className="text-base font-bold text-ink">
              {editingId ? "Edit Layanan Jasa" : "Tambah Layanan Jasa"}
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Hindari mencantumkan tarif nominal tetap bila biaya fleksibel —
              arahkan konfirmasi biaya &amp; jadwal ke WhatsApp resmi.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full border border-borderline px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink hover:bg-sand transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Nama Layanan *
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={160}
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Contoh: Jasa Pemeliharaan & Perawatan Ternak"
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Tipe Layanan *
              </label>
              <select
                value={
                  form.serviceType === "perawatan" ||
                  form.serviceType === "sembelih"
                    ? form.serviceType
                    : "perawatan"
                }
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, serviceType: e.target.value }))
                }
                className={inputCls}
              >
                <option value="perawatan">perawatan</option>
                <option value="sembelih">sembelih</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Urutan Tampil
              </label>
              <input
                type="number"
                min={0}
                max={999}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sortOrder: e.target.value }))
                }
                className={inputCls}
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Slug URL (otomatis)
          </label>
          <input
            type="text"
            required
            minLength={3}
            maxLength={180}
            value={form.slug}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
            }
            placeholder="jasa-pemeliharaan-perawatan-ternak"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Ringkasan Singkat (tampil di Beranda &amp; kartu layanan) *
          </label>
          <input
            type="text"
            required
            minLength={10}
            maxLength={300}
            value={form.shortDescription}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
            }
            placeholder="Penjelasan ringkas layanan dalam 1-2 kalimat..."
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Deskripsi Lengkap *
          </label>
          <textarea
            required
            minLength={15}
            maxLength={2000}
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Jelaskan cakupan layanan dan arahkan detail biaya serta jadwal ke WhatsApp pengelola..."
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Catatan Alur &amp; Penjadwalan (opsional)
          </label>
          <textarea
            maxLength={1000}
            rows={2}
            value={form.processNote}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, processNote: e.target.value }))
            }
            placeholder="Contoh: Hubungi WhatsApp resmi untuk konsultasi kebutuhan dan penjadwalan..."
            className={inputCls}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, isActive: e.target.checked }))
              }
              className="rounded border-borderline accent-forest w-4 h-4"
            />
            <span>Aktif &amp; tampil di halaman publik (/layanan)</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
          >
            {editingId ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>
              {saving
                ? "Menyimpan..."
                : editingId
                  ? "Simpan Perubahan"
                  : "Tambah Layanan"}
            </span>
          </button>
        </div>
      </form>

      {/* Daftar Layanan Terdaftar */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">
            Daftar Layanan Jasa ({items.length})
          </h2>
          <span className="text-xs text-muted">
            Urutan berdasarkan angka terkecil
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted py-4">
            Belum ada layanan jasa tersimpan. Jalankan migrasi database atau
            tambah melalui formulir di atas.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const isSembelih = item.serviceType
                .toLowerCase()
                .includes("sembelih");
              const Icon = isSembelih ? Scissors : HeartHandshake;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-borderline bg-sand/30 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-sage-soft text-forest-ink inline-flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-ink">
                          {item.title}
                        </h3>
                        <span className="rounded-full bg-surface border border-borderline px-2 py-0.5 text-[10px] font-semibold text-muted">
                          {item.serviceType}
                        </span>
                        <span
                          className={
                            item.isActive
                              ? "rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-bold text-forest-ink"
                              : "rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-muted border border-borderline"
                          }
                        >
                          {item.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>
                      <p className="text-xs text-muted leading-relaxed">
                        {item.shortDescription}
                      </p>
                      <p className="text-[11px] text-muted tabular-nums">
                        Slug: <code>/{item.slug}</code> &bull; Urutan:{" "}
                        {item.sortOrder}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="inline-flex items-center gap-1 rounded-full border border-borderline bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleActive(item)}
                      className="inline-flex items-center gap-1 rounded-full border border-borderline bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
                    >
                      {item.isActive ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          Nonaktifkan
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          Aktifkan
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
