"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { buildServiceWaMessage, buildWhatsAppUrl } from "@/lib/utils";

interface ServiceCtaButtonProps {
  serviceTitle: string;
  serviceType: string;
  label?: string;
  className?: string;
}

export function ServiceCtaButton({
  serviceTitle,
  serviceType,
  label = "Jadwalkan / Tanya via WhatsApp",
  className,
}: ServiceCtaButtonProps) {
  const [sending, setSending] = useState(false);

  async function handleClick() {
    if (sending) return;
    setSending(true);

    const message = buildServiceWaMessage(serviceTitle);
    const waUrl = buildWhatsAppUrl(message);

    try {
      await fetch("/api/cta-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: null,
          actionType: "wa_service",
          cityInput: null,
          serviceInterest: serviceType,
        }),
      });
    } catch {
      // Tetap lanjutkan membuka WhatsApp agar konversi tidak terputus
    } finally {
      setSending(false);
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <button
      type="button"
      suppressHydrationWarning
      onClick={() => void handleClick()}
      disabled={sending}
      className={
        className ??
        "inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-hover transition-colors disabled:opacity-60"
      }
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span>{sending ? "Membuka WhatsApp..." : label}</span>
    </button>
  );
}
