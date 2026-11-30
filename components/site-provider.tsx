"use client";

import { createContext, useContext } from "react";
import type { PublicCategory, SiteSettings } from "@/lib/site-settings";

type SiteValue = {
  settings: SiteSettings;
  categories: PublicCategory[];
};

const SiteContext = createContext<SiteValue | null>(null);

export default function SiteProvider({
  settings,
  categories,
  children,
}: SiteValue & { children: React.ReactNode }) {
  return (
    <SiteContext.Provider value={{ settings, categories }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error("useSite debe usarse dentro de SiteProvider");
  }
  return context;
}
