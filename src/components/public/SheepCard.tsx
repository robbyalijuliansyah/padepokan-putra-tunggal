"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Maximize2, MessageCircle, Plus } from "lucide-react";
import { motion } from "motion/react";
import type { PublicSheepCard } from "@/db/queries";
import { useCart } from "./CartProvider";
import { ImageLightbox } from "./ImageLightbox";
import { SpotlightCard } from "./MotionPrimitives";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  buildSingleSheepWaMessage,
  buildWhatsAppUrl,
  formatWeight,
} from "@/lib/utils";

interface SheepCardProps {
  item: PublicSheepCard;
}

export function SheepCard({ item }: SheepCardProps) {
  const { addItem, hasItem } = useCart();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const inCart = hasItem(item.id);
  const isSold = item.status === "sold";
  const imageSrc = item.primaryImageUrl || "/images/banner.png";

  function handleAddToCart() {
    if (isSold) return;
    addItem({
      id: item.id,
      code: item.code,
      title: item.title,
      slug: item.slug,
      weightKg: item.weightKg,
      breed: item.breed,
      imageUrl: item.primaryImageUrl,
    });
  }

  async function handleAskWa() {
    const message = buildSingleSheepWaMessage({
      code: item.code,
      title: item.title,
      weightKg: item.weightKg,
      slug: item.slug,
    });
    const waUrl = buildWhatsAppUrl(message);

    try {
      await fetch("/api/cta-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: item.id,
          actionType: "wa_single",
          cityInput: null,
        }),
      });
    } catch {
      // Lanjutkan ke WhatsApp walau pencatatan log gagal
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <SpotlightCard className="group rounded-2xl border border-borderline bg-surface shadow-card hover:shadow-soft hover:-translate-y-0.5 transition-all duration-300 h-full">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Lihat foto ${item.title}`}
          className="relative aspect-[4/3] w-full bg-sand overflow-hidden block text-left"
        >
          <Image
            src={imageSrc}
            alt={item.primaryImageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={!imageSrc.startsWith("/images/")}
            className="object-cover group-hover:scale-[1.04] transition-transform duration-500"
          />
          <div className="absolute top-3 left-3">
            <StatusBadge status={item.status} />
          </div>
          <span
            aria-hidden="true"
            className="absolute bottom-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-black/50 text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </span>
        </button>

        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between gap-2 text-xs text-muted mb-1">
            <span className="truncate">{item.categoryName}</span>
            <span className="font-semibold tabular-nums shrink-0">
              {item.code}
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-ink leading-snug mb-1.5">
            <Link
              href={`/katalog/${item.slug}`}
              className="hover:text-forest-ink line-clamp-2 transition-colors"
            >
              {item.title}
            </Link>
          </h3>

          <p className="text-xs text-muted tabular-nums mb-4">
            {item.breed} &bull; {formatWeight(item.weightKg)} &bull;{" "}
            {item.ageText}
          </p>

          <div className="mt-auto grid grid-cols-2 gap-2">
            <motion.button
              type="button"
              whileHover={isSold ? undefined : { y: -1 }}
              whileTap={isSold ? undefined : { scale: 0.96 }}
              onClick={handleAddToCart}
              disabled={isSold}
              className="inline-flex items-center justify-center gap-1 rounded-full border border-borderline bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-sage-soft hover:border-forest/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-surface"
            >
              {inCart ? (
                <>
                  <Check className="w-3.5 h-3.5 text-forest-ink" />
                  Di Keranjang
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  Keranjang
                </>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleAskWa}
              className="group/wa relative overflow-hidden inline-flex items-center justify-center gap-1 rounded-full bg-forest px-3 py-2 text-xs font-semibold text-white hover:bg-forest-hover transition-colors"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover/wa:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              <MessageCircle className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Tanya WA</span>
            </motion.button>
          </div>
        </div>
      </SpotlightCard>

      <ImageLightbox
        open={lightboxOpen}
        images={[
          {
            url: imageSrc,
            alt: item.primaryImageAlt,
            caption: `[${item.code}] ${item.title} — ${item.breed}, ${formatWeight(item.weightKg)}`,
          },
        ]}
        index={0}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={() => {}}
      />
    </>
  );
}
