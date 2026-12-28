"use client";

import { Check, MessageCircle, Plus } from "lucide-react";
import { useCart } from "./CartProvider";
import {
  buildSingleSheepWaMessage,
  buildWhatsAppUrl,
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
  const isSold = status === "sold";
  const inCart = hasItem(id);

  function handleAddToCart() {
    if (isSold) return;
    addItem({ id, code, title, slug, weightKg, breed, imageUrl });
  }

  async function handleAskWa() {
    const message = isSold
      ? [
          "Assalamu'alaikum Admin Padepokan Putra Tunggal,",
          "",
          `Saya melihat arsip domba [${code}] ${title} yang sudah terjual.`,
          "Apakah saat ini tersedia stok serupa yang siap dipilih?",
          "Terima kasih.",
        ].join("\n")
      : buildSingleSheepWaMessage({ code, title, weightKg, slug });

    const waUrl = buildWhatsAppUrl(message);

    try {
      await fetch("/api/cta-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: id,
          actionType: "wa_single",
          cityInput: null,
        }),
      });
    } catch {
      // Tetap lanjutkan ke WhatsApp
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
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
          onClick={handleAskWa}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          {isSold ? "Tanya Stok Serupa via WA" : "Tanya Harga via WA"}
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
