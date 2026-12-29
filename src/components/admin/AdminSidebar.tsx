"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  HeartHandshake,
  ListOrdered,
  Menu,
  MessageSquareQuote,
  Palette,
  ShieldCheck,
  UserCog,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { LogoutButton } from "./LogoutButton";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard KPI", icon: BarChart3 },
  { href: "/admin/domba", label: "Kelola Domba", icon: ListOrdered },
  { href: "/admin/layanan", label: "Layanan Jasa", icon: HeartHandshake },
  { href: "/admin/testimoni", label: "Testimoni & Kirim", icon: MessageSquareQuote },
  { href: "/admin/tampilan", label: "Tampilan Web", icon: Palette },
  { href: "/admin/akun", label: "Akun & Keamanan", icon: UserCog },
];

interface AdminSidebarProps {
  adminName: string;
  logoUrl?: string;
  brandName?: string;
}

export function AdminSidebar({
  adminName,
  logoUrl,
  brandName,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const initials = adminName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="px-4 py-3.5 border-b border-borderline flex items-center justify-between gap-2 shrink-0">
        <Link
          href="/admin"
          onClick={() => setDrawerOpen(false)}
          className="min-w-0"
        >
          <Logo
            size={32}
            logoUrl={logoUrl}
            brandName={brandName}
            textClassName="text-[13px] leading-snug whitespace-normal"
          />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Tutup menu admin"
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-muted hover:text-ink hover:bg-sage-soft transition-colors shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Admin Profile Card */}
      <div className="px-3.5 pt-3 shrink-0">
        <div className="rounded-xl border border-borderline bg-sand/50 px-3 py-2.5 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-forest text-white text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-gold/40">
            {initials || "AD"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-ink truncate">{adminName}</p>
            <p className="text-[10px] text-muted inline-flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-forest-ink shrink-0" />
              <span>Pengelola Utama</span>
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Navigasi admin"
        className="px-3.5 py-2.5 flex-1 space-y-0.5 overflow-y-auto no-scrollbar"
      >
        <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted">
          Menu Utama
        </p>
        {ADMIN_LINKS.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setDrawerOpen(false)}
              className={cn(
                "relative flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13px] font-semibold transition-all",
                active
                  ? "bg-sage-soft text-forest-ink shadow-card"
                  : "text-ink hover:bg-sand hover:text-forest-ink"
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r-full bg-gold"
                />
              )}
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{link.label}</span>
            </Link>
          );
        })}

        <div className="pt-2.5 mt-2.5 border-t border-borderline/70 space-y-0.5">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted">
            Tautan Cepat
          </p>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13px] font-semibold text-muted hover:bg-sand hover:text-forest-ink transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Lihat Situs Publik</span>
          </Link>
        </div>
      </nav>

      {/* Bottom Controls */}
      <div className="px-3 py-2.5 border-t border-borderline space-y-0.5 bg-sand/20 shrink-0">
        <ThemeToggle variant="sidebar" />
        <LogoutButton />
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Compact Fixed Top Bar (< md) */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 h-16 bg-surface/95 backdrop-blur-md border-b border-borderline px-4 flex items-center justify-between gap-2 shadow-sm">
        <Link href="/admin" className="min-w-0 flex items-center gap-2.5">
          <Logo
            size={32}
            logoUrl={logoUrl}
            brandName={brandName}
            textClassName="text-sm truncate max-w-[175px]"
          />
        </Link>

        <div className="flex items-center gap-1 shrink-0">
          <ThemeToggle className="w-9 h-9" />
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu navigasi admin"
            aria-expanded={drawerOpen}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-borderline bg-sand/40 text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Off-Canvas Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-surface border-r border-borderline shadow-soft z-10"
            >
              {SidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sticky Full-Height Sidebar (md+) */}
      <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-surface border-r border-borderline sticky top-0 h-screen">
        {SidebarContent}
      </aside>
    </>
  );
}
