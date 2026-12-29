"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Camera,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FolderPlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { PublicSheepDetail } from "@/db/queries";
import type { Category, SheepStatus } from "@/db/schema";
import { StatusBadge } from "./StatusBadge";
import {
  confirmDeleteListingDialog,
  showErrorAlert,
  showSuccessAlert,
  showToast,
} from "@/lib/alerts";
import { compressImageForUpload } from "@/lib/image-compress";
import { formatWeight, slugify } from "@/lib/utils";

interface AdminSheepTableProps {
  initialItems: PublicSheepDetail[];
  categories: Array<Category & { listingCount: number }>;
}

interface PhotoItem {
  imageUrl: string;
  altText: string;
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
  photos: PhotoItem[];
}

const BREED_PRESETS = [
  "Domba Priangan",
  "Domba Garut",
  "Domba Garut Cross",
  "Domba Lokal",
];

const DESC_TEMPLATES = [
  {
    label: "Template Pejantan",
    text: "Pejantan sehat dan aktif, postur tegap, nafsu makan lahap. Cocok untuk breeding/indukan. Siap cek langsung di kandang Cipunagara atau kirim dalam & luar kota.",
  },
  {
    label: "Template Pembesaran",
    text: "Bakalan domba lincah dan sehat dengan kaki kokoh, cocok untuk program pembesaran 3–6 bulan. Pakan hijauan dan konsentrat teratur.",
  },
  {
    label: "Template Aqiqah/Qurban",
    text: "Domba sehat cukup umur sesuai syariat untuk kebutuhan aqiqah maupun qurban. Harga menyesuaikan bobot terbaru — tanya via WA untuk info lengkap dan pengiriman.",
  },
];

function computeNextCode(items: PublicSheepDetail[]): string {
  let maxNum = 0;
  for (const it of items) {
    const m = it.code.match(/(\d+)/);
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `PPT-${String(maxNum + 1).padStart(2, "0")}`;
}

function buildAutoMeta(form: FormState): string {
  const base = `${form.title || "Domba"} (${form.code || "PPT"}) ras ${form.breed}, ${form.gender}, umur ${form.ageText}, bobot ${form.weightKg} kg di Padepokan Putra Tunggal, Cipunagara, Subang.`;
  return base.slice(0, 158);
}

function createEmptyForm(
  defaultCategoryId: number,
  nextCode: string
): FormState {
  return {
    id: null,
    categoryId: String(defaultCategoryId),
    code: nextCode,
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
    isFeatured: true,
    isSampleData: false,
    photos: [],
  };
}

function itemToForm(item: PublicSheepDetail): FormState {
  const photos: PhotoItem[] =
    item.images && item.images.length > 0
      ? item.images.map((img) => ({
          imageUrl: img.imageUrl,
          altText: img.altText,
        }))
      : item.primaryImageUrl
        ? [
            {
              imageUrl: item.primaryImageUrl,
              altText: item.primaryImageAlt,
            },
          ]
        : [];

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
    photos,
  };
}

const inputCls =
  "w-full rounded-xl border border-borderline bg-sand/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/40 focus:border-forest";

