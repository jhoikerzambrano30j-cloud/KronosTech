"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import { WHATSAPP_NUMBER } from "@/lib/share-message";
import { useCart } from "@/components/cart-provider";
import { useSite } from "@/components/site-provider";
import PaymentMethods from "@/components/payment-methods";
import { createClient } from "@/lib/supabase/client";

export default function CarritoPage() {
  const { items, total, setQty, remove, clear, mounted } = useCart();
  const { settings } = useSite();
  const supabase = useMemo(() => createClient(), []);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [confirmed, setConfirmed] = useState<{ code: string; total: number } | null>(
    null
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Tu carrito está vacío.");
      return;
    }

    setSending(true);

    const { data, error } = await supabase.rpc("create_order", {
      p_name: name,
      p_phone: phone,
      p_email: email || null,
      p_notes: notes || null,
      p_items: items.map((item) => ({
      product_id: item.id,
      qty: item.qty,
    })),
    });

    if (error) {
      setError(
        error.message.includes("no está disponible")
          ? "Uno de los productos acaba de reservarse. Quítalo del carrito e inténtalo de nuevo."
          : "No se pudo enviar el pedido. Inténtalo de nuevo o escríbenos por WhatsApp."
      );
      setSending(false);
      return;
    }

    const result = data as { code?: string; total?: number } | null;
    clear();
    setConfirmed({
      code: result?.code ?? "PEDIDO",
      total: Number(result?.total ?? total),
    });
    setSending(false);
  }

  return (
    <>
      <PublicHeader />

      <main className="page-enter mx-auto w-[min(1180px,92vw)] py-10 md:py-16">
        <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#5FE8FF]">
          Carrito
        </p>
        <h1 className="mt-3 font-heading text-3xl font-semibold md:text-4xl">
          Revisa tu pedido.
        </h1>

        {confirmed ? (
          <div className="mt-8 max-w-xl rounded-2xl border border-[#5FE8FF]/30 bg-[#5FE8FF]/[0.06] p-7">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#5FE8FF]">
              Pedido recibido
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold">
              {confirmed.code}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/55">
              Reservamos los equipos por 24 horas. Te escribiremos al WhatsApp
              para confirmar el pago y la entrega.
            </p>
            <p className="mt-4 font-heading text-2xl text-[#5FE8FF]">
              ${confirmed.total.toFixed(2)}
            </p>
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                {settings.payment.title}
              </p>
              <div className="mt-3">
                <PaymentMethods payment={settings.payment} compact />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/catalogo"
                className="rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black"
              >
                Seguir viendo
              </Link>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white/75"
              >
                Escribir por WhatsApp
              </a>
            </div>
          </div>
        ) : !mounted ? (
          <div className="mt-10 h-40 animate-pulse rounded-2xl border border-white/10 bg-white/[0.02]" />
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
            <p className="font-heading text-xl font-semibold">
              Tu carrito está vacío
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-white/40">
              Explora el catálogo y agrega el equipo o accesorio que buscas.
            </p>
            <Link
              href="/catalogo"
              className="mt-6 inline-block rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black"
            >
              Ir al catálogo
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                        {item.category ?? "Tecnología"}
                      </p>
                      <p className="mt-1 font-medium text-white">
                        {item.brand} {item.model}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="text-xs text-white/35 transition hover:text-red-300"
                    >
                      Quitar
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center overflow-hidden rounded-lg border border-white/10">
                        <button
                          type="button"
                          onClick={() => setQty(item.id, item.qty - 1)}
                          disabled={item.qty <= 1}
                          className="h-9 w-9 text-base text-white/60 transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label="Quitar una unidad"
                        >
                          −
                        </button>
                        <span className="min-w-9 text-center text-sm text-white">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(item.id, item.qty + 1)}
                          disabled={item.qty >= item.stock}
                          className="h-9 w-9 text-base text-white/60 transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label="Agregar una unidad"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-[9px] uppercase tracking-wider text-white/30">
                        Máx. {item.stock}
                      </span>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-white/30">
                        ${Number(item.price).toFixed(2)} c/u
                      </p>
                      <p className="font-heading text-lg text-[#5FE8FF]">
                        ${(Number(item.price) * item.qty).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={clear}
                className="text-xs text-white/30 transition hover:text-white/60"
              >
                Vaciar carrito
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <p className="text-[10px] uppercase tracking-[0.24em] text-white/40">
                Datos de contacto
              </p>
              <p className="mt-2 text-xs leading-relaxed text-white/35">
                Al enviar el pedido reservamos los equipos y te contactamos para
                coordinar el pago y la entrega.
              </p>

              <div className="mt-5 space-y-3">
                <input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nombre y apellido"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#5FE8FF]/60"
                />
                <input
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="Teléfono / WhatsApp"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#5FE8FF]/60"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Correo (opcional)"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#5FE8FF]/60"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Notas (opcional)"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#5FE8FF]/60"
                />
              </div>

              {error ? (
                <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {error}
                </p>
              ) : null}

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xs uppercase tracking-[0.16em] text-white/40">
                  Total
                </span>
                <span className="font-heading text-2xl text-[#5FE8FF]">
                  ${total.toFixed(2)}
                </span>
              </div>

              <div className="mt-4 border-t border-white/10 pt-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                  {settings.payment.title}
                </p>
                <div className="mt-3">
                  <PaymentMethods payment={settings.payment} compact />
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="mt-4 w-full rounded-xl bg-[#5FE8FF] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff] disabled:opacity-60"
              >
                {sending ? "Enviando pedido…" : "Enviar pedido"}
              </button>
            </form>
          </div>
        )}
      </main>

      <PublicFooter />
    </>
  );
}
