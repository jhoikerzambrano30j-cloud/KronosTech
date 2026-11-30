"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { SiteSettings } from "@/lib/site-settings";

const input =
  "w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#5FE8FF]/60";
const label =
  "mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45";

export default function SettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setValue(
    section: keyof SiteSettings,
    field: string,
    value: string | boolean | number
  ) {
    setSaved(false);
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as unknown as Record<string, unknown>),
        [field]: value,
      },
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    const { error } = await supabase
      .from("site_settings")
      .update({ data: form, updated_at: new Date().toISOString() })
      .eq("id", 1);

    if (error) {
      setError(error.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5FE8FF]">
          Portada
        </p>
        <h2 className="mt-2 font-heading text-xl font-semibold">
          Texto principal
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={label}>Kicker</label>
            <input
              className={input}
              value={form.hero.kicker}
              onChange={(e) => setValue("hero", "kicker", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Título · antes</label>
            <input
              className={input}
              value={form.hero.titleBefore}
              onChange={(e) => setValue("hero", "titleBefore", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Título · palabra destacada</label>
            <input
              className={input}
              value={form.hero.highlight}
              onChange={(e) => setValue("hero", "highlight", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Título · después</label>
            <input
              className={input}
              value={form.hero.titleAfter}
              onChange={(e) => setValue("hero", "titleAfter", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Línea de enfoque</label>
            <input
              className={input}
              value={form.hero.tags}
              onChange={(e) => setValue("hero", "tags", e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className={label}>Frase principal</label>
            <textarea
              className={input}
              rows={2}
              value={form.hero.lead}
              onChange={(e) => setValue("hero", "lead", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Botón principal</label>
            <input
              className={input}
              value={form.hero.primaryCta}
              onChange={(e) => setValue("hero", "primaryCta", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Botón secundario</label>
            <input
              className={input}
              value={form.hero.secondaryCta}
              onChange={(e) => setValue("hero", "secondaryCta", e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5FE8FF]">
          Secciones de la portada
        </p>
        <h2 className="mt-2 font-heading text-xl font-semibold">
          Qué se muestra
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className={label}>Título de “Disponibles ahora”</label>
            <input
              className={input}
              value={form.home.featuredTitle}
              onChange={(e) =>
                setValue("home", "featuredTitle", e.target.value)
              }
            />
          </div>
          <div>
            <label className={label}>Subtítulo de la sección</label>
            <input
              className={input}
              value={form.home.featuredSubtitle}
              onChange={(e) =>
                setValue("home", "featuredSubtitle", e.target.value)
              }
            />
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            ["showFeatured", "Productos destacados"],
            ["showAudit", "iPhone revisado / sin piezas"],
            ["showProcess", "Cómo comprar"],
            ["showContact", "Contacto"],
          ].map(([field, text]) => (
            <label
              key={field}
              className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70"
            >
              <input
                type="checkbox"
                checked={Boolean(
                  form.home[field as keyof typeof form.home]
                )}
                onChange={(e) => setValue("home", field, e.target.checked)}
                className="h-4 w-4 accent-[#5FE8FF]"
              />
              {text}
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5FE8FF]">
          Contacto
        </p>
        <h2 className="mt-2 font-heading text-xl font-semibold">
          Datos públicos
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className={label}>WhatsApp visible</label>
            <input
              className={input}
              value={form.contact.whatsapp}
              onChange={(e) => setValue("contact", "whatsapp", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Enlace de WhatsApp</label>
            <input
              className={input}
              value={form.contact.whatsappUrl}
              onChange={(e) =>
                setValue("contact", "whatsappUrl", e.target.value)
              }
            />
          </div>
          <div>
            <label className={label}>Correo</label>
            <input
              className={input}
              value={form.contact.email}
              onChange={(e) => setValue("contact", "email", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Instagram</label>
            <input
              className={input}
              value={form.contact.instagram}
              onChange={(e) =>
                setValue("contact", "instagram", e.target.value)
              }
            />
          </div>
          <div>
            <label className={label}>Ciudad</label>
            <input
              className={input}
              value={form.contact.city}
              onChange={(e) => setValue("contact", "city", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Horario</label>
            <input
              className={input}
              value={form.contact.hours}
              onChange={(e) => setValue("contact", "hours", e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5FE8FF]">
          Catálogo y operación
        </p>
        <h2 className="mt-2 font-heading text-xl font-semibold">
          Textos y garantía
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className={label}>Título del catálogo</label>
            <input
              className={input}
              value={form.catalog.title}
              onChange={(e) => setValue("catalog", "title", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Subtítulo del catálogo</label>
            <input
              className={input}
              value={form.catalog.subtitle}
              onChange={(e) =>
                setValue("catalog", "subtitle", e.target.value)
              }
            />
          </div>
          <div>
            <label className={label}>Garantía por defecto (días)</label>
            <input
              type="number"
              min={0}
              max={365}
              className={input}
              value={form.store.defaultWarrantyDays}
              onChange={(e) =>
                setValue(
                  "store",
                  "defaultWarrantyDays",
                  Number(e.target.value)
                )
              }
            />
          </div>
          <div>
            <label className={label}>Nota del footer</label>
            <input
              className={input}
              value={form.footer.note}
              onChange={(e) => setValue("footer", "note", e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className={label}>Descripción del footer</label>
            <textarea
              className={input}
              rows={2}
              value={form.footer.tagline}
              onChange={(e) => setValue("footer", "tagline", e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-black/80 p-3 backdrop-blur">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff] disabled:opacity-60"
        >
          {saving ? "Guardando…" : "Guardar cambios"}
        </button>
        {saved ? (
          <span className="text-xs text-emerald-300">
            Cambios guardados. La web pública ya los usa.
          </span>
        ) : null}
        {error ? (
          <span className="text-xs text-red-300">{error}</span>
        ) : null}
      </div>
    </form>
  );
}
