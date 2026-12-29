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
 * Animasi Swarm Rebuild yang hemat CPU/GPU (30fps throttled, batched Canvas paths,
 * otomatis berhenti saat di luar viewport, & ditunda hingga initial paint selesai).
 */
export function SwarmField({
  variant = "hero",
  className,
}: SwarmFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let rafId = 0;
    let lastFrameTime = 0;
    let isVisible = true;
    let started = false;
    const pointer = { x: -9999, y: -9999, active: false };

    const initParticles = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const isMobile = width < 640;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const baseCount = variant === "hero" ? 32 : 22;
      const count = isMobile ? Math.min(16, Math.round(baseCount * 0.55)) : baseCount;

      particles = Array.from({ length: count }, (_, idx) => {
        const t = idx / Math.max(1, count - 1);
        const wave = Math.sin(t * Math.PI * 2.4) * (height * 0.18);
        const homeX = t * width * 0.94 + width * 0.03;
        const homeY =
          height * 0.5 + wave + ((idx % 3) - 1) * (height * 0.16);

        return {
          x: homeX + ((idx % 5) - 2) * 14,
          y: homeY + ((idx % 3) - 1) * 12,
          homeX,
          homeY,
          vx: 0,
          vy: 0,
          size: idx % 4 === 0 ? 2.2 : 1.5,
          phase: (idx * 0.7) % (Math.PI * 2),
          hue: idx % 3 === 0 ? "gold" : "sage",
        };
      });
    };

    const drawFrame = (time: number) => {
      if (document.hidden || !isVisible) {
        rafId = 0;
        return;
      }

      // Batasi ke ~30 FPS agar hemat baterai & main-thread mobile
      if (!reducedMotion && time - lastFrameTime < 33) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      lastFrameTime = time;

      ctx.clearRect(0, 0, width, height);
      const sec = time * 0.001;
      const isDark = document.documentElement.classList.contains("dark");

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!reducedMotion) {
          const targetX = p.homeX + Math.cos(sec * 0.55 + p.phase) * 14;
          const targetY = p.homeY + Math.sin(sec * 0.7 + p.phase) * 12;

          p.vx += (targetX - p.x) * 0.022;
          p.vy += (targetY - p.y) * 0.022;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 14400 && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / 120) * 2.0;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.85;
          p.vy *= 0.85;
          p.x += p.vx;
          p.y += p.vy;
        } else {
          p.x = p.homeX;
          p.y = p.homeY;
        }
      }

      // Batch stroke per warna (hanya 2 draw calls per frame, bukan ratusan)
      const linkDist = width < 640 ? 84 : 114;
      const linkDistSq = linkDist * linkDist;
      const goldAlpha = variant === "hero" ? 0.16 : isDark ? 0.14 : 0.12;
      const sageAlpha = variant === "hero" ? 0.14 : isDark ? 0.12 : 0.1;

      ctx.lineWidth = 0.85;

      ctx.beginPath();
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        if (a.hue !== "gold") continue;
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy < linkDistSq) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.strokeStyle =
        variant === "hero" || isDark
          ? `rgba(216, 162, 78, ${goldAlpha})`
          : `rgba(192, 138, 62, ${goldAlpha})`;
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        if (a.hue !== "sage") continue;
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy < linkDistSq) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.strokeStyle =
        variant === "hero" || isDark
          ? `rgba(143, 209, 174, ${sageAlpha})`
          : `rgba(30, 70, 49, ${sageAlpha})`;
      ctx.stroke();

      // Batch dots per warna (hanya 2 fill calls)
      ctx.beginPath();
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (p.hue !== "gold") continue;
        ctx.moveTo(p.x + p.size, p.y);
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      }
      ctx.fillStyle =
        variant === "hero"
          ? "rgba(216, 162, 78, 0.85)"
          : isDark
            ? "rgba(216, 162, 78, 0.62)"
            : "rgba(192, 138, 62, 0.55)";
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (p.hue !== "sage") continue;
        ctx.moveTo(p.x + p.size, p.y);
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      }
      ctx.fillStyle =
        variant === "hero"
          ? "rgba(182, 230, 202, 0.72)"
          : isDark
            ? "rgba(143, 209, 174, 0.52)"
            : "rgba(30, 70, 49, 0.42)";
      ctx.fill();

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

    // Tunda start di mobile agar Hero LCP & hydration selesai dulu dengan TBT minimal
    const delayMs = window.innerWidth < 640 ? 900 : 280;
    const startTimer = window.setTimeout(startLoop, delayMs);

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
