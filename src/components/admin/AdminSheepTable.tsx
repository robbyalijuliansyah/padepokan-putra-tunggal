"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import type { PublicSheepDetail } from "@/db/queries";
import type { Category, SheepStatus } from "@/db/schema";
import { StatusBadge } from "./StatusBadge";
import {
  confirmDeleteListingDialog,
  showErrorAlert,
  showSuccessAlert,
  showToast,
} from "@/lib/alerts";
import { formatWeight, slugify } from "@/lib/utils";

interface AdminSheepTableProps {
  initialItems: PublicSheepDetail[];
  categories: Array<Category & { listingCount: number }>;
}

interface FormState {
  id: number | null;
  categoryId: string;
  code: string;
  title: string;
  slug: string;
  status: SheepStatus;
  breed: string;
  gender: "Jantan" | "Betina" | "Campuran";
  ageText: string;
  weightKg: string;
  description: string;
  videoUrl: string;
  metaDescription: string;
  isFeatured: boolean;
  isSampleData: boolean;
  imageUrl: string;
  altText: string;
}

function createEmptyForm(defaultCategoryId: number): FormState {
  return {
    id: null,
    categoryId: String(defaultCategoryId),
    code: "",
    title: "",
    slug: "",
    status: "available",
    breed: "Domba Priangan",
    gender: "Jantan",
    ageText: "±1 tahun",
    weightKg: "30",
    description: "",
    videoUrl: "",
    metaDescription: "",
    isFeatured: false,
    isSampleData: false,
    imageUrl: "",
    altText: "",
  };
}

function itemToForm(item: PublicSheepDetail): FormState {
  return {
    id: item.id,
    categoryId: String(item.categoryId),
    code: item.code,
    title: item.title,
    slug: item.slug,
    status: item.status,
    breed: item.breed,
    gender:
      item.gender === "Betina" || item.gender === "Campuran"
        ? item.gender
        : "Jantan",
    ageText: item.ageText,
    weightKg: String(item.weightKg),
    description: item.description,
    videoUrl: item.videoUrl ?? "",
    metaDescription: item.metaDescription,
    isFeatured: item.isFeatured,
    isSampleData: item.isSampleData,
    imageUrl:
      item.primaryImageUrl && item.primaryImageUrl.startsWith("http")
        ? item.primaryImageUrl
        : "",
    altText: item.primaryImageAlt ?? "",
  };
}

const inputCls =
  "w-full rounded-xl border border-borderline bg-sand/30 px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/40 focus:border-forest";

