import Link from "next/link";
import { ExternalLink, Mail, MapPin, MessageCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import {
  DEFAULT_SITE_SETTINGS,
  type PublicSiteSettings,
} from "@/lib/site-defaults";

interface FooterProps {
  settings?: PublicSiteSettings;
}

export function Footer({ settings = DEFAULT_SITE_SETTINGS }: FooterProps) {
  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Assalamu'alaikum ${settings.brandName}, saya ingin berkonsultasi mengenai stok domba.`
  )}`;

  const socials = [
    { label: "Instagram", href: settings.instagramUrl },
    { label: "TikTok", href: settings.tiktokUrl },
    { label: "Facebook", href: settings.facebookUrl },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="bg-surface border-t border-borderline mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Logo
              size={40}
              logoUrl={settings.logoUrl}
              brandName={settings.brandName}
            />
            <p className="text-sm text-muted leading-relaxed">
              {settings.footerTagline}
            </p>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {socials.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-borderline px-3 py-1 text-xs font-semibold text-ink hover:bg-sage-soft hover:text-forest-ink transition-colors"
                  >
                    {soc.label}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-bold text-forest-ink mb-3">Navigasi</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link href="/" className="hover:text-forest-ink transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/katalog"
                  className="hover:text-forest-ink transition-colors"
                >
                  Katalog Stok
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan"
                  className="hover:text-forest-ink transition-colors"
                >
                  Layanan Jasa
                </Link>
              </li>
              <li>
                <Link
                  href="/tentang"
                  className="hover:text-forest-ink transition-colors"
                >
                  Tentang Kandang
                </Link>
              </li>
              <li>
                <Link
                  href="/kontak"
                  className="hover:text-forest-ink transition-colors"
                >
                  Kontak &amp; Lokasi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-forest-ink mb-3">
              Layanan &amp; Pengiriman
            </h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>Katalog Breeding &amp; Pejantan</li>
              <li>Bakalan Pembesaran &amp; Aqiqah/Qurban</li>
              <li>
                <Link
                  href="/layanan"
                  className="hover:text-forest-ink transition-colors"
                >
                  Jasa Pemeliharaan &amp; Perawatan Ternak
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan"
                  className="hover:text-forest-ink transition-colors"
                >
                  Jasa Sembelih Domba
                </Link>
              </li>
              <li>Reservasi WA &bull; Kirim Dalam &amp; Luar Kota</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-forest-ink mb-3">Hubungi Kami</h3>
            <ul className="space-y-2.5 text-sm text-muted">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <div>
                  <span>{settings.address}</span>
                  <a
                    href={settings.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-xs font-semibold text-forest-ink hover:underline mt-1"
                  >
                    Lihat di Google Maps &rarr;
                  </a>
                </div>
              </li>
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-forest-ink transition-colors font-medium text-ink"
                >
                  <MessageCircle className="w-4 h-4 text-forest-ink shrink-0" />
                  <span className="tabular-nums">
                    WA {settings.whatsappDisplay}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-2 hover:text-forest-ink transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-forest-ink shrink-0" />
                  <span>{settings.contactEmail}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-borderline flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
          <p>
            &copy; {new Date().getFullYear()} {settings.brandName}. Seluruh hak
            cipta dilindungi.
          </p>
          <p>Cipunagara, Kab. Subang, Jawa Barat</p>
        </div>
      </div>
    </footer>
  );
}
