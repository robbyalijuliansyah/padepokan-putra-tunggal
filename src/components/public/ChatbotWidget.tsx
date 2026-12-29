"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  MessageCircle,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ChatRecommendation } from "@/lib/ai-chat";
import { buildWhatsAppUrl } from "@/lib/utils";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  recommendations?: ChatRecommendation[];
  links?: Array<{ label: string; href: string }>;
}

const QUICK_PROMPTS = [
  { label: "Stok Tersedia", prompt: "Domba apa saja yang tersedia saat ini?" },
  {
    label: "Jasa Perawatan",
    prompt: "Bagaimana layanan Jasa Pemeliharaan & Perawatan Ternak domba?",
  },
  {
    label: "Jasa Sembelih",
    prompt: "Apakah tersedia Jasa Sembelih domba dan bagaimana cara menjadwalkannya?",
  },
  { label: "Cari Pejantan", prompt: "Ada rekomendasi domba pejantan untuk breeding?" },
  { label: "Kirim Luar Kota", prompt: "Apakah bisa kirim domba ke luar kota?" },
  { label: "Opsi Pembayaran", prompt: "Bagaimana metode pembayaran dan DP?" },
  { label: "Lokasi & Maps", prompt: "Di mana alamat kandang dan lokasi Google Maps?" },
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "bot",
  text: "Assalamu'alaikum! Saya Asisten AI Padepokan Putra Tunggal. Tanyakan stok domba tersedia, Jasa Pemeliharaan/Perawatan Ternak, Jasa Sembelih, pengiriman luar kota, atau lokasi kandang.",
};

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [providerLabel, setProviderLabel] = useState("Terhubung Data Live");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading, open]);

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== "welcome")
      .slice(-8)
      .map((m) => ({
        role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        provider?: string;
        recommendations?: ChatRecommendation[];
        links?: Array<{ label: string; href: string }>;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            sender: "bot",
            text:
              data.error ??
              "Maaf, terjadi kendala sementara. Silakan klik tombol Lanjut Chat Admin di WhatsApp di bawah.",
          },
        ]);
        return;
      }

      if (data.provider === "gemini") setProviderLabel("AI Gemini • Stok Live");
      else if (data.provider === "groq") setProviderLabel("AI Llama • Stok Live");
      else if (data.provider === "neon-gateway")
        setProviderLabel("Neon AI • Stok Live");
      else if (data.provider === "openai") setProviderLabel("AI • Stok Live");
      else setProviderLabel("Asisten Pintar • Stok Live");

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text: data.reply ?? "",
          recommendations: data.recommendations,
          links: data.links,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text: "Koneksi terputus. Silakan coba lagi atau langsung hubungi admin kami melalui WhatsApp.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  function handleReset() {
    setMessages([INITIAL_MESSAGE]);
  }

  async function handleEscalationWa() {
    const lastUserQuestion = [...messages]
      .reverse()
      .find((m) => m.sender === "user")?.text;

    const waText = lastUserQuestion
      ? `Assalamu'alaikum Admin Padepokan Putra Tunggal, saya berasal dari Asisten AI website dan ingin bertanya lebih lanjut terkait: "${lastUserQuestion}"`
      : "Assalamu'alaikum Admin Padepokan Putra Tunggal, saya berasal dari Asisten AI website dan ingin menanyakan stok serta harga domba.";

    const waUrl = buildWhatsAppUrl(waText);

    try {
      await fetch("/api/cta-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: null,
          actionType: "wa_chatbot",
          cityInput: null,
        }),
      });
    } catch {
      // Tetap buka WhatsApp walau logging gagal
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="Asisten AI Padepokan Putra Tunggal"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-[calc(100vw-2rem)] max-w-[390px] rounded-2xl border border-borderline bg-surface shadow-soft overflow-hidden flex flex-col max-h-[78vh]"
          >
            {/* Header */}
            <div className="bg-forest px-4 py-3.5 flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/15 border border-gold/50 inline-flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-gold" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-tight truncate">
                    Asisten AI Padepokan
                  </p>
                  <p className="text-[11px] text-white/80 truncate flex items-center gap-1.5 mt-0.5">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-gold inline-block"
                    />
                    {providerLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={handleReset}
                  title="Mulai percakapan baru"
                  aria-label="Reset percakapan"
                  className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setOpen(false)}
                  aria-label="Tutup asisten chat"
                  className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Area Pesan */}
            <div
              ref={listRef}
              className="p-3.5 space-y-3 overflow-y-auto flex-1 bg-sand/45"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.sender === "user"
                      ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-forest text-white px-3.5 py-2.5 text-xs leading-relaxed shadow-sm"
                      : "mr-auto max-w-[92%] rounded-2xl rounded-bl-sm bg-surface border border-borderline text-ink px-3.5 py-2.5 text-xs leading-relaxed space-y-2.5 shadow-card"
                  }
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {/* Kartu Rekomendasi Domba Live */}
                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {msg.recommendations.map((rec) => (
                        <Link
                          key={rec.slug}
                          href={`/katalog/${rec.slug}`}
                          onClick={() => setOpen(false)}
                          className="block rounded-xl border border-borderline bg-sand/45 hover:bg-sage-soft/70 hover:border-forest/40 p-2.5 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-forest-ink tabular-nums">
                              {rec.code} &bull; {rec.status}
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-muted shrink-0" />
                          </div>
                          <p className="text-xs font-bold text-ink line-clamp-1 mt-0.5">
                            {rec.title}
                          </p>
                          <p className="text-[11px] text-muted tabular-nums">
                            {rec.summary}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Tautan Aksi */}
                  {msg.links && msg.links.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {msg.links.map((lk) =>
                        lk.href.startsWith("http") ? (
                          <a
                            key={lk.href}
                            href={lk.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-1 text-[11px] font-semibold text-forest-ink hover:bg-forest hover:text-white transition-colors"
                          >
                            {lk.label}
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        ) : (
                          <Link
                            key={lk.href}
                            href={lk.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-1 text-[11px] font-semibold text-forest-ink hover:bg-forest hover:text-white transition-colors"
                          >
                            {lk.label}
                          </Link>
                        )
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Indikator Mengetik */}
              {loading && (
                <div className="mr-auto rounded-2xl rounded-bl-sm bg-surface border border-borderline px-4 py-3 inline-flex items-center gap-1.5 shadow-card">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-ink animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-ink animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-ink animate-bounce" />
                </div>
              )}

              {/* Quick Prompts */}
              <div className="pt-1 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    suppressHydrationWarning
                    disabled={loading}
                    onClick={() => void sendQuestion(item.prompt)}
                    className="rounded-full border border-borderline bg-surface px-3 py-1.5 text-[11px] font-semibold text-forest-ink hover:bg-sage-soft hover:border-forest/40 transition-colors disabled:opacity-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Form Input + Eskalasi WA */}
            <div className="p-3 border-t border-borderline bg-surface space-y-2">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  suppressHydrationWarning
                  value={input}
                  disabled={loading}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Tanya stok, bobot, kirim luar kota..."
                  maxLength={500}
                  className="flex-1 min-w-0 rounded-full border border-borderline bg-sand/40 px-3.5 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-forest/35 focus:border-forest disabled:opacity-60"
                />
                <button
                  type="submit"
                  suppressHydrationWarning
                  disabled={loading || !input.trim()}
                  aria-label="Kirim pesan"
                  className="w-9 h-9 rounded-full bg-forest text-white inline-flex items-center justify-center hover:bg-forest-hover transition-colors shrink-0 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

              <button
                type="button"
                suppressHydrationWarning
                onClick={handleEscalationWa}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-sage-soft border border-forest/20 px-4 py-2 text-xs font-semibold text-forest-ink hover:bg-forest hover:text-white transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Lanjut Chat Admin di WhatsApp
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Tombol Launcher Melayang */}
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Tutup asisten AI" : "Buka asisten AI"}
        className="group relative inline-flex items-center gap-2 h-12 sm:h-14 px-4 sm:px-5 rounded-full bg-forest text-white border-2 border-gold shadow-soft hover:bg-forest-hover transition-all"
      >
        {open ? (
          <X className="w-5 h-5" />
        ) : (
          <>
            <span className="relative inline-flex">
              <MessageSquareText className="w-5 h-5" />
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-gold ring-2 ring-forest"
              />
            </span>
            <span className="hidden sm:inline text-xs font-bold tracking-wide">
              Tanya AI
            </span>
          </>
        )}
      </button>
    </div>
  );
}
