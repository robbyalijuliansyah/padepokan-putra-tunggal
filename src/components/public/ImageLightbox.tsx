"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export interface LightboxImageItem {
  url: string;
  alt: string;
  caption?: string;
}

interface ImageLightboxProps {
  open: boolean;
  images: LightboxImageItem[];
  index: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function ImageLightbox({
  open,
  images,
  index,
  onClose,
  onChangeIndex,
}: ImageLightboxProps) {
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) {
        onChangeIndex((index + 1) % images.length);
      }
      if (e.key === "ArrowLeft" && images.length > 1) {
        onChangeIndex((index - 1 + images.length) % images.length);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, index, images.length, onClose, onChangeIndex]);

  if (typeof document === "undefined") return null;
  const active = images[index] ?? images[0];

  return createPortal(
    <AnimatePresence>
      {open && active && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto domba"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup foto"
            className="absolute top-4 right-4 z-20 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((index - 1 + images.length) % images.length);
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-3 sm:left-6 z-20 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((index + 1) % images.length);
                }}
                aria-label="Foto berikutnya"
                className="absolute right-3 sm:right-6 z-20 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full flex flex-col items-center gap-3"
          >
            <div className="relative w-full h-[65vh] sm:h-[74vh] rounded-2xl overflow-hidden bg-black/40 border border-white/10">
              <Image
                src={active.url}
                alt={active.alt}
                fill
                unoptimized
                className="object-contain"
              />
            </div>

            <div className="text-center max-w-xl px-4">
              <p className="text-sm font-medium text-white">
                {active.caption ?? active.alt}
              </p>
              {images.length > 1 && (
                <p className="text-xs text-white/70 tabular-nums mt-0.5">
                  {index + 1} / {images.length}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
