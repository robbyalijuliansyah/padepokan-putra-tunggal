"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { LoginLog } from "@/db/schema";
import { showErrorAlert, showSuccessAlert } from "@/lib/alerts";

interface AdminAccountManagerProps {
  initialName: string;
  initialEmail: string;
  loginLogs: LoginLog[];
}

const inputCls =
  "w-full rounded-xl border border-borderline bg-sand/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/40 focus:border-forest";

export function AdminAccountManager({
  initialName,
  initialEmail,
  loginLogs,
}: AdminAccountManagerProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          currentPassword,
          newPassword: newPassword.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        await showErrorAlert(
          "Gagal Menyimpan",
          data.error ?? "Periksa kembali password saat ini."
        );
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      await showSuccessAlert(
        "Akun Diperbarui",
        "Profil dan/atau kata sandi admin berhasil diperbarui."
      );
      router.refresh();
    } catch {
      await showErrorAlert("Koneksi Gagal", "Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card space-y-4"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-forest-ink" />
          <h2 className="text-base font-bold text-ink">
            Profil &amp; Ganti Kata Sandi
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Nama Pengelola
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Email Login Admin
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Kata Sandi Saat Ini (wajib untuk konfirmasi)
            </label>
            <div className="relative">
              <input
                required
                type={showPw ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan password sekarang"
                className={`${inputCls} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                aria-label={showPw ? "Sembunyikan" : "Tampilkan"}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-muted hover:text-ink"
              >
                {showPw ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Kata Sandi Baru (opsional, min. 6 karakter)
            </label>
            <input
              type={showPw ? "text" : "password"}
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Kosongkan jika tidak ganti password"
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Perubahan Akun"}
          </button>
        </div>
      </form>

      {/* Riwayat Aktivitas Login */}
      <div className="rounded-2xl border border-borderline bg-surface p-5 sm:p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-forest-ink" />
          <h2 className="text-base font-bold text-ink">
            Riwayat Login Terakhir
          </h2>
        </div>

        {loginLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-borderline text-xs text-muted uppercase">
                  <th className="py-2.5 pr-4">Waktu</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline/70">
                {loginLogs.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 pr-4 text-xs text-muted whitespace-nowrap tabular-nums">
                      {new Date(row.createdAt).toLocaleString("id-ID", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-medium text-ink">
                      {row.email}
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      {row.success ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest-ink">
                          <CheckCircle2 className="w-3 h-3" /> Berhasil
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-red-500">
                          <ShieldAlert className="w-3 h-3" /> Gagal
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-xs text-muted tabular-nums">
                      {row.ipAddress}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Belum ada riwayat login yang tercatat sejak fitur audit aktif.
          </p>
        )}
      </div>
    </div>
  );
}
