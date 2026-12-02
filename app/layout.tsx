import type { Metadata, Viewport } from "next";
import { Inter, Michroma, Montserrat } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import SiteProvider from "@/components/site-provider";
import PwaRegister from "@/components/pwa-register";
import { getPublicCategories, getSiteSettings } from "@/lib/site-settings";
import "./globals.css";

const michroma = Michroma({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-michroma",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "KRONOSTECH",
  title: "KRONOSTECH — Tecnología que trasciende",
  description:
    "Teléfonos, cargadores y accesorios certificados con calidad premium, garantía real y atención personal.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "KRONOSTECH",
    statusBarStyle: "black-translucent",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
    shortcut: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#05040a",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getPublicCategories(),
  ]);

  return (
    <html
      lang="es"
      className={`${michroma.variable} ${montserrat.variable} ${inter.variable}`}
    >
      <body>
        <PwaRegister />
        <SiteProvider settings={settings} categories={categories}>
          <CartProvider>{children}</CartProvider>
        </SiteProvider>
      </body>
    </html>
  );
}
