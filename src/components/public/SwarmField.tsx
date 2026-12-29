"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface Particle {
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  hue: "gold" | "sage";
}

interface SwarmFieldProps {
  /** "hero" untuk latar hijau tua Hero; "subtle" untuk halaman konten, login, & dashboard (adaptif light/dark) */
  variant?: "hero" | "subtle";
  className?: string;
}

/**
 * Animasi Swarm Rebuild (partikel cahaya algoritmik yang menyusun formasi,
 * bereaksi halus saat kursor melintas, lalu menyusun ulang / rebuild ke posisi semula).
 */
export function SwarmField({
  variant = "hero",
  className,
}: SwarmFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let rafId = 0;
    let isVisible = true;
    let started = false;
    const pointer = { x: -9999, y: -9999, active: false };

    const initParticles = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const baseCount = variant === "hero" ? 48 : 34;
      const count = width < 640 ? Math.round(baseCount * 0.6) : baseCount;

      particles = Array.from({ length: count }, (_, idx) => {
        const t = idx / Math.max(1, count - 1);
        const wave = Math.sin(t * Math.PI * 2.4) * (height * 0.18);
        const homeX = t * width * 0.94 + width * 0.03;
        const homeY =
          height * 0.5 + wave + ((idx % 3) - 1) * (height * 0.16);

        return {
          x: Math.random() * width,
          y: Math.random() * height,
          homeX,
          homeY,
          vx: 0,
          vy: 0,
          size: idx % 4 === 0 ? 2.4 : 1.6,
          phase: Math.random() * Math.PI * 2,
          hue: idx % 3 === 0 ? "gold" : "sage",
        };
      });
    };

    const drawFrame = (time: number) => {
      if (document.hidden || !isVisible) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const sec = time * 0.001;
      const isDark = document.documentElement.classList.contains("dark");

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!reducedMotion) {
          const targetX = p.homeX + Math.cos(sec * 0.6 + p.phase) * 16;
          const targetY = p.homeY + Math.sin(sec * 0.75 + p.phase) * 14;

          p.vx += (targetX - p.x) * 0.018;
          p.vy += (targetY - p.y) * 0.018;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const radius = 120;
            if (distSq < radius * radius && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / radius) * 2.1;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.86;
          p.vy *= 0.86;
          p.x += p.vx;
          p.y += p.vy;
        } else {
          p.x = p.homeX;
          p.y = p.homeY;
        }
      }

      const linkDist = width < 640 ? 78 : 112;
      const lineScale = variant === "hero" ? 0.24 : isDark ? 0.2 : 0.16;

      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * lineScale;
            if (variant === "hero") {
              ctx.strokeStyle =
                a.hue === "gold"
                  ? `rgba(216, 162, 78, ${alpha.toFixed(3)})`
                  : `rgba(143, 209, 174, ${alpha.toFixed(3)})`;
            } else if (isDark) {
              ctx.strokeStyle =
                a.hue === "gold"
                  ? `rgba(216, 162, 78, ${alpha.toFixed(3)})`
                  : `rgba(143, 209, 174, ${alpha.toFixed(3)})`;
            } else {
              ctx.strokeStyle =
                a.hue === "gold"
                  ? `rgba(192, 138, 62, ${alpha.toFixed(3)})`
                  : `rgba(30, 70, 49, ${alpha.toFixed(3)})`;
            }
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (variant === "hero") {
          ctx.fillStyle =
            p.hue === "gold"
              ? "rgba(216, 162, 78, 0.85)"
              : "rgba(182, 230, 202, 0.72)";
        } else if (isDark) {
          ctx.fillStyle =
            p.hue === "gold"
              ? "rgba(216, 162, 78, 0.62)"
              : "rgba(143, 209, 174, 0.52)";
        } else {
          ctx.fillStyle =
            p.hue === "gold"
              ? "rgba(192, 138, 62, 0.55)"
              : "rgba(30, 70, 49, 0.42)";
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const startLoop = () => {
      if (started) return;
      started = true;
      initParticles();
      rafId = requestAnimationFrame(drawFrame);
    };

    const startTimer = window.setTimeout(startLoop, 180);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((e) => e.isIntersecting);
              if (isVisible && started && !rafId && !reducedMotion) {
                rafId = requestAnimationFrame(drawFrame);
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && isVisible && started && !rafId && !reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const ro = new ResizeObserver(() => {
      if (started) initParticles();
    });
    ro.observe(canvas);

    const updatePointerFromCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        pointer.x = clientX - rect.left;
        pointer.y = clientY - rect.top;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerMove = (e: MouseEvent) => {
      updatePointerFromCoords(e.clientX, e.clientY);
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onTouchUpdate = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      updatePointerFromCoords(touch.clientX, touch.clientY);
    };
    const onTouchEnd = () => {
      pointer.active = false;
    };

    window.addEventListener("mousemove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("touchstart", onTouchUpdate, { passive: true });
    window.addEventListener("touchmove", onTouchUpdate, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      window.clearTimeout(startTimer);
      cancelAnimationFrame(rafId);
      io?.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("mousemove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("touchstart", onTouchUpdate);
      window.removeEventListener("touchmove", onTouchUpdate);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 w-full h-full",
        variant === "hero" ? "opacity-85" : "opacity-75",
        className
      )}
    />
  );
}
