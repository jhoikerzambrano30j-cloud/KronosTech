import type { Metadata } from "next";
import { Inter, Michroma, Montserrat } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import SiteProvider from "@/components/site-provider";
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
  title: "KRONOSTECH — Tecnología que trasciende",
  description:
    "Teléfonos, cargadores y accesorios certificados con calidad premium, garantía real y atención personal.",
  icons: { icon: "/brand/isotipo-1024.png" },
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
        <SiteProvider settings={settings} categories={categories}>
          <CartProvider>{children}</CartProvider>
        </SiteProvider>
      </body>
    </html>
  );
}
