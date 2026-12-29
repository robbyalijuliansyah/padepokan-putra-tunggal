"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PublicSheepCard } from "@/db/queries";
import { SheepCard } from "./SheepCard";
import { cn } from "@/lib/utils";

interface SheepCarouselProps {
  items: PublicSheepCard[];
  intervalMs?: number;
}

/**
 * Carousel otomatis berbasis CSS transform (tanpa overflow-x-auto / scroll-snap)
 * sehingga tidak pernah memicu compositor NotifyScroll yang membatalkan LCP di Chrome/PageSpeed.
 */
export function SheepCarousel({
  items,
  intervalMs = 4000,
}: SheepCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const updateVisible = () => {
      const w = window.innerWidth;
      if (w < 640) setVisibleCount(1);
      else if (w < 1024) setVisibleCount(2);
      else setVisibleCount(3);
    };
    updateVisible();
    window.addEventListener("resize", updateVisible, { passive: true });
    return () => window.removeEventListener("resize", updateVisible);
  }, []);

  const maxIndex = Math.max(0, items.length - visibleCount);
  const clampedIndex = Math.min(activeIndex, maxIndex);

  const handleNext = useCallback(() => {
    if (maxIndex <= 0) return;
    setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const handlePrev = useCallback(() => {
    if (maxIndex <= 0) return;
    setActiveIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  useEffect(() => {
    if (maxIndex <= 0 || isPaused) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        handleNext();
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [maxIndex, isPaused, intervalMs, handleNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;
    if (startX !== null && endX !== null) {
      const diff = startX - endX;
      if (diff > 40) handleNext();
      else if (diff < -40) handlePrev();
    }
    setIsPaused(false);
  };

  const pageCount = maxIndex + 1;
  const shiftPercent = (clampedIndex * 100) / visibleCount;

  return (
    <div
      className="space-y-4 mt-2"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="relative">
        {maxIndex > 0 && (
          <>
            <button
              type="button"
              suppressHydrationWarning
              onClick={handlePrev}
              aria-label="Geser ke kiri"
              className="absolute left-2 sm:-left-3 top-[38%] -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 rounded-full border border-borderline bg-surface/90 backdrop-blur-sm text-ink shadow-soft hover:bg-forest hover:text-white hover:border-forest transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              suppressHydrationWarning
              onClick={handleNext}
              aria-label="Geser ke kanan"
              className="absolute right-2 sm:-right-3 top-[38%] -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 rounded-full border border-borderline bg-surface/90 backdrop-blur-sm text-ink shadow-soft hover:bg-forest hover:text-white hover:border-forest transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Viewport klip murni tanpa scroll container */}
        <div className="overflow-hidden pb-2">
          <div
            className="flex transition-transform duration-500 ease-out will-change-transform -mx-2.5"
            style={{
              transform: `translate3d(-${shiftPercent}%, 0, 0)`,
            }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                className="shrink-0 w-full sm:w-1/2 lg:w-1/3 px-2.5"
              >
                <SheepCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Indikator Titik — aksesibel dengan target sentuh nyaman */}
      {pageCount > 1 && (
        <div
          className="flex items-center justify-center gap-0.5 pt-1"
          aria-label="Navigasi slide stok domba"
        >
          {Array.from({ length: pageCount }, (_, idx) => (
            <button
              key={idx}
              type="button"
              suppressHydrationWarning
              aria-current={idx === clampedIndex ? "true" : undefined}
              aria-label={`Tampilkan slide ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className="p-2 inline-flex items-center justify-center"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all duration-300",
                  idx === clampedIndex
                    ? "w-7 bg-forest"
                    : "w-2 bg-borderline hover:bg-gold"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
