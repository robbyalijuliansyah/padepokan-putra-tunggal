"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  variant?: "icon" | "sidebar";
  className?: string;
}

export function ThemeToggle({ variant = "icon", className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";

  if (variant === "sidebar") {
    return (
      <button
        type="button"
        suppressHydrationWarning
        onClick={toggleTheme}
        aria-label={isDark ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
        className={cn(
          "w-full inline-flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors",
          className
        )}
      >
        {isDark ? (
          <Sun className="w-4 h-4 shrink-0 text-gold" />
        ) : (
          <Moon className="w-4 h-4 shrink-0 text-forest-ink" />
        )}
        <span>{isDark ? "Mode Terang" : "Mode Gelap"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      suppressHydrationWarning
      onClick={toggleTheme}
      aria-label={isDark ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
      title={isDark ? "Mode Terang" : "Mode Gelap"}
      className={cn(
        "inline-flex items-center justify-center w-10 h-10 rounded-full text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors",
        className
      )}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-gold" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </button>
  );
}
