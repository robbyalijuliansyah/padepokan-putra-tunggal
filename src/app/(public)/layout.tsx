import { Preloader } from "@/components/brand/Preloader";
import { CartDrawer } from "@/components/public/CartDrawer";
import { CartProvider } from "@/components/public/CartProvider";
import { ChatbotWidget } from "@/components/public/ChatbotWidget";
import { Footer } from "@/components/public/Footer";
import { Navbar } from "@/components/public/Navbar";
import { ScrollToTop } from "@/components/public/ScrollToTop";
import { getSiteSettings } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <CartProvider>
      <Preloader
        logoUrl={settings.logoUrl}
        brandName={settings.brandName}
        subtitle={settings.heroBadge}
      />
      <div className="min-h-screen flex flex-col bg-sand">
        <Navbar logoUrl={settings.logoUrl} brandName={settings.brandName} />
        <main className="relative flex-1 pt-16 overflow-x-clip">
          {children}
        </main>
        <Footer settings={settings} />
      </div>
      <CartDrawer />
      <ScrollToTop />
      <ChatbotWidget />
    </CartProvider>
  );
}
