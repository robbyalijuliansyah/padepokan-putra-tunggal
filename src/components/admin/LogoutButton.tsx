"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { confirmLogoutDialog, showSuccessAlert } from "@/lib/alerts";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    const confirmed = await confirmLogoutDialog();
    if (!confirmed) return;

    setLoading(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      await showSuccessAlert("Berhasil Keluar", "Sesi admin telah diakhiri.");
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="w-full inline-flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-60"
    >
      <LogOut className="w-4 h-4 shrink-0" />
      <span>{loading ? "Keluar..." : "Keluar"}</span>
    </button>
  );
}
