import { ExternalLink, MapPin, Navigation } from "lucide-react";

interface GoogleMapEmbedProps {
  title?: string;
  address: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  compact?: boolean;
}

export function GoogleMapEmbed({
  title = "Lokasi Kandang Padepokan Putra Tunggal",
  address,
  mapsUrl,
  mapsEmbedUrl,
  compact = false,
}: GoogleMapEmbedProps) {
  return (
    <div className="rounded-2xl border border-borderline bg-surface overflow-hidden shadow-card">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Info Lokasi */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-borderline">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-[11px] font-bold text-forest-ink">
              <MapPin className="w-3.5 h-3.5 text-gold" />
              Kunjungi Kandang
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-forest-ink leading-snug">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              {address}
            </p>
            <p className="text-xs text-muted/90">
              Kunjungan langsung sangat dipersilakan — mohon konfirmasi jadwal
              terlebih dahulu melalui WhatsApp.
            </p>
          </div>

          <div className="pt-1">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-forest-hover transition-colors"
            >
              <Navigation className="w-4 h-4" />
              Buka di Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Peta Ringkas & Proporsional */}
        <div
          className={
            compact
              ? "lg:col-span-7 w-full h-52 sm:h-56 lg:h-full lg:min-h-[230px]"
              : "lg:col-span-7 w-full h-56 sm:h-64 lg:h-full lg:min-h-[260px]"
          }
        >
          <iframe
            src={mapsEmbedUrl}
            title={title}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
