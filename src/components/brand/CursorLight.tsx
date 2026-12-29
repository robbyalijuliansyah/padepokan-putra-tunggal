"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

interface Spark {
  id: number;
  x: number;
  y: number;
}

/**
 * Efek cahaya lembut mengikuti kursor (desktop) & sentuhan jari (HP/tablet)
 * + percikan emas halus saat klik / tap.
 * Menghormati prefers-reduced-motion dan memakai listener passive agar scroll HP tetap mulus.
 */
export function CursorLight() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rawX = useMotionValue(-300);
  const rawY = useMotionValue(-300);

  const glowX = useSpring(rawX, { stiffness: 220, damping: 28, mass: 0.5 });
  const glowY = useSpring(rawY, { stiffness: 220, damping: 28, mass: 0.5 });
  const coreX = useSpring(rawX, { stiffness: 520, damping: 36, mass: 0.25 });
  const coreY = useSpring(rawY, { stiffness: 520, damping: 36, mass: 0.25 });

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;
    setEnabled(true);

    const clearFadeTimer = () => {
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    };

    const emitSpark = (x: number, y: number) => {
      const id = Date.now() + Math.random();
      setSparks((prev) => [...prev.slice(-4), { id, x, y }]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => s.id !== id));
      }, 520);
    };

    // Desktop Mouse
    const onMouseMove = (e: MouseEvent) => {
      clearFadeTimer();
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
    };

    const onMouseLeave = () => {
      setVisible(false);
    };

    const onMouseDown = (e: MouseEvent) => {
      emitSpark(e.clientX, e.clientY);
    };

    // Mobile / Tablet Touch (passive: true agar scroll tidak pernah terganggu)
    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      clearFadeTimer();
      rawX.set(touch.clientX);
      rawY.set(touch.clientY);
      setVisible(true);
      emitSpark(touch.clientX, touch.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      clearFadeTimer();
      rawX.set(touch.clientX);
      rawY.set(touch.clientY);
      setVisible(true);
    };

    const onTouchEnd = () => {
      clearFadeTimer();
      fadeTimerRef.current = setTimeout(() => {
        setVisible(false);
      }, 650);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      clearFadeTimer();
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [rawX, rawY]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {/* Cahaya ambient emas & pine lembut mengikuti kursor / sentuhan */}
      <motion.div
        style={{
          x: glowX,
          y: glowY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.28 }}
        className="fixed top-0 left-0 w-[240px] h-[240px] sm:w-[340px] sm:h-[340px] rounded-full"
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(216, 162, 78, 0.24) 0%, rgba(47, 111, 78, 0.13) 38%, rgba(47, 111, 78, 0) 70%)",
          }}
        />
      </motion.div>

      {/* Titik halo cahaya inti halus */}
      <motion.div
        style={{
          x: coreX,
          y: coreY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{ opacity: visible ? 0.85 : 0 }}
        transition={{ duration: 0.2 }}
        className="fixed top-0 left-0 w-7 h-7 rounded-full border border-gold/50 bg-gold/15 blur-[0.5px]"
      />

      {/* Percikan cahaya emas halus saat klik / tap (ClickSpark) */}
      {sparks.map((spark) => (
        <div
          key={spark.id}
          style={{ left: spark.x, top: spark.y }}
          className="fixed -translate-x-1/2 -translate-y-1/2"
        >
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <motion.span
              key={deg}
              initial={{ opacity: 0.95, scaleX: 0.4, x: 0 }}
              animate={{ opacity: 0, scaleX: 1, x: 20 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              style={{
                transformOrigin: "left center",
                rotate: `${deg}deg`,
              }}
              className="absolute left-0 top-0 block w-3.5 h-[2px] rounded-full bg-gold"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
