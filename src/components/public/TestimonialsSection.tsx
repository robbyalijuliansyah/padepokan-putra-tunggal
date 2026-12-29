"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Maximize2, Quote, ShieldCheck } from "lucide-react";
import type { Testimonial } from "@/db/schema";
import { ImageLightbox } from "./ImageLightbox";

interface TestimonialsSectionProps {
  items: Testimonial[];
}

export function TestimonialsSection({ items }: TestimonialsSectionProps) {
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    caption: string;
  } | null>(null);

  if (items.length === 0) return null;

  return (
    <section className="rounded-2xl border border-borderline bg-surface p-5 sm:p-8 shadow-soft">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-borderline">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-gold-ink mb-1">
            Kepercayaan Pembeli
          </p>
          <h2 className="font-display text-2xl sm:text-3xl text-forest-ink tracking-tight">
            Testimoni &amp; Bukti Pengiriman
          </h2>
          <p className="text-sm text-muted mt-1">
            Pengalaman pelanggan yang sudah memesan domba dari kandang
            Cipunagara, baik ambil langsung maupun kirim ke luar kota.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3.5 py-1.5 text-xs font-semibold text-forest-ink self-start sm:self-auto shrink-0">
          <ShieldCheck className="w-4 h-4 text-gold" />
          Pengiriman Terdokumentasi
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-borderline bg-sand/40 overflow-hidden flex flex-col justify-between shadow-card hover:border-forest/35 transition-colors"
          >
            {item.imageUrl && (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() =>
                  setLightboxImage({
                    url: item.imageUrl ?? "",
                    caption: `${item.buyerName} (${item.city}) — ${item.quote}`,
                  })
                }
                aria-label={`Lihat dokumentasi dari ${item.buyerName}`}
                className="group relative aspect-[16/10] w-full bg-sand overflow-hidden block text-left"
              >
                <Image
                  src={item.imageUrl}
                  alt={`Bukti pengiriman domba untuk ${item.buyerName} di ${item.city}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  unoptimized={!item.imageUrl.startsWith("/images/")}
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-black/55 text-white backdrop-blur-sm">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              </button>
            )}

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <Quote className="w-5 h-5 text-gold/80" />
                <p className="text-xs sm:text-sm text-ink leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-borderline/70 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-forest-ink">
                    {item.buyerName}
                  </p>
                  <p className="text-[11px] text-muted inline-flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-gold shrink-0" />
                    {item.city}
                  </p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ImageLightbox
        open={Boolean(lightboxImage)}
        images={
          lightboxImage
            ? [
                {
                  url: lightboxImage.url,
                  alt: lightboxImage.caption,
                  caption: lightboxImage.caption,
                },
              ]
            : []
        }
        index={0}
        onClose={() => setLightboxImage(null)}
        onChangeIndex={() => {}}
      />
    </section>
  );
}
