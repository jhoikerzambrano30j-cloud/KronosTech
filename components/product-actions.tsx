"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ProductActions({
  productId,
  productName,
  status,
  archived,
}: {
  productId: string;
  productName: string;
  status: string;
  archived: boolean;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(
    label: string,
    update: Record<string, unknown>,
    destination: string
  ) {
    if (!window.confirm(`${label}\n\n${productName}`)) return;
    setBusy(true);
    setError(null);

    const { error: updateError } = await supabase
      .from("products")
      .update(update)
      .eq("id", productId);

    if (updateError) {
      setError(updateError.message);
      setBusy(false);
      return;
    }

    setBusy(false);
    router.push(destination);
    router.refresh();
  }

  async function markSold() {
    if (
      !window.confirm(
        `¿Marcar como vendido y dejar el stock en 0?\n\n${productName}\n\nPara vender solo algunas unidades, usa Ventas.`
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);

    const { error: updateError } = await supabase
      .from("products")
      .update({ status: "vendido", stock: 0 })
      .eq("id", productId);

    if (updateError) {
      setError(updateError.message);
      setBusy(false);
      return;
    }

    setBusy(false);
    router.refresh();
  }

  if (archived) {
    return (
      <section className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-400/[0.05] p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300">
          Producto archivado
        </p>
        <p className="mt-2 text-sm leading-relaxed text-white/50">
          No aparece en el catálogo ni en el inventario activo. Su registro y
          historial de movimientos se conservan.
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            run(
              "¿Restaurar este producto al inventario?",
              { archived_at: null, is_public: true },
              "/admin/productos"
            )
          }
          className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-amber-200 transition hover:bg-amber-400/20 disabled:opacity-50"
        >
          {busy ? "Restaurando…" : "Restaurar producto"}
        </button>
        {error ? (
          <p className="mt-3 text-xs text-red-300">{error}</p>
        ) : null}
      </section>
    );
  }

  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35">
        Gestión del producto
      </p>
      <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/40">
        Marcar vendido deja el stock en 0 y guarda el movimiento. Eliminar lo
        archiva: deja de aparecer en el catálogo, pero conserva su registro e
        historial.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {status !== "vendido" ? (
          <button
            type="button"
            disabled={busy}
            onClick={markSold}
            className="rounded-xl border border-violet-400/40 bg-violet-400/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-violet-200 transition hover:bg-violet-400/20 disabled:opacity-50"
          >
            {busy ? "Guardando…" : "Marcar vendido"}
          </button>
        ) : (
          <span className="rounded-xl border border-white/10 px-4 py-2.5 text-[10px] uppercase tracking-wider text-white/35">
            Ya está marcado como vendido
          </span>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            run(
              "¿Eliminar este producto del inventario? Se archivará y podrás restaurarlo. Su historial se conservará.",
              {
                archived_at: new Date().toISOString(),
                is_public: false,
              },
              "/admin/productos?archivo=1"
            )
          }
          className="rounded-xl border border-red-400/35 bg-red-400/[0.06] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-red-300 transition hover:bg-red-400/15 disabled:opacity-50"
        >
          {busy ? "Procesando…" : "Eliminar del inventario"}
        </button>
      </div>

      {error ? <p className="mt-3 text-xs text-red-300">{error}</p> : null}
    </section>
  );
}
