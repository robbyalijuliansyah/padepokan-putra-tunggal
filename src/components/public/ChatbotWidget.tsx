"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, MessageSquareText, Send, X } from "lucide-react";
import {
  CHATBOT_QUICK_REPLIES,
  matchChatbotReply,
  type QuickReplyItem,
} from "@/lib/chatbot-rules";
import { buildWhatsAppUrl } from "@/lib/utils";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  link?: { label: string; href: string };
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "bot",
  text: "Assalamu'alaikum. Ada yang bisa kami bantu seputar lokasi kandang, pengiriman luar kota, opsi pembayaran, atau cek stok domba?",
};

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);

  function pushReply(userText: string, reply: QuickReplyItem) {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: userText },
      {
        id: `b-${Date.now() + 1}`,
        sender: "bot",
        text: reply.answer,
        link: reply.link,
      },
    ]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    pushReply(trimmed, matchChatbotReply(trimmed));
    setInput("");
  }

  async function handleEscalationWa() {
    const waUrl = buildWhatsAppUrl(
      "Assalamu'alaikum Admin Padepokan Putra Tunggal, saya berasal dari asisten chat di website dan ingin bertanya lebih lanjut mengenai stok dan harga domba."
    );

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
      // Tetap buka WhatsApp jika logging gagal
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Asisten chat Padepokan Putra Tunggal"
          className="w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-borderline bg-surface shadow-soft overflow-hidden flex flex-col max-h-[75vh]"
        >
          <div className="bg-forest px-4 py-3 flex items-center justify-between gap-2 text-white">
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight truncate">
                Asisten Padepokan
              </p>
              <p className="text-[11px] text-white/80 truncate">
                Info lokasi, pengiriman &amp; pembayaran
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup asisten chat"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5 overflow-y-auto flex-1 bg-sand/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.sender === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-forest text-white px-3.5 py-2 text-xs leading-relaxed"
                    : "mr-auto max-w-[90%] rounded-2xl rounded-bl-sm bg-surface border border-borderline text-ink px-3.5 py-2.5 text-xs leading-relaxed space-y-2"
                }
              >
                <p>{msg.text}</p>
                {msg.link && (
                  <Link
                    href={msg.link.href}
                    onClick={() => setOpen(false)}
                    className="inline-block font-semibold text-forest-ink underline underline-offset-2"
                  >
                    {msg.link.label}
                  </Link>
                )}
              </div>
            ))}

            <div className="pt-1 flex flex-wrap gap-1.5">
              {CHATBOT_QUICK_REPLIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => pushReply(item.label, item)}
                  className="rounded-full border border-borderline bg-surface px-3 py-1.5 text-[11px] font-semibold text-forest-ink hover:bg-sage-soft transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 border-t border-borderline bg-surface space-y-2">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tulis pertanyaan singkat..."
                maxLength={120}
                className="flex-1 min-w-0 rounded-full border border-borderline bg-sand/40 px-3.5 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
              />
              <button
                type="submit"
                aria-label="Kirim pertanyaan"
                className="w-9 h-9 rounded-full bg-sage-soft text-forest-ink inline-flex items-center justify-center hover:bg-forest hover:text-white transition-colors shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <button
              type="button"
              onClick={handleEscalationWa}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-hover transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Lanjut Chat Admin di WhatsApp
            </button>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Tutup bantuan chat" : "Buka bantuan chat"}
        className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-forest text-white border-2 border-gold shadow-soft inline-flex items-center justify-center hover:bg-forest-hover transition-colors"
      >
        {open ? (
          <X className="w-5 h-5" />
        ) : (
          <MessageSquareText className="w-5 h-5" />
        )}
      </button>
    </div>
  );
}
