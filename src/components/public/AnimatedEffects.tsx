"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Teks judul yang menyusun ulang (Swarm Rebuild / SplitText style) kata demi kata.
 */
export function SwarmSplitText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const words = text.split(" ");

  return (
    <h1 className={className} aria-label={text}>
      {words.map((word, idx) => {
        // Variasi arah awal agar kata terlihat berkumpul / swarm rebuild
        const offsetX = idx % 2 === 0 ? -12 : 12;
        const offsetY = idx % 3 === 0 ? 18 : 12;
        return (
          <motion.span
            key={`${word}-${idx}`}
            initial={{
              opacity: 0,
              x: offsetX,
              y: offsetY,
              filter: "blur(5px)",
            }}
            animate={{
              opacity: 1,
              x: 0,
              y: 0,
              filter: "blur(0px)",
            }}
            transition={{
              duration: 0.55,
              delay: 0.06 * idx,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block mr-[0.26em] last:mr-0"
          >
            {word}
          </motion.span>
        );
      })}
    </h1>
  );
}

/**
 * Efek kilau cahaya hangat bergaya React Bits ShinyText.
 */
export function ShinyText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "animate-shiny-text bg-gradient-to-r from-white/85 via-[#f3d18d] to-white/85 bg-clip-text text-transparent",
        className
      )}
    >
      {children}
    </span>
  );
}

interface MagneticLinkButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Tombol CTA magnetik halus + sapuan cahaya sheen saat hover.
 */
export function MagneticLinkButton({
  href,
  children,
  className,
}: MagneticLinkButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * 0.14);
    rawY.set(dy * 0.18);
  }

  function handleLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileTap={{ scale: 0.97 }}
      className="inline-block"
    >
      <Link
        href={href}
        className={cn(
          "group relative overflow-hidden inline-flex items-center gap-2 rounded-full transition-all",
          className
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
        <span className="relative z-10 inline-flex items-center gap-2">
          {children}
        </span>
      </Link>
    </motion.div>
  );
}

const TICKER_ITEMS = [
  "Domba Priangan & Garut Pilihan",
  "Jasa Pemeliharaan & Perawatan Ternak",
  "Jasa Sembelih Domba Terjadwal",
  "Kandang Cipunagara, Subang",
  "Melayani Pengiriman Dalam & Luar Kota",
  "Pembayaran COD • Transfer Bank • DANA",
  "Breeding • Pembesaran • Aqiqah & Qurban",
  "Reservasi & Konsultasi Langsung via WhatsApp",
];

/**
 * Strip marquee bergerak halus dengan jeda otomatis saat kursor diarahkan.
 */
export function FarmTicker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div
      aria-label="Keunggulan layanan Padepokan Putra Tunggal"
      className="w-full overflow-hidden border-b border-borderline bg-surface/85 backdrop-blur-sm py-3"
    >
      <div className="animate-marquee items-center gap-8 text-xs sm:text-sm font-semibold text-forest-ink">
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-8 whitespace-nowrap"
          >
            <span>{item}</span>
            <span aria-hidden="true" className="text-gold text-[10px]">
              &#9670;
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
