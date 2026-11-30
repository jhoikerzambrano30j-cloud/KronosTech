import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type SiteSettings = {
  hero: {
    kicker: string;
    titleBefore: string;
    highlight: string;
    titleAfter: string;
    lead: string;
    tags: string;
    primaryCta: string;
    secondaryCta: string;
  };
  contact: {
    whatsapp: string;
    whatsappUrl: string;
    email: string;
    instagram: string;
    city: string;
    hours: string;
  };
  home: {
    featuredTitle: string;
    featuredSubtitle: string;
    showFeatured: boolean;
    showAudit: boolean;
    showProcess: boolean;
    showContact: boolean;
  };
  catalog: {
    title: string;
    subtitle: string;
  };
  footer: {
    tagline: string;
    note: string;
  };
  store: {
    defaultWarrantyDays: number;
  };
};

export type PublicCategory = {
  id: string;
  name: string;
  slug: string;
};

export const defaultSettings: SiteSettings = {
  hero: {
    kicker: "KRONOSTECH · TECNOLOGÍA PREMIUM",
    titleBefore: "Tu compra",
    highlight: "segura",
    titleAfter: "en tecnología móvil.",
    lead: "Gestión confiable en tecnología de alto nivel.",
    tags: "iPhone · Cargadores certificados · Accesorios",
    primaryCta: "Ver catálogo",
    secondaryCta: "Hablar con nosotros",
  },
  contact: {
    whatsapp: "+58 000-0000000",
    whatsappUrl: "https://wa.me/580000000000",
    email: "hola@kronostech.store",
    instagram: "@kronostech",
    city: "[Ciudad, Venezuela]",
    hours: "Lun–Sáb · 9:00–18:00",
  },
  home: {
    featuredTitle: "Disponibles ahora.",
    featuredSubtitle:
      "Equipos y accesorios verificados, listos para entregar con factura y garantía.",
    showFeatured: true,
    showAudit: true,
    showProcess: true,
    showContact: true,
  },
  catalog: {
    title: "Tecnología seleccionada, lista para ti.",
    subtitle:
      "iPhone, cargadores certificados y accesorios. Cada equipo se entrega con IMEI verificado, factura y garantía real.",
  },
  footer: {
    tagline:
      "Tecnología premium con respaldo real. Equipos verificados, factura y garantía en cada compra.",
    note: "Hecho con precisión.",
  },
  store: { defaultWarrantyDays: 30 },
};

export function normalizeSettings(raw: unknown): SiteSettings {
  const value = (raw ?? {}) as Partial<SiteSettings>;

  return {
    hero: { ...defaultSettings.hero, ...(value.hero ?? {}) },
    contact: { ...defaultSettings.contact, ...(value.contact ?? {}) },
    home: { ...defaultSettings.home, ...(value.home ?? {}) },
    catalog: { ...defaultSettings.catalog, ...(value.catalog ?? {}) },
    footer: { ...defaultSettings.footer, ...(value.footer ?? {}) },
    store: {
      ...defaultSettings.store,
      ...(value.store ?? {}),
      defaultWarrantyDays: Number(
        value.store?.defaultWarrantyDays ??
          defaultSettings.store.defaultWarrantyDays
      ),
    },
  };
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("site_settings")
      .select("data")
      .eq("id", 1)
      .maybeSingle();

    return normalizeSettings(data?.data);
  } catch {
    return defaultSettings;
  }
});

export const getPublicCategories = cache(async (): Promise<PublicCategory[]> => {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select("id,name,slug")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .limit(12);

    return (data ?? []) as PublicCategory[];
  } catch {
    return [];
  }
});
