import Link from "next/link";
import SettingsForm from "@/components/settings-form";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function ConfiguracionPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Sitio
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">
        Configuración
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-white/45">
        Controla el contenido de la portada, las secciones visibles, el
        contacto, el catálogo y el footer. Los cambios se aplican a la web
        pública.
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href="/admin/categorias"
          className="rounded-xl border border-[#5FE8FF]/30 bg-[#5FE8FF]/[0.06] px-4 py-3 text-sm text-[#5FE8FF]"
        >
          Gestionar categorías →
        </Link>
        <Link
          href="/"
          target="_blank"
          className="rounded-xl border border-white/10 px-4 py-3 text-sm text-white/60"
        >
          Ver sitio
        </Link>
      </div>

      <div className="mt-8">
        <SettingsForm initial={settings} />
      </div>
    </div>
  );
}
