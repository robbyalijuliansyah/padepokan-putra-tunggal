"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";

const MIN_DURATION_MS = 2000;

interface PreloaderProps {
  logoUrl?: string;
  brandName?: string;
  subtitle?: string;
}

export function Preloader({
  logoUrl = "/images/logo.png",
  brandName = "Padepokan Putra Tunggal",
  subtitle = "Cipunagara, Subang",
}: PreloaderProps) {
  const pathname = usePathname();
  // Mulai tidak memblokir initial paint agar LCP / PageSpeed tetap instan
  const [visible, setVisible] = useState(false);
  const [cycle, setCycle] = useState(0);
  const startedAtRef = useRef<number>(0);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstMountRef = useRef(true);

  const scheduleHide = (startTime: number) => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, MIN_DURATION_MS - elapsed);
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, remaining);
  };

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  // Setiap klik tautan menu internal → tampilkan preloader min 2 detik
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      // Khusus navigasi menu internal (header, mobile nav, footer, atau internal route link)
      const isMenuLink = Boolean(
        anchor.closest("header") ||
          anchor.closest("nav") ||
          anchor.closest("footer") ||
          anchor.dataset.preloader === "true"
      );
      if (!isMenuLink) return;

      try {
        const nextUrl = new URL(anchor.href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;
        if (
          nextUrl.pathname === window.location.pathname &&
          nextUrl.search === window.location.search
        ) {
          return;
        }
        if (nextUrl.pathname.startsWith("/admin")) return;
      } catch {
        return;
      }

      startedAtRef.current = Date.now();
      setCycle((c) => c + 1);
      setVisible(true);
      scheduleHide(startedAtRef.current);
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, []);

  // Saat pathname selesai berganti, pastikan total durasi tetap minimal 2 detik
  useEffect(() => {
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }
    if (visible) {
      scheduleHide(startedAtRef.current);
    }
  }, [pathname, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`preloader-${cycle}`}
          role="status"
          aria-live="polite"
          aria-label="Memuat halaman..."
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-sand px-6"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <div className="relative">
              <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.15, 0.35] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -inset-3 rounded-full border-2 border-gold/60"
              />
              <Image
                src={logoUrl}
                alt={brandName}
                width={96}
                height={96}
                unoptimized={!logoUrl.startsWith("/images/")}
                className="relative rounded-full object-contain shadow-soft bg-surface"
              />
            </div>

            <div className="text-center space-y-1">
              <p className="font-display text-2xl text-forest-ink tracking-wide">
                {brandName}
              </p>
              <p className="text-[11px] font-semibold text-muted tracking-[0.2em] uppercase">
                {subtitle}
              </p>
            </div>

            <div className="w-44 h-1.5 rounded-full bg-borderline overflow-hidden mt-1">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-forest via-gold to-forest"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
