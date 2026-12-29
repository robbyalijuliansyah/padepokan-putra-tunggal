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

export function SheepCarousel({
  items,
  intervalMs = 4000,
}: SheepCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const getStepWidth = useCallback(() => {
    const track = trackRef.current;
    if (!track || !track.firstElementChild) return 0;
    const first = track.firstElementChild as HTMLElement;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap || "20") || 20;
    return first.offsetWidth + gap;
  }, []);

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || items.length === 0) return;
      const step = getStepWidth();
      if (step <= 0) return;
      const safeIndex = ((index % items.length) + items.length) % items.length;
      track.scrollTo({
        left: safeIndex * step,
        behavior: "smooth",
      });
      setActiveIndex(safeIndex);
    },
    [getStepWidth, items.length]
  );

  const handleNext = useCallback(() => {
    const track = trackRef.current;
    if (!track || items.length <= 1) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 8) {
      scrollToIndex(0);
      return;
    }
    const step = getStepWidth();
    if (step <= 0) return;
    const nextIdx = Math.min(
      items.length - 1,
      Math.round(track.scrollLeft / step) + 1
    );
    scrollToIndex(nextIdx);
  }, [getStepWidth, items.length, scrollToIndex]);

  const handlePrev = useCallback(() => {
    const track = trackRef.current;
    if (!track || items.length <= 1) return;
    if (track.scrollLeft <= 8) {
      const maxScroll = track.scrollWidth - track.clientWidth;
      track.scrollTo({ left: maxScroll, behavior: "smooth" });
      setActiveIndex(items.length - 1);
      return;
    }
    const step = getStepWidth();
    if (step <= 0) return;
    const prevIdx = Math.max(0, Math.round(track.scrollLeft / step) - 1);
    scrollToIndex(prevIdx);
  }, [getStepWidth, items.length, scrollToIndex]);

  const handleScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const step = getStepWidth();
    if (step <= 0) return;
    const idx = Math.round(track.scrollLeft / step);
    setActiveIndex(Math.min(items.length - 1, Math.max(0, idx)));
  }, [getStepWidth, items.length]);

  useEffect(() => {
    if (items.length <= 1 || isPaused) return;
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
  }, [items.length, isPaused, intervalMs, handleNext]);

  return (
    <div
      className="space-y-4 mt-2"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="relative">
        {items.length > 1 && (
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

        {/* Track Kartu Carousel */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth pb-2 -mx-1 px-1"
        >
          {items.map((item) => (
            <div
              key={item.id}
              className="shrink-0 snap-start w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)]"
            >
              <SheepCard item={item} />
            </div>
          ))}
        </div>
      </div>

      {/* Indikator Titik — aksesibel dengan target sentuh nyaman */}
      {items.length > 1 && (
        <div
          className="flex items-center justify-center gap-0.5 pt-1"
          aria-label="Navigasi slide stok domba"
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              suppressHydrationWarning
              aria-current={idx === activeIndex ? "true" : undefined}
              aria-label={`Tampilkan ${item.title}`}
              onClick={() => scrollToIndex(idx)}
              className="p-2 inline-flex items-center justify-center"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all duration-300",
                  idx === activeIndex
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
