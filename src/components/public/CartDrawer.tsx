"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { SERVICE_INTEREST_OPTIONS } from "@/lib/service-defaults";
import { buildCartWaMessage, buildWhatsAppUrl, formatWeight } from "@/lib/utils";

export function CartDrawer() {
  const { items, isOpen, closeDrawer, removeItem, clearCart } = useCart();
  const [city, setCity] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  function toggleService(key: string) {
    setSelectedServices((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }

  async function handleCheckoutWa() {
    if (items.length === 0 || submitting) return;
    setSubmitting(true);

    const trimmedCity = city.trim();
    const serviceInterestValue =
      selectedServices.length > 0 ? selectedServices.join(",") : null;
    const message = buildCartWaMessage(items, trimmedCity, selectedServices);
    const waUrl = buildWhatsAppUrl(message);

    try {
      await fetch("/api/cta-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: null,
          actionType: "wa_cart",
          cityInput: trimmedCity || null,
          serviceInterest: serviceInterestValue,
        }),
      });
    } catch {
      // Tetap lanjutkan membuka WhatsApp agar konversi tidak terputus
    } finally {
      setSubmitting(false);
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Minat Domba"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={closeDrawer}
      />

      <aside className="relative z-10 w-full max-w-md bg-surface h-full flex flex-col border-l border-borderline shadow-soft">
        <div className="flex items-center justify-between px-5 py-4 border-b border-borderline">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-forest-ink" />
            <h2 className="font-bold text-ink text-base">
              Keranjang Minat{" "}
              <span className="tabular-nums text-muted font-medium">
                ({items.length})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Tutup keranjang"
            className="p-2 rounded-full text-muted hover:text-ink hover:bg-sage-soft transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingBag className="w-10 h-10 text-borderline mx-auto mb-3" />
              <p className="text-sm font-semibold text-ink mb-1">
                Keranjang minat masih kosong
              </p>
              <p className="text-xs text-muted mb-5">
                Pilih satu atau beberapa domba dari katalog untuk ditanyakan
                sekaligus via WhatsApp.
              </p>
              <Link
                href="/katalog"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
              >
                Lihat Katalog
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-2xl border border-borderline bg-sand/50 p-3"
              >
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-sand shrink-0 border border-borderline">
                  <Image
                    src={item.imageUrl || "/images/banner.png"}
                    alt={item.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-muted tabular-nums">
                    {item.code}
                  </p>
                  <Link
                    href={`/katalog/${item.slug}`}
                    onClick={closeDrawer}
                    className="text-sm font-semibold text-ink hover:text-forest-ink line-clamp-1"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-muted tabular-nums mt-0.5">
                    {item.breed} &bull; {formatWeight(item.weightKg)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Hapus ${item.title}`}
                  className="p-2 rounded-full text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-borderline p-5 space-y-3 bg-sand/30">
            <div>
              <label
                htmlFor="cart-city-input"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Kota Tujuan Pengiriman (opsional)
              </label>
              <input
                id="cart-city-input"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Contoh: Subang, Bandung, Serang (Banten)"
                maxLength={120}
                className="w-full rounded-full border border-borderline bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/40 focus:border-forest"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-ink">
                  Sekalian Layanan Jasa Tambahan{" "}
                  <span className="font-normal text-muted">(opsional)</span>
                </p>
                <Link
                  href="/layanan"
                  onClick={closeDrawer}
                  className="text-[11px] font-semibold text-forest-ink hover:underline"
                >
                  Detail Jasa
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {SERVICE_INTEREST_OPTIONS.map((opt) => {
                  const checked = selectedServices.includes(opt.key);
                  return (
                    <label
                      key={opt.key}
                      className="flex items-center gap-2 rounded-xl border border-borderline bg-surface px-3 py-2 text-xs font-medium text-ink cursor-pointer hover:border-forest/40 transition-colors"
                    >
                      <input
                        type="checkbox"
                        suppressHydrationWarning
                        checked={checked}
                        onChange={() => toggleService(opt.key)}
                        className="rounded border-borderline accent-forest w-3.5 h-3.5 shrink-0"
                      />
                      <span>{opt.shortLabel}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckoutWa}
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
            >
              <MessageCircle className="w-4 h-4" />
              {submitting ? "Menyiapkan pesan..." : "Tanyakan Semua via WA"}
            </button>

            <button
              type="button"
              onClick={clearCart}
              className="w-full text-xs font-medium text-muted hover:text-ink py-1 transition-colors"
            >
              Kosongkan keranjang
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
