import type { Metadata } from "next";
import { Suspense } from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { CartWishlistProvider } from "@/context/CartWishlistContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import ToastNotification from "@/components/ToastNotification";
import GoogleTagManager from "@/components/analytics/GoogleTagManager";
import { getSettingsMapCached } from "@/lib/catalog-cache";
import { normalizeGtmId } from "@/lib/gtm";

export const revalidate = 60;

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: "ENDI CLOTHING — Women's Minimalist Luxury & Contemporary Couture",
  description:
    "Experience the ENDI CLOTHING interactive showroom. Hand-embroidered Chanderi silks, fluid tailoring, and contemporary silhouettes crafted by master artisans.",
  keywords: [
    "ENDI",
    "ENDI CLOTHING",
    "Luxury Women Fashion",
    "Chanderi Silk Kurta",
    "Contemporary Co-ords",
    "Anarkali Gowns",
    "Indian High Fashion",
    "Minimalist Fashion Showroom",
  ],
  openGraph: {
    title: "ENDI CLOTHING — Women's Minimalist Luxury & Contemporary Couture",
    description:
      "Interactive mannequin showroom presenting modern silhouettes, handloom Chanderi silks, and luxury atelier designs.",
    url: "https://endi.fashion",
    siteName: "ENDI CLOTHING",
    images: [
      {
        url: "/images/branding/campaign-banner.jpg",
        width: 1600,
        height: 900,
        alt: "ENDI CLOTHING Atelier Campaign",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let settings: Record<string, string> = {};
  try {
    settings = await getSettingsMapCached();
  } catch {
    settings = {};
  }

  const gtmId = normalizeGtmId(
    settings.gtmContainerId || process.env.NEXT_PUBLIC_GTM_ID
  );

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased selection:bg-[#39FF14] selection:text-[#111111]`}
    >
      <body className="min-h-full flex flex-col bg-[#F5F3EE] text-[#111111]">
        <Suspense fallback={null}>
          <GoogleTagManager gtmId={gtmId} />
        </Suspense>
        <CartWishlistProvider>
          <Suspense fallback={<div className="h-20 bg-[#F5F3EE]" />}>
            <Header
              announcementBar={settings.announcementBar || undefined}
              contactPhone={settings.contactPhone || undefined}
            />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer
            contactEmail={settings.contactEmail || undefined}
            contactPhone={settings.contactPhone || undefined}
            boutiqueAddress={settings.boutiqueAddress || undefined}
          />
          <CartDrawer />
          <ToastNotification />
        </CartWishlistProvider>
      </body>
    </html>
  );
}
