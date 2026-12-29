"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { useCart } from "./CartProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/layanan", label: "Layanan Jasa" },
  { href: "/tentang", label: "Tentang" },
  { href: "/kontak", label: "Kontak" },
];

interface NavbarProps {
  logoUrl?: string;
  brandName?: string;
}

export function Navbar({ logoUrl, brandName }: NavbarProps) {
  const pathname = usePathname();
  const { items, openDrawer } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-surface/95 backdrop-blur-md border-b border-borderline shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="min-w-0 shrink">
            <Logo
              size={34}
              logoUrl={logoUrl}
              brandName={brandName}
              textClassName="hidden min-[440px]:inline text-sm sm:text-base truncate max-w-[180px] lg:max-w-none"
            />
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap",
                  isActive(link.href)
                    ? "bg-sage-soft text-forest-ink"
                    : "text-ink hover:bg-sand hover:text-forest-ink"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
            <ThemeToggle className="w-9 h-9 sm:w-10 sm:h-10" />

            <Link
              href="/katalog#cari"
              aria-label="Cari domba di katalog"
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            <button
              type="button"
              suppressHydrationWarning
              onClick={openDrawer}
              aria-label={`Buka keranjang minat, ${items.length} item`}
              className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              {items.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-forest text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {items.length}
                </span>
              )}
            </button>

            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-30 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            />
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Navigasi seluler"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-16 inset-x-0 bg-surface border-b border-borderline shadow-soft px-4 py-4 space-y-1.5 max-h-[calc(100vh-4rem)] overflow-y-auto"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "block rounded-2xl px-4 py-3 text-sm font-semibold transition-colors",
                    isActive(link.href)
                      ? "bg-sage-soft text-forest-ink"
                      : "text-ink hover:bg-sand"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-borderline px-2 flex items-center justify-between text-xs text-muted">
                <span className="truncate font-medium">
                  {brandName || "Padepokan Putra Tunggal"}
                </span>
                <span className="tabular-nums shrink-0">Cipunagara, Subang</span>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
