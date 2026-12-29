"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, MessageCircle, Plus, Share2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { showToast } from "@/lib/alerts";
import { SERVICE_INTEREST_OPTIONS } from "@/lib/service-defaults";
import {
  buildSingleSheepWaMessage,
  buildWhatsAppUrl,
  formatWeight,
} from "@/lib/utils";
import type { SheepStatus } from "@/db/schema";

interface SheepDetailActionsProps {
  id: number;
  code: string;
  title: string;
  slug: string;
  weightKg: string;
  breed: string;
  status: SheepStatus;
  imageUrl: string | null;
}

export function SheepDetailActions({
  id,
  code,
  title,
  slug,
  weightKg,
  breed,
  status,
  imageUrl,
}: SheepDetailActionsProps) {
  const { addItem, hasItem } = useCart();
  const [copied, setCopied] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const isSold = status === "sold";
  const inCart = hasItem(id);

  function toggleService(key: string) {
    setSelectedServices((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      await showToast("Tautan domba berhasil disalin!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback jika clipboard diblokir
    }
  }

  function handleShareWa() {
    const shareText = `Cek domba ini di Padepokan Putra Tunggal:\n[${code}] ${title} (${breed}, ${formatWeight(weightKg)})\n${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function handleAddToCart() {
    if (isSold) return;
    addItem({ id, code, title, slug, weightKg, breed, imageUrl });
  }

  async function handleAskWa() {
    const serviceInterestValue =
      selectedServices.length > 0 ? selectedServices.join(",") : null;

    const message = isSold
      ? [
          "Assalamu'alaikum Admin Padepokan Putra Tunggal,",
          "",
          `Saya melihat arsip domba [${code}] ${title} yang sudah terjual.`,
          "Apakah saat ini tersedia stok serupa yang siap dipilih?",
          ...(selectedServices.length > 0
            ? [
                `Sekalian layanan jasa tambahan: ${selectedServices
                  .map((k) =>
                    k === "perawatan"
                      ? "Jasa Pemeliharaan/Perawatan"
                      : "Jasa Sembelih"
                  )
                  .join(", ")}.`,
              ]
            : []),
          "Terima kasih.",
        ].join("\n")
      : buildSingleSheepWaMessage(
          { code, title, weightKg, slug },
          selectedServices
        );

    const waUrl = buildWhatsAppUrl(message);

    try {
      await fetch("/api/cta-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: id,
          actionType: "wa_single",
          cityInput: null,
          serviceInterest: serviceInterestValue,
        }),
      });
    } catch {
      // Tetap lanjutkan ke WhatsApp
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-3">
      {/* Opsi Tambahan Layanan Jasa */}
      <div className="rounded-xl border border-borderline bg-sand/35 p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-ink">
            Sekalian Layanan Jasa Tambahan{" "}
            <span className="font-normal text-muted">(opsional)</span>
          </p>
          <Link
            href="/layanan"
            className="text-[11px] font-semibold text-forest-ink hover:underline shrink-0"
          >
            Info Jasa &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SERVICE_INTEREST_OPTIONS.map((opt) => {
            const checked = selectedServices.includes(opt.key);
            return (
              <label
                key={opt.key}
                className="flex items-center gap-2 rounded-lg border border-borderline bg-surface px-3 py-2 text-xs font-medium text-ink cursor-pointer hover:border-forest/40 transition-colors"
              >
                <input
                  type="checkbox"
                  suppressHydrationWarning
                  checked={checked}
                  onChange={() => toggleService(opt.key)}
                  className="rounded border-borderline accent-forest w-3.5 h-3.5 shrink-0"
                />
                <span className="leading-snug">{opt.shortLabel}</span>
              </label>
            );
          })}
        </div>
        <p className="text-[11px] text-muted">
          Pilihan yang dicentang otomatis masuk ke pesan WhatsApp untuk
          konfirmasi biaya &amp; jadwal.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          suppressHydrationWarning
          onClick={handleAddToCart}
          disabled={isSold}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-borderline bg-surface px-5 py-3 text-sm font-semibold text-ink hover:bg-sage-soft hover:border-forest/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-surface"
        >
          {inCart ? (
            <>
              <Check className="w-4 h-4 text-forest-ink" />
              Sudah di Keranjang
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              {isSold ? "Sudah Terjual" : "Tambah ke Keranjang"}
            </>
          )}
        </button>

        <button
          type="button"
          suppressHydrationWarning
          onClick={handleAskWa}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          {isSold ? "Tanya Stok Serupa via WA" : "Tanya Harga via WA"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          suppressHydrationWarning
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-sand/40 px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-forest-ink" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          {copied ? "Link Tersalin" : "Salin Link"}
        </button>

        <button
          type="button"
          suppressHydrationWarning
          onClick={handleShareWa}
          className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-sand/40 px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" />
          Bagikan ke Keluarga (WA)
        </button>
      </div>

      {isSold && (
        <p className="text-xs text-muted">
          Domba ini sudah terjual. Halaman tetap aktif sebagai arsip portofolio
          penjualan — tombol keranjang dinonaktifkan.
        </p>
      )}
    </div>
  );
}
