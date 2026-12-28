import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-sand flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-surface border border-borderline rounded-2xl p-8 text-center shadow-soft">
        <p className="text-sm font-semibold text-gold tracking-wide uppercase mb-2">
          Halaman Tidak Ditemukan
        </p>
        <h1 className="font-display text-4xl text-forest-ink mb-3">404</h1>
        <p className="text-muted text-sm leading-relaxed mb-6">
          Tautan yang Anda buka mungkin sudah berubah atau tidak tersedia.
          Silakan kembali ke beranda atau lihat katalog domba kami.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Ke Beranda
          </Link>
          <Link
            href="/katalog"
            className="inline-flex items-center rounded-full border border-borderline bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-sage-soft transition-colors"
          >
            Lihat Katalog
          </Link>
        </div>
      </div>
    </main>
  );
}
