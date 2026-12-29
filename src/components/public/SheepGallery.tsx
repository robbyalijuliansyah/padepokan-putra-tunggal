"use client";

import { useState } from "react";
import Image from "next/image";
import { Maximize2 } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ImageLightbox } from "./ImageLightbox";
import type { SheepImage, SheepStatus } from "@/db/schema";
import { cn } from "@/lib/utils";

interface SheepGalleryProps {
  images: SheepImage[];
  status: SheepStatus;
}

export function SheepGallery({ images, status }: SheepGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const current = images[activeIndex] ?? images[0];

  const lightboxImages = images.map((img) => ({
    url: img.imageUrl,
    alt: img.altText,
    caption: img.altText,
  }));

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        aria-label="Perbesar foto domba"
        className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-borderline bg-sand block text-left"
      >
        <Image
          src={current.imageUrl}
          alt={current.altText}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          unoptimized={!current.imageUrl.startsWith("/images/")}
          priority
          fetchPriority="high"
          className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <StatusBadge status={status} />
        </div>
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 text-white px-3 py-1.5 text-xs font-medium backdrop-blur-sm opacity-90 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="w-3.5 h-3.5" />
          Perbesar
        </span>
      </button>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5">
          {images.map((img, idx) => (
            <button
              key={`${img.id}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Tampilkan foto ${idx + 1}: ${img.altText}`}
              className={cn(
                "relative aspect-square rounded-xl overflow-hidden border-2 bg-sand transition-colors",
                idx === activeIndex
                  ? "border-forest"
                  : "border-borderline hover:border-forest/50"
              )}
            >
              <Image
                src={img.imageUrl}
                alt={img.altText}
                fill
                sizes="120px"
                unoptimized={!img.imageUrl.startsWith("/images/")}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <ImageLightbox
        open={lightboxOpen}
        images={lightboxImages}
        index={activeIndex}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={setActiveIndex}
      />
    </div>
  );
}
