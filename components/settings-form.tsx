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

  function updatePaymentMethod(
    index: number,
    field: "name" | "details" | "enabled",
    value: string | boolean
  ) {
    setSaved(false);
    setForm((prev) => ({
      ...prev,
      payment: {
        ...prev.payment,
        methods: prev.payment.methods.map((method, current) =>
          current === index ? { ...method, [field]: value } : method
        ),
      },
    }));
  }

  function addPaymentMethod() {
    setSaved(false);
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `metodo-${Date.now()}`;
    setForm((prev) => ({
      ...prev,
      payment: {
        ...prev.payment,
        methods: [
          ...prev.payment.methods,
          { id, name: "Nuevo método", details: "", enabled: true },
        ],
      },
    }));
  }

  function removePaymentMethod(index: number) {
    setSaved(false);
    setForm((prev) => ({
      ...prev,
      payment: {
        ...prev.payment,
        methods: prev.payment.methods.filter(
          (_, current) => current !== index
        ),
      },
    }));
  }

  function movePaymentMethod(index: number, direction: -1 | 1) {
    setSaved(false);
    setForm((prev) => {
      const methods = [...prev.payment.methods];
      const target = index + direction;
      if (target < 0 || target >= methods.length) return prev;
      [methods[index], methods[target]] = [methods[target], methods[index]];
      return { ...prev, payment: { ...prev.payment, methods } };
    });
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
          Pagos
        </p>
        <h2 className="mt-2 font-heading text-xl font-semibold">
          Métodos de pago
        </h2>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/40">
          Estos datos se usan en el cobro de cada producto, en el carrito y en
          las ventas. Puedes ordenar, activar o desactivar cada método.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className={label}>Título</label>
            <input
              className={input}
              value={form.payment.title}
              onChange={(e) => setValue("payment", "title", e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Frase de apoyo</label>
            <input
              className={input}
              value={form.payment.subtitle}
              onChange={(e) => setValue("payment", "subtitle", e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className={label}>Nota final</label>
            <input
              className={input}
              value={form.payment.note}
              onChange={(e) => setValue("payment", "note", e.target.value)}
            />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {form.payment.methods.map((method, index) => (
            <div
              key={method.id}
              className="rounded-xl border border-white/10 bg-black/20 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                  Método {index + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => movePaymentMethod(index, -1)}
                    disabled={index === 0}
                    className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-white/45 disabled:opacity-25"
                    aria-label="Mover arriba"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => movePaymentMethod(index, 1)}
                    disabled={index === form.payment.methods.length - 1}
                    className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-white/45 disabled:opacity-25"
                    aria-label="Mover abajo"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removePaymentMethod(index)}
                    className="rounded-md border border-red-400/25 px-2 py-1 text-[10px] text-red-300 transition hover:bg-red-400/10"
                  >
                    Quitar
                  </button>
                </div>
              </div>

              <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
                <input
                  className={input}
                  value={method.name}
                  onChange={(e) =>
                    updatePaymentMethod(index, "name", e.target.value)
                  }
                  placeholder="Pago Móvil, Binance, Zelle…"
                />
                <label className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs text-white/60">
                  <input
                    type="checkbox"
                    checked={method.enabled}
                    onChange={(e) =>
                      updatePaymentMethod(index, "enabled", e.target.checked)
                    }
                    className="h-4 w-4 accent-[#5FE8FF]"
                  />
                  Activo
                </label>
              </div>

              <textarea
                rows={3}
                className={`${input} mt-3`}
                value={method.details}
                onChange={(e) =>
                  updatePaymentMethod(index, "details", e.target.value)
                }
                placeholder={"Banco: ...\nTeléfono: ...\nCédula: ..."}
              />
              <p className="mt-2 text-[10px] text-white/30">
                Una línea por dato. Ejemplo: Banco, teléfono, cédula, correo o
                red.
              </p>
            </div>
          ))}

          <button
            type="button"
            onClick={addPaymentMethod}
            className="rounded-xl border border-[#5FE8FF]/30 bg-[#5FE8FF]/[0.06] px-4 py-3 text-xs text-[#5FE8FF] transition hover:bg-[#5FE8FF]/10"
          >
            + Agregar método de pago
          </button>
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
