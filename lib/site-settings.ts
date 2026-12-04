import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type PaymentMethod = {
  id: string;
  name: string;
  details: string;
  enabled: boolean;
};

export type PaymentSettings = {
  title: string;
  subtitle: string;
  note: string;
  methods: PaymentMethod[];
};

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
  payment: PaymentSettings;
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
    whatsapp: "+58 424-1681296",
    whatsappUrl: "https://wa.me/584241681296",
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
      "iPhone, cargadores certificados y accesorios. Calidad premium 100% certificada, factura y garantía real.",
  },
  payment: {
    title: "Métodos de pago",
    subtitle:
      "Elige el método que prefieras y envíanos el comprobante por WhatsApp.",
    note: "Todos los pagos se confirman con comprobante.",
    methods: [
      {
        id: "pago-movil",
        name: "Pago Móvil",
        details: "",
        enabled: true,
      },
      {
        id: "binance",
        name: "Binance / USDT",
        details: "",
        enabled: true,
      },
      {
        id: "zelle",
        name: "Zelle",
        details: "",
        enabled: true,
      },
      {
        id: "efectivo",
        name: "Efectivo",
        details: "Pago en mano al momento de la entrega.",
        enabled: true,
      },
    ],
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
  const payment = value.payment;
  const paymentMethods = Array.isArray(payment?.methods)
    ? payment.methods.map((method, index) => ({
        id: String(method?.id || `metodo-${index + 1}`),
        name: String(method?.name ?? ""),
        details: String(method?.details ?? ""),
        enabled: method?.enabled !== false,
      }))
    : defaultSettings.payment.methods;

  return {
    hero: { ...defaultSettings.hero, ...(value.hero ?? {}) },
    contact: { ...defaultSettings.contact, ...(value.contact ?? {}) },
    home: { ...defaultSettings.home, ...(value.home ?? {}) },
    catalog: { ...defaultSettings.catalog, ...(value.catalog ?? {}) },
    payment: {
      ...defaultSettings.payment,
      ...(payment ?? {}),
      methods: paymentMethods,
    },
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