export function AdminSheepTable({
  initialItems,
  categories: initialCategories,
}: AdminSheepTableProps) {
  const router = useRouter();
  const [items, setItems] = useState<PublicSheepDetail[]>(initialItems);
  const [categories, setCategories] = useState(initialCategories);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  const [form, setForm] = useState<FormState>(() =>
    createEmptyForm(
      initialCategories[0]?.id ?? 1,
      computeNextCode(initialItems)
    )
  );

  function openCreate() {
    setFormError(null);
    setShowAdvanced(false);
    setForm(
      createEmptyForm(categories[0]?.id ?? 1, computeNextCode(items))
    );
    setModalOpen(true);
  }

  function openEdit(item: PublicSheepDetail) {
    setFormError(null);
    setShowAdvanced(false);
    setForm(itemToForm(item));
    setModalOpen(true);
  }

  async function handleMultiImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = Math.max(0, 6 - form.photos.length);
    if (remainingSlots === 0) {
      await showErrorAlert("Maksimal 6 Foto", "Hapus salah satu foto dulu jika ingin mengganti.");
      e.target.value = "";
      return;
    }

    const selected = Array.from(fileList).slice(0, remainingSlots);
    setFormError(null);
    setUploadingImage(true);

    try {
      const uploaded: PhotoItem[] = [];
      for (const rawFile of selected) {
        // Kompres otomatis agar foto kamera HP (4–8 MB) cepat terunggah
        const compressed = await compressImageForUpload(rawFile, 1080, 0.82);
        const fd = new FormData();
        fd.append("file", compressed);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json()) as {
          imageUrl?: string;
          error?: string;
        };
        if (!res.ok || !data.imageUrl) {
          throw new Error(data.error ?? "Upload foto gagal.");
        }
        uploaded.push({
          imageUrl: data.imageUrl,
          altText: form.title
            ? `${form.title} — Padepokan Putra Tunggal Subang`
            : "Foto domba Padepokan Putra Tunggal Subang",
        });
      }

      setForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...uploaded],
      }));
      await showToast(`${uploaded.length} foto berhasil diunggah!`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal mengunggah foto ke server.";
      setFormError(msg);
      await showErrorAlert("Upload Foto Gagal", msg);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  function removePhoto(idx: number) {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== idx),
    }));
  }

  async function handleStatusChange(id: number, status: SheepStatus) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/sheep/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        await showErrorAlert(
          "Gagal Memperbarui",
          data.error ?? "Gagal mengubah status domba."
        );
        return;
      }

      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      await showToast("Status domba berhasil diperbarui.");
      router.refresh();
    } catch {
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
        `Listing [${item.code}] ${item.title} telah dihapus.`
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

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setSavingCat(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName.trim(),
          slug: slugify(newCatName),
          description: newCatDesc.trim(),
        }),
      });
      const data = (await res.json()) as {
        item?: Category & { listingCount: number };
        error?: string;
      };
      if (!res.ok || !data.item) {
        await showErrorAlert(
          "Gagal Menambah Kategori",
          data.error ?? "Periksa kembali nama kategori."
        );
        return;
      }
      setCategories((prev) => [...prev, data.item!]);
      setNewCatName("");
      setNewCatDesc("");
      await showToast("Kategori baru berhasil ditambahkan!");
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Tidak dapat menghubungi server.");
    } finally {
      setSavingCat(false);
    }
  }

  async function handleDeleteCategory(cat: Category & { listingCount: number }) {
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        await showErrorAlert(
          "Tidak Bisa Dihapus",
          data.error ?? "Kategori masih digunakan."
        );
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      await showToast(`Kategori "${cat.name}" dihapus.`);
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Gagal menghapus kategori.");
    }
  }

  async function handleSubmitForm(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    const isEditing = form.id !== null;
    const autoCode = form.code.trim() || computeNextCode(items);
    const autoTitle = form.title.trim();
    const autoSlug =
      form.slug.trim() ||
      slugify(`${autoTitle}-${autoCode}`) ||
      slugify(autoCode);
    const autoDesc =
      form.description.trim().length >= 10
        ? form.description.trim()
        : `${autoTitle} (${form.breed}, ${form.gender}, bobot ${form.weightKg} kg, umur ${form.ageText}) siap dipilih di Padepokan Putra Tunggal, Cipunagara, Subang.`;
    const autoMeta =
      form.metaDescription.trim().length >= 10
        ? form.metaDescription.trim().slice(0, 160)
        : buildAutoMeta({ ...form, code: autoCode, title: autoTitle });

    const normalizedImages = form.photos.map((p, idx) => ({
      imageUrl: p.imageUrl,
      altText:
        p.altText.trim().length >= 3
          ? p.altText.trim()
          : `${autoTitle} foto ${idx + 1} — Padepokan Putra Tunggal Subang`,
      sortOrder: idx,
    }));

    try {
      const payload = {
        categoryId: Number(form.categoryId),
        code: autoCode,
        title: autoTitle,
        slug: autoSlug,
        status: form.status,
        breed: form.breed.trim(),
        gender: form.gender,
        ageText: form.ageText.trim(),
        weightKg: Number(form.weightKg),
        description: autoDesc,
        videoUrl: form.videoUrl.trim() || null,
        metaDescription: autoMeta,
        isFeatured: form.isFeatured,
        isSampleData: form.isSampleData,
        images: normalizedImages,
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
        const msg =
          data.error ?? "Gagal menyimpan data. Periksa kembali isian Anda.";
        setFormError(msg);
        await showErrorAlert("Gagal Menyimpan", msg);
        return;
      }

      const matchedCat = categories.find((c) => c.id === data.item?.categoryId);
      const updatedRecord: PublicSheepDetail = {
        ...data.item,
        updatedAt: new Date(data.item.updatedAt),
        categoryName: matchedCat?.name ?? "",
        categorySlug: matchedCat?.slug ?? "",
        primaryImageUrl: normalizedImages[0]?.imageUrl ?? null,
        primaryImageAlt:
          normalizedImages[0]?.altText ??
          `${autoTitle} — Padepokan Putra Tunggal`,
        images: normalizedImages.map((img, i) => ({
          id: i,
          listingId: data.item!.id,
          imageUrl: img.imageUrl,
          altText: img.altText,
          sortOrder: img.sortOrder,
        })),
      };

      setItems((prev) =>
        isEditing
          ? prev.map((it) =>
              it.id === updatedRecord.id
                ? {
                    ...updatedRecord,
                    primaryImageUrl:
                      updatedRecord.primaryImageUrl ?? it.primaryImageUrl,
                    images:
                      updatedRecord.images.length > 0
                        ? updatedRecord.images
                        : it.images,
                  }
                : it
            )
          : [updatedRecord, ...prev]
      );

      setModalOpen(false);
      await showSuccessAlert(
        isEditing ? "Berhasil Diperbarui" : "Stok Domba Tayang!",
        isEditing
          ? "Perubahan data domba sudah tersimpan."
          : `"${autoTitle}" langsung tampil di katalog website.`
      );
      router.refresh();
    } catch {
      setFormError("Terjadi kendala koneksi saat menyimpan data.");
      await showErrorAlert("Koneksi Gagal", "Tidak dapat menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Bar Aksi Mudah */}
      <div className="rounded-2xl border border-borderline bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card">
        <div className="text-xs text-muted">
          Total terdaftar:{" "}
          <strong className="text-ink tabular-nums">{items.length}</strong>{" "}
          domba dalam{" "}
          <strong className="text-ink tabular-nums">{categories.length}</strong>{" "}
          kategori. Foto dari HP otomatis dikompres agar upload cepat.
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-sand/50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
          >
            <FolderPlus className="w-4 h-4" />
            Kelola Kategori
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-forest-hover transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Upload Domba Baru
          </button>
        </div>
      </div>

      {/* Daftar Stok */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borderline bg-surface p-10 text-center">
          <p className="text-sm font-semibold text-ink mb-2">
            Belum ada stok domba di database
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
          >
            <Plus className="w-4 h-4" />
            Upload Domba Pertama
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-borderline bg-surface overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-sand/50 border-b border-borderline text-xs text-muted uppercase">
                <tr>
                  <th className="py-3 px-4">Foto &amp; Domba</th>
                  <th className="py-3 px-4">Bobot</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Ubah Status Cepat</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline/70">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-sand/25">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-borderline bg-sand shrink-0">
                          <Image
                            src={item.primaryImageUrl || "/images/banner.png"}
                            alt={item.primaryImageAlt}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-ink line-clamp-1">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="font-semibold tabular-nums">
                              {item.code}
                            </span>
                            <span>&bull;</span>
                            <span>{item.categoryName}</span>
                            {item.images.length > 1 && (
                              <span className="rounded-full bg-sage-soft px-2 py-0 text-[10px] font-semibold text-forest-ink tabular-nums">
                                {item.images.length} foto
                              </span>
                            )}
                            {item.isSampleData && (
                              <span className="rounded-full border border-gold/50 bg-gold/15 px-2 py-0 text-[10px] font-semibold text-ink">
                                Contoh
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 tabular-nums whitespace-nowrap font-medium">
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

      {/* Modal Tambah / Edit Domba — MODE MUDAH UNTUK PEMILIK */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={form.id ? "Edit Data Domba" : "Upload Domba Baru"}
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-soft">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-borderline mb-4">
              <div>
                <h2 className="text-lg font-bold text-forest-ink">
                  {form.id ? "Edit Data Domba" : "Upload Domba Baru (Mode Mudah)"}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Cukup pilih foto dari HP dan isi info dasar — kode, link URL,
                  dan SEO diisi otomatis.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup form"
                className="p-2 rounded-full text-muted hover:text-ink hover:bg-sage-soft transition-colors shrink-0"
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
              {/* LANGKAH 1: PILIH FOTO (MULTI-FOTO 1–6 FOTO LANGSUNG DARI HP) */}
              <div className="rounded-2xl border-2 border-dashed border-forest/35 bg-sage-soft/40 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-forest-ink">
                      1. Foto Domba ({form.photos.length}/6 foto)
                    </p>
                    <p className="text-[11px] text-muted">
                      Bisa pilih 1–4 foto sekaligus dari galeri/kamera HP
                      (tampak samping, depan, tanduk).
                    </p>
                  </div>
                  <label className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 text-xs font-bold text-white hover:bg-forest-hover transition-colors cursor-pointer shrink-0">
                    <Camera className="w-4 h-4" />
                    {uploadingImage ? "Mengunggah..." : "Pilih / Ambil Foto"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={uploadingImage}
                      onChange={handleMultiImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {form.photos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {form.photos.map((photo, idx) => (
                      <div
                        key={`${photo.imageUrl}-${idx}`}
                        className="relative aspect-square rounded-xl overflow-hidden border border-borderline bg-surface"
                      >
                        <Image
                          src={photo.imageUrl}
                          alt={photo.altText || `Foto ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 rounded-full bg-forest/90 px-2 py-0.5 text-[9px] font-bold text-white">
                            Foto Utama
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          aria-label={`Hapus foto ${idx + 1}`}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/65 text-white inline-flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* LANGKAH 2: NAMA & KATEGORI */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    2. Nama / Judul Domba
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={160}
                    placeholder="Contoh: Pejantan Priangan Tanduk Bagus"
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug:
                          prev.id === null
                            ? slugify(`${title}-${prev.code}`)
                            : prev.slug,
                      }));
                    }}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    3. Pilih Kategori
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const active = String(cat.id) === form.categoryId;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              categoryId: String(cat.id),
                            }))
                          }
                          className={
                            active
                              ? "rounded-full bg-forest px-4 py-2 text-xs font-bold text-white"
                              : "rounded-full border border-borderline bg-sand/40 px-4 py-2 text-xs font-semibold text-ink hover:bg-sage-soft"
                          }
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* LANGKAH 3: SPESIFIKASI INTI */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
              </div>

              {/* RAS DENGAN TOMBOL CEPAT */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-ink">
                  Ras / Jenis Domba
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {BREED_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, breed: preset }))
                      }
                      className={
                        form.breed === preset
                          ? "rounded-full bg-sage-soft border border-forest/40 px-3 py-1 text-[11px] font-bold text-forest-ink"
                          : "rounded-full border border-borderline bg-surface px-3 py-1 text-[11px] font-medium text-muted hover:text-ink"
                      }
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  required
                  type="text"
                  maxLength={100}
                  placeholder="Atau ketik ras lain..."
                  value={form.breed}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, breed: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>

              {/* KETERANGAN DENGAN TEMPLATE 1 KLIK */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-ink">
                    Keterangan Singkat (opsional, ada template cepat)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {DESC_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, description: tpl.text }))
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-1 text-[10px] font-bold text-forest-ink hover:bg-forest hover:text-white transition-colors"
                      >
                        <Sparkles className="w-3 h-3" />
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={3}
                  maxLength={2000}
                  placeholder="Kosongkan jika ingin diisi otomatis, atau klik tombol template di atas..."
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className={inputCls}
                />
              </div>

              {/* PENGATURAN LANJUTAN / SEO (TERSEMBUNYI RAPI SECARA DEFAULT) */}
              <div className="rounded-xl border border-borderline bg-sand/25 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((s) => !s)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-muted hover:text-ink transition-colors"
                >
                  <span>
                    Pengaturan Lanjutan &amp; SEO (Opsional — sudah terisi
                    otomatis)
                  </span>
                  {showAdvanced ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="px-4 pb-4 space-y-3 border-t border-borderline pt-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-ink mb-1">
                          Kode Domba (otomatis: {form.code})
                        </label>
                        <input
                          type="text"
                          maxLength={32}
                          value={form.code}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              code: e.target.value,
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-ink mb-1">
                          Slug URL (otomatis)
                        </label>
                        <input
                          type="text"
                          maxLength={180}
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

                    <div>
                      <label className="block text-[11px] font-semibold text-ink mb-1">
                        Link Video TikTok / Instagram (opsional, https://)
                      </label>
                      <input
                        type="url"
                        placeholder="https://www.tiktok.com/..."
                        value={form.videoUrl}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            videoUrl: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-ink mb-1">
                        Meta Description SEO (otomatis jika dikosongkan)
                      </label>
                      <input
                        type="text"
                        maxLength={160}
                        placeholder="Otomatis dibuat dari judul, ras, & bobot..."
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

                    <div className="flex flex-wrap items-center gap-5 pt-1">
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
                        Tampilkan di Carousel Beranda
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
                        Tandai sebagai Data Contoh
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-borderline">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-borderline bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-sage-soft transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="rounded-full bg-forest px-7 py-2.5 text-sm font-bold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan & Tayangkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Kelola Kategori */}
      {catModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Kelola Kategori Domba"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setCatModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-borderline bg-surface p-6 shadow-soft space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-borderline pb-3">
              <h2 className="text-base font-bold text-forest-ink">
                Kelola Kategori Katalog
              </h2>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="p-1.5 rounded-full text-muted hover:text-ink hover:bg-sage-soft"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Nama Kategori Baru
                </label>
                <input
                  required
                  type="text"
                  placeholder="Contoh: Domba Kontes / Indukan Hamil"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Deskripsi Singkat (opsional)
                </label>
                <input
                  type="text"
                  placeholder="Penjelasan singkat kategori..."
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                disabled={savingCat}
                className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
              >
                {savingCat ? "Menambah..." : "+ Tambah Kategori"}
              </button>
            </form>

            <div className="space-y-2 border-t border-borderline pt-4">
              <p className="text-xs font-bold text-muted uppercase">
                Kategori Saat Ini
              </p>
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-borderline bg-sand/35 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-muted tabular-nums">
                      /{cat.slug} &bull; {cat.listingCount} domba
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    disabled={cat.listingCount > 0}
                    title={
                      cat.listingCount > 0
                        ? "Masih dipakai oleh domba"
                        : "Hapus kategori"
                    }
                    className="p-2 rounded-full text-red-500 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
