"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock } from "lucide-react";
import { showErrorAlert, showSuccessAlert } from "@/lib/alerts";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as {
        error?: string;
        user?: { name?: string };
      };
      if (!res.ok) {
        const msg =
          data.error ?? "Login gagal. Periksa email dan password Anda.";
        setError(msg);
        await showErrorAlert("Login Gagal", msg);
        return;
      }

      const rawNext = searchParams.get("next") ?? "/admin";
      const safeNext =
        rawNext.startsWith("/admin") && !rawNext.startsWith("//")
          ? rawNext
          : "/admin";

      await showSuccessAlert(
        "Berhasil Masuk",
        `Selamat datang kembali, ${data.user?.name ?? "Admin"}.`
      );
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
      await showErrorAlert(
        "Koneksi Gagal",
        "Tidak dapat terhubung ke server. Coba lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500"
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="block text-xs font-semibold text-ink mb-1.5"
        >
          Email Admin
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="email"
          suppressHydrationWarning
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@padepokanputratunggal.local"
          className="w-full rounded-full border border-borderline bg-sand/30 px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold text-ink"
          >
            Password
          </label>
          <Link
            href="/admin/lupa-password"
            className="text-xs font-semibold text-forest-ink hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>

        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            suppressHydrationWarning
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
            className="w-full rounded-full border border-borderline bg-sand/30 pl-4 pr-11 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
          />
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? "Sembunyikan password" : "Tampilkan password"
            }
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full text-muted hover:text-ink hover:bg-sage-soft transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        suppressHydrationWarning
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
      >
        <Lock className="w-4 h-4" />
        {loading ? "Memverifikasi..." : "Masuk ke Panel Admin"}
      </button>
    </form>
  );
}