export function AdminSheepTable({
  initialItems,
  categories,
}: AdminSheepTableProps) {
  const router = useRouter();
  const [items, setItems] = useState<PublicSheepDetail[]>(initialItems);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(() =>
    createEmptyForm(categories[0]?.id ?? 1)
  );

  function openCreate() {
    setFormError(null);
    setForm(createEmptyForm(categories[0]?.id ?? 1));
    setModalOpen(true);
  }

  function openEdit(item: PublicSheepDetail) {
    setFormError(null);
    setForm(itemToForm(item));
    setModalOpen(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });

      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (!res.ok || !data.imageUrl) {
        setFormError(data.error ?? "Upload foto gagal.");
        return;
      }

      setForm((prev) => ({ ...prev, imageUrl: data.imageUrl ?? "" }));
    } catch {
      setFormError("Gagal mengunggah foto ke server.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  async function handleStatusChange(id: number, status: SheepStatus) {
    setUpdatingId(id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/sheep/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        const msg = data.error ?? "Gagal mengubah status domba.";
        setFeedback({ type: "error", text: msg });
        await showErrorAlert("Gagal Memperbarui", msg);
        return;
      }

      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      setFeedback({
        type: "ok",
        text: "Status stok berhasil diperbarui tanpa menghapus URL lama.",
      });
      await showToast("Status domba berhasil diperbarui.");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kendala koneksi saat memperbarui status.",
      });
      await showErrorAlert("Koneksi Gagal", "Gagal menghubungi server.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(item: PublicSheepDetail) {
    const choice = await confirmDeleteListingDialog(item.title, item.code);
    if (choice === "cancel") return;

    if (choice === "sold") {
      await handleStatusChange(item.id, "sold");
      return;
    }

    setUpdatingId(item.id);
    try {
      const res = await fetch(`/api/admin/sheep/${item.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        await showErrorAlert(
          "Gagal Menghapus",
          data.error ?? "Data domba gagal dihapus."
        );
        return;
      }
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      await showSuccessAlert(
        "Berhasil Dihapus",
        `Listing [${item.code}] ${item.title} telah dihapus dari database.`
      );
      router.refresh();
    } catch {
      await showErrorAlert(
        "Koneksi Gagal",
        "Tidak dapat terhubung ke server saat menghapus data."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleSubmitForm(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    const isEditing = form.id !== null;
    const trimmedImage = form.imageUrl.trim();
    const trimmedAlt = form.altText.trim() || `${form.title} — Padepokan Putra Tunggal`;

    try {
      const payload = isEditing
        ? {
            categoryId: Number(form.categoryId),
            code: form.code.trim(),
            title: form.title.trim(),
            slug: form.slug.trim(),
            status: form.status,
            breed: form.breed.trim(),
            gender: form.gender,
            ageText: form.ageText.trim(),
            weightKg: Number(form.weightKg),
            description: form.description.trim(),
            videoUrl: form.videoUrl.trim() || null,
            metaDescription: form.metaDescription.trim(),
            isFeatured: form.isFeatured,
            isSampleData: form.isSampleData,
            ...(trimmedImage
              ? {
                  primaryImage: {
                    imageUrl: trimmedImage,
                    altText: trimmedAlt,
                  },
                }
              : {}),
          }
        : {
            categoryId: Number(form.categoryId),
            code: form.code.trim(),
            title: form.title.trim(),
            slug: form.slug.trim() || slugify(form.title),
            status: form.status,
            breed: form.breed.trim(),
            gender: form.gender,
            ageText: form.ageText.trim(),
            weightKg: Number(form.weightKg),
            description: form.description.trim(),
            videoUrl: form.videoUrl.trim() || null,
            metaDescription: form.metaDescription.trim(),
            isFeatured: form.isFeatured,
            isSampleData: form.isSampleData,
            images: trimmedImage
              ? [
                  {
                    imageUrl: trimmedImage,
                    altText: trimmedAlt,
                    sortOrder: 0,
                  },
                ]
              : [],
          };

      const url = isEditing
        ? `/api/admin/sheep/${form.id}`
        : "/api/admin/sheep";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        error?: string;
        item?: {
          id: number;
          categoryId: number;
          code: string;
          title: string;
          slug: string;
          status: SheepStatus;
          breed: string;
          gender: string;
          ageText: string;
          weightKg: string;
          description: string;
          videoUrl: string | null;
          metaDescription: string;
          isFeatured: boolean;
          isSampleData: boolean;
          viewsCount: number;
          updatedAt: string;
        };
      };

      if (!res.ok || !data.item) {
        setFormError(data.error ?? "Gagal menyimpan data. Periksa kembali input.");
        return;
      }

      const matchedCat = categories.find((c) => c.id === data.item?.categoryId);
      const updatedRecord: PublicSheepDetail = {
        ...data.item,
        updatedAt: new Date(data.item.updatedAt),
        categoryName: matchedCat?.name ?? "",
        categorySlug: matchedCat?.slug ?? "",
        primaryImageUrl: trimmedImage || null,
        primaryImageAlt: trimmedAlt,
        images: trimmedImage
          ? [
              {
                id: 0,
                listingId: data.item.id,
                imageUrl: trimmedImage,
                altText: trimmedAlt,
                sortOrder: 0,
              },
            ]
          : [],
      };

      setItems((prev) =>
        isEditing
          ? prev.map((it) =>
              it.id === updatedRecord.id
                ? {
                    ...updatedRecord,
                    primaryImageUrl:
                      updatedRecord.primaryImageUrl ?? it.primaryImageUrl,
                  }
                : it
            )
          : [updatedRecord, ...prev]
      );

      setModalOpen(false);
      const msg = isEditing
        ? "Perubahan data domba berhasil disimpan."
        : "Domba baru berhasil ditambahkan ke katalog.";
      setFeedback({ type: "ok", text: msg });
      await showSuccessAlert(isEditing ? "Berhasil Diperbarui" : "Berhasil Ditambahkan", msg);
      router.refresh();
    } catch {
      setFormError("Terjadi kendala koneksi saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">
          Total terdaftar:{" "}
          <strong className="text-ink tabular-nums">{items.length}</strong>{" "}
          listing (data terjual tetap disimpan sebagai arsip SEO).
        </p>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Domba
        </button>
      </div>

      {feedback && (
        <div
          className={
            feedback.type === "ok"
              ? "rounded-xl border border-forest/30 bg-sage-soft px-4 py-2.5 text-xs font-semibold text-forest-ink"
              : "rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-500"
          }
        >
          {feedback.text}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borderline bg-surface p-10 text-center">
          <p className="text-sm font-semibold text-ink mb-1">
            Belum ada stok domba di database
          </p>
          <p className="text-xs text-muted">
            Klik tombol <strong>Tambah Domba</strong> atau jalankan{" "}
            <code className="px-1.5 py-0.5 rounded bg-sand border border-borderline">
              npm run db:seed
            </code>
            .
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-borderline bg-surface overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-sand/50 border-b border-borderline text-xs text-muted uppercase">
                <tr>
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Nama &amp; Kategori</th>
                  <th className="py-3 px-4">Bobot</th>
                  <th className="py-3 px-4">Status Saat Ini</th>
                  <th className="py-3 px-4">Ubah Status Cepat</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline/70">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-sand/25">
                    <td className="py-3 px-4 font-semibold tabular-nums text-muted whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-ink">{item.title}</p>
                      <p className="text-xs text-muted flex flex-wrap items-center gap-2 mt-0.5">
                        <span>{item.categoryName}</span>
                        {item.isFeatured && (
                          <span className="rounded-full bg-sage-soft px-2 py-0 text-[10px] font-semibold text-forest-ink">
                            Unggulan
                          </span>
                        )}
                        {item.isSampleData && (
                          <span className="rounded-full border border-gold/50 bg-gold/15 px-2 py-0 text-[10px] font-semibold text-ink">
                            Sample
                          </span>
                        )}
                      </p>
                    </td>
                    <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                      {formatWeight(item.weightKg)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        aria-label={`Ubah status ${item.title}`}
                        value={item.status}
                        disabled={updatingId === item.id}
                        onChange={(e) =>
                          handleStatusChange(
                            item.id,
                            e.target.value as SheepStatus
                          )
                        }
                        className="rounded-full border border-borderline bg-surface px-3 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-forest/40 disabled:opacity-60"
                      >
                        <option value="available">Tersedia</option>
                        <option value="booked">Dipesan DP</option>
                        <option value="sold">Terjual</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-forest-ink"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={updatingId === item.id}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:underline disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                        <Link
                          href={`/katalog/${item.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-forest-ink hover:underline"
                        >
                          Lihat
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Domba */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={form.id ? "Edit Data Domba" : "Tambah Domba Baru"}
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-borderline bg-surface p-6 shadow-soft">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-borderline mb-4">
              <h2 className="text-lg font-bold text-forest-ink">
                {form.id ? "Edit Data Domba" : "Tambah Domba Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup form"
                className="p-2 rounded-full text-muted hover:text-ink hover:bg-sage-soft transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-500"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Kategori
                  </label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, categoryId: e.target.value }))
                    }
                    className={inputCls}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Kode Domba
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={32}
                    placeholder="Contoh: PPT-07"
                    value={form.code}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, code: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Nama / Judul Listing
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={160}
                    placeholder="Pejantan Priangan #07"
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug: prev.id === null ? slugify(title) : prev.slug,
                      }));
                    }}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Slug URL
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={180}
                    pattern="[a-z0-9-]+"
                    placeholder="pejantan-priangan-07"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        slug: slugify(e.target.value),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        status: e.target.value as SheepStatus,
                      }))
                    }
                    className={inputCls}
                  >
                    <option value="available">Tersedia</option>
                    <option value="booked">Dipesan DP</option>
                    <option value="sold">Terjual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Kelamin
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        gender: e.target.value as FormState["gender"],
                      }))
                    }
                    className={inputCls}
                  >
                    <option value="Jantan">Jantan</option>
                    <option value="Betina">Betina</option>
                    <option value="Campuran">Campuran</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Umur
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={64}
                    placeholder="±1 tahun"
                    value={form.ageText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, ageText: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Bobot (kg)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="300"
                    value={form.weightKg}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, weightKg: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Ras / Jenis
                </label>
                <input
                  required
                  type="text"
                  maxLength={100}
                  placeholder="Domba Priangan / Garut Cross / Lokal"
                  value={form.breed}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, breed: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Deskripsi Lengkap
                </label>
                <textarea
                  required
                  rows={3}
                  minLength={10}
                  maxLength={2000}
                  placeholder="Kondisi kesehatan, karakter, cocok untuk kebutuhan apa..."
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Meta Description SEO (10–160 karakter)
                </label>
                <input
                  required
                  type="text"
                  minLength={10}
                  maxLength={160}
                  placeholder="Ringkasan singkat untuk hasil pencarian Google..."
                  value={form.metaDescription}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      metaDescription: e.target.value,
                    }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="space-y-3 rounded-xl border border-borderline bg-sand/25 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">
                    Foto Utama (Cloudinary / URL https://)
                  </span>
                  <label className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-surface px-3 py-1.5 text-xs font-semibold text-forest-ink hover:bg-sage-soft transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? "Mengunggah..." : "Upload Foto"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingImage}
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-muted mb-1">
                      URL Foto Utama
                    </label>
                    <input
                      type="url"
                      placeholder="https://res.cloudinary.com/..."
                      value={form.imageUrl}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          imageUrl: e.target.value,
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-muted mb-1">
                      Alt Text Foto (wajib jika isi URL)
                    </label>
                    <input
                      type="text"
                      maxLength={180}
                      placeholder="Pejantan Priangan #07 Padepokan Subang"
                      value={form.altText}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          altText: e.target.value,
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {form.imageUrl.startsWith("http") && (
                  <div className="relative w-32 h-24 rounded-lg overflow-hidden border border-borderline bg-sand">
                    <Image
                      src={form.imageUrl}
                      alt={form.altText || "Preview foto domba"}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  URL Video TikTok / Instagram (opsional, https://)
                </label>
                <input
                  type="url"
                  placeholder="https://www.tiktok.com/..."
                  value={form.videoUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, videoUrl: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isFeatured: e.target.checked,
                      }))
                    }
                    className="rounded border-borderline text-forest focus:ring-forest"
                  />
                  Tampilkan di Beranda (Unggulan)
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isSampleData}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isSampleData: e.target.checked,
                      }))
                    }
                    className="rounded border-borderline text-forest focus:ring-forest"
                  />
                  Tandai sebagai Data Contoh (is_sample_data)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-borderline">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-borderline bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-sage-soft transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
