"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { showErrorAlert, showSuccessAlert } from "@/lib/alerts";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-xs text-red-500 font-medium">
          Tautan reset tidak memuat token yang valid.
        </p>
        <Link
          href="/admin/lupa-password"
          className="inline-flex items-center justify-center rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
        >
          Minta Tautan Reset Baru
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      await showErrorAlert(
        "Tidak Cocok",
        "Konfirmasi kata sandi tidak sama dengan kata sandi baru."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        await showErrorAlert(
          "Reset Gagal",
          data.error ?? "Tautan reset tidak valid atau kedaluwarsa."
        );
        return;
      }

      await showSuccessAlert(
        "Kata Sandi Diperbarui",
        data.message ?? "Silakan login menggunakan kata sandi baru Anda."
      );
      router.push("/admin/login");
    } catch {
      await showErrorAlert("Koneksi Gagal", "Tidak dapat menghubungi server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="new-pw"
          className="block text-xs font-semibold text-ink mb-1.5"
        >
          Kata Sandi Baru (min. 6 karakter)
        </label>
        <div className="relative">
          <input
            id="new-pw"
            type={showPw ? "text" : "password"}
            required
            minLength={6}
            suppressHydrationWarning
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan kata sandi baru"
            className="w-full rounded-full border border-borderline bg-sand/30 pl-4 pr-11 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
          />
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setShowPw((p) => !p)}
            aria-label={showPw ? "Sembunyikan" : "Tampilkan"}
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full text-muted hover:text-ink hover:bg-sage-soft"
          >
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="confirm-pw"
          className="block text-xs font-semibold text-ink mb-1.5"
        >
          Ulangi Kata Sandi Baru
        </label>
        <input
          id="confirm-pw"
          type={showPw ? "text" : "password"}
          required
          minLength={6}
          suppressHydrationWarning
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Ulangi kata sandi baru"
          className="w-full rounded-full border border-borderline bg-sand/30 px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        suppressHydrationWarning
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
      >
        <KeyRound className="w-4 h-4" />
        {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
      </button>
    </form>
  );
}
