"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

interface Spark {
  id: number;
  x: number;
  y: number;
}

/**
 * Efek cahaya lembut mengikuti kursor + percikan emas halus saat klik.
 * Aktif hanya di perangkat desktop (pointer: fine) dan menghormati prefers-reduced-motion.
 */
export function CursorLight() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [sparks, setSparks] = useState<Spark[]>([]);

  const rawX = useMotionValue(-300);
  const rawY = useMotionValue(-300);

  const glowX = useSpring(rawX, { stiffness: 220, damping: 28, mass: 0.5 });
  const glowY = useSpring(rawY, { stiffness: 220, damping: 28, mass: 0.5 });
  const coreX = useSpring(rawX, { stiffness: 520, damping: 36, mass: 0.25 });
  const coreY = useSpring(rawY, { stiffness: 520, damping: 36, mass: 0.25 });

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer || reducedMotion) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
    };

    const onLeave = () => setVisible(false);

    const onClick = (e: MouseEvent) => {
      const id = Date.now() + Math.random();
      setSparks((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => s.id !== id));
      }, 520);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onClick, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onClick);
    };
  }, [rawX, rawY]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {/* Cahaya ambient emas & pine lembut mengikuti kursor */}
      <motion.div
        style={{
          x: glowX,
          y: glowY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        className="fixed top-0 left-0 w-[340px] h-[340px] rounded-full"
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(216, 162, 78, 0.19) 0%, rgba(47, 111, 78, 0.11) 36%, rgba(47, 111, 78, 0) 70%)",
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
        transition={{ duration: 0.18 }}
        className="fixed top-0 left-0 w-7 h-7 rounded-full border border-gold/45 bg-gold/10 blur-[0.5px]"
      />

      {/* Percikan cahaya emas halus saat klik (ClickSpark) */}
      {sparks.map((spark) => (
        <div
          key={spark.id}
          style={{ left: spark.x, top: spark.y }}
          className="fixed -translate-x-1/2 -translate-y-1/2"
        >
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <motion.span
              key={deg}
              initial={{ opacity: 0.9, scaleX: 0.4, x: 0 }}
              animate={{ opacity: 0, scaleX: 1, x: 18 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              style={{
                transformOrigin: "left center",
                rotate: `${deg}deg`,
              }}
              className="absolute left-0 top-0 block w-3 h-[2px] rounded-full bg-gold"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
