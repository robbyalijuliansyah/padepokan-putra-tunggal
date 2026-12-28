"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { showErrorAlert, showSuccessAlert } from "@/lib/alerts";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setDoneMsg(null);
    setDevResetUrl(null);

    try {
      const res = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = (await res.json()) as {
        message?: string;
        error?: string;
        devResetUrl?: string;
      };
      if (!res.ok) {
        await showErrorAlert(
          "Gagal Mengirim",
          data.error ?? "Permintaan reset kata sandi gagal."
        );
        return;
      }

      const msg =
        data.message ??
        "Jika email terdaftar, tautan reset kata sandi telah disiapkan.";
      setDoneMsg(msg);
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
      await showSuccessAlert("Permintaan Diproses", msg);
    } catch {
      await showErrorAlert("Koneksi Gagal", "Tidak dapat menghubungi server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {doneMsg && (
        <div className="rounded-xl border border-forest/30 bg-sage-soft px-3.5 py-3 text-xs font-medium text-forest-ink space-y-2.5">
          <p>{doneMsg}</p>
          {devResetUrl && (
            <Link
              href={devResetUrl}
              className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-hover transition-colors"
            >
              Lanjut Ganti Kata Sandi Sekarang
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor="forgot-email"
          className="block text-xs font-semibold text-ink mb-1.5"
        >
          Email Admin Terdaftar
        </label>
        <input
          id="forgot-email"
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

      <button
        type="submit"
        disabled={loading}
        suppressHydrationWarning
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
      >
        <Mail className="w-4 h-4" />
        {loading ? "Memproses..." : "Kirim Tautan Reset ke Email"}
      </button>

      <div className="text-center pt-1">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-ink hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Login
        </Link>
      </div>
    </form>
  );
}
