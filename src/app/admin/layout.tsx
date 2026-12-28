import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Panel Admin",
    template: "%s | Admin Padepokan",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-sand text-ink">{children}</div>;
}
