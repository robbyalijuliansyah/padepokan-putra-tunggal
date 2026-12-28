import type { Metadata } from "next";
import { DM_Serif_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CursorLight } from "@/components/brand/CursorLight";
import { ThemeProvider } from "@/components/brand/ThemeProvider";
import { getSiteSettings } from "@/db/queries";
import { SITE_CONFIG } from "@/lib/env";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-dm-serif",
  display: "swap",
});

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var stored = localStorage.getItem('ppt_theme');
    var isDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const keywords = settings.seoKeywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  return {
    metadataBase: new URL(SITE_CONFIG.siteUrl),
    title: {
      default: `${settings.brandName} — Ternak Domba Subang`,
      template: `%s | ${settings.brandName}`,
    },
    description: settings.heroSubtitle,
    keywords,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: `${settings.brandName} — Ternak Domba Subang`,
      description: settings.heroSubtitle,
      locale: "id_ID",
      type: "website",
      siteName: settings.brandName,
      images: [
        {
          url: settings.bannerUrl,
          alt: `${settings.brandName} — Ternak Domba Cipunagara Subang`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${settings.brandName} — Ternak Domba Subang`,
      description: settings.heroSubtitle,
      images: [settings.bannerUrl],
    },
    verification: settings.gscVerification
      ? { google: settings.gscVerification }
      : undefined,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${dmSerifDisplay.variable}`}
    >
      <head>
        <script
          id="ppt-theme-init"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen font-sans antialiased bg-sand text-ink"
      >
        <ThemeProvider>
          <CursorLight />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
