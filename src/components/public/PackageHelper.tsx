"use client";

import Link from "next/link";
import { Compass, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

const PACKAGES = [
  {
    id: "aqiqah-putra",
    title: "Aqiqah Anak Laki-laki",
    badge: "2 Ekor",
    desc: "Domba sehat cukup umur sesuai syariat untuk aqiqah putra.",
    serviceHint: "Bisa sekalian reservasi Jasa Sembelih & Perawatan.",
    serviceInterest: "sembelih",
    catalogHref: "/katalog?kategori=aqiqah-qurban&status=available",
    waMessage:
      "Assalamu'alaikum Admin Padepokan Putra Tunggal, saya ingin menanyakan stok domba untuk Aqiqah Anak Laki-laki (2 ekor) serta opsi Jasa Sembelih. Mohon info ketersediaan, harga, dan jadwalnya.",
  },
  {
    id: "aqiqah-putri",
    title: "Aqiqah Anak Perempuan",
    badge: "1 Ekor",
    desc: "Pilihan 1 ekor domba sehat siap potong untuk aqiqah putri.",
    serviceHint: "Bisa sekalian reservasi Jasa Sembelih & Perawatan.",
    serviceInterest: "sembelih",
    catalogHref: "/katalog?kategori=aqiqah-qurban&status=available",
    waMessage:
      "Assalamu'alaikum Admin Padepokan Putra Tunggal, saya ingin menanyakan stok domba untuk Aqiqah Anak Perempuan (1 ekor) serta opsi Jasa Sembelih. Mohon info ketersediaan, harga, dan jadwalnya.",
  },
  {
    id: "qurban",
    title: "Persiapan Qurban",
    badge: "Siap Pilih",
    desc: "Pejantan bobot mantap, cukup umur, siap antar dalam & luar kota.",
    serviceHint: "Tersedia pendampingan Jasa Pemeliharaan/Perawatan & Jasa Sembelih.",
    serviceInterest: "perawatan,sembelih",
    catalogHref: "/katalog?kategori=aqiqah-qurban&kelamin=Jantan&urut=bobot_desc",
    waMessage:
      "Assalamu'alaikum Admin Padepokan Putra Tunggal, saya ingin menanyakan stok domba untuk Qurban beserta opsi Jasa Pemeliharaan/Perawatan atau Jasa Sembelih. Mohon info bobot, harga, dan jadwalnya.",
  },
  {
    id: "breeding",
    title: "Breeding & Pembesaran",
    badge: "Ternak",
    desc: "Pejantan, indukan produktif, atau bakalan untuk pengembangan kandang.",
    serviceHint: "Dapat didampingi Jasa Pemeliharaan & Perawatan Ternak.",
    serviceInterest: "perawatan",
    catalogHref: "/katalog?kategori=breeding&status=available",
    waMessage:
      "Assalamu'alaikum Admin Padepokan Putra Tunggal, saya ingin konsultasi kebutuhan domba Breeding / Pembesaran serta Jasa Pemeliharaan & Perawatan Ternak.",
  },
];

export function PackageHelper() {
  async function handleQuickWa(message: string, serviceInterest: string) {
    const waUrl = buildWhatsAppUrl(message);
    try {
      await fetch("/api/cta-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: null,
          actionType: "wa_single",
          cityInput: null,
          serviceInterest,
        }),
      });
    } catch {
      // Lanjut ke WA
    }
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="mb-6 rounded-2xl border border-borderline bg-sand/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-gold shrink-0" />
          <h2 className="text-xs sm:text-sm font-bold text-forest-ink uppercase tracking-wide">
            Panduan Cepat Pilih Produk &amp; Jasa Pendamping
          </h2>
        </div>
        <Link
          href="/layanan"
          className="text-xs font-semibold text-forest-ink hover:underline"
        >
          Lihat Layanan Jasa &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PACKAGES.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-xl border border-borderline bg-surface p-3.5 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-ink">{pkg.title}</h3>
                <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-bold text-forest-ink shrink-0">
                  {pkg.badge}
                </span>
              </div>
              <p className="text-[11px] text-muted leading-relaxed">
                {pkg.desc}
              </p>
              <p className="text-[11px] text-forest-ink/90 leading-snug pt-0.5">
                {pkg.serviceHint}{" "}
                <Link href="/layanan" className="font-semibold underline">
                  Detail Jasa
                </Link>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={pkg.catalogHref}
                className="flex-1 text-center rounded-full border border-borderline bg-sand/40 px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
              >
                Filter Stok
              </Link>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => void handleQuickWa(pkg.waMessage, pkg.serviceInterest)}
                className="inline-flex items-center justify-center gap-1 rounded-full bg-forest px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-forest-hover transition-colors"
              >
                <MessageCircle className="w-3 h-3" />
                WA
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
