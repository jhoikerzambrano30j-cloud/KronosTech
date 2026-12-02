import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Movement = {
  id: string;
  product_id: string | null;
  product_name: string;
  action: string;
  qty: number;
  stock_before: number | null;
  stock_after: number | null;
  note: string | null;
  created_at: string;
};

const actionStyles: Record<string, string> = {
  creado: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  ajuste_stock: "border-[#5FE8FF]/25 bg-[#5FE8FF]/10 text-[#9FE7F0]",
  vendido: "border-violet-400/25 bg-violet-400/10 text-violet-300",
  archivado: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  restaurado: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
};

const actionLabels: Record<string, string> = {
  creado: "Creado",
  ajuste_stock: "Ajuste de stock",
  vendido: "Vendido",
  archivado: "Archivado",
  restaurado: "Restaurado",
};

export default async function MovimientosPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inventory_movements")
    .select(
      "id,product_id,product_name,action,qty,stock_before,stock_after,note,created_at"
    )
    .order("created_at", { ascending: false })
    .limit(300);

  const movements = (data ?? []) as Movement[];
  const sold = movements.filter((item) => item.action === "vendido").length;
  const archived = movements.filter((item) => item.action === "archivado").length;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
            Inventario
          </p>
          <h1 className="mt-3 font-heading text-3xl font-semibold">
            Movimientos
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/45">
            Historial de altas, ajustes de stock, ventas, eliminaciones y
            restauraciones. Los registros se conservan aunque el producto se
            elimine.
          </p>
        </div>
        <Link
          href="/admin/productos"
          className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white/70 transition hover:border-[#5FE8FF]/40 hover:text-[#5FE8FF]"
        >
          Ver inventario
        </Link>
      </div>

      {movements.length > 0 ? (
        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
              Movimientos
            </p>
            <p className="mt-2 font-heading text-2xl text-white">
              {movements.length}
            </p>
          </div>
          <div className="rounded-2xl border border-violet-400/20 bg-violet-400/[0.05] px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
              Ventas registradas
            </p>
            <p className="mt-2 font-heading text-2xl text-violet-300">
              {sold}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
              Eliminaciones
            </p>
            <p className="mt-2 font-heading text-2xl text-amber-300">
              {archived}
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {error.message}
        </div>
      ) : null}

      {movements.length === 0 && !error ? (
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold">
            Todavía no hay movimientos
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/40">
            Aquí aparecerá cada producto creado, vendido, ajustado o archivado.
          </p>
          <Link
            href="/admin/productos/nuevo"
            className="mt-6 inline-block rounded-xl border border-[#5FE8FF]/40 px-5 py-3 text-sm text-[#5FE8FF]"
          >
            Cargar un producto
          </Link>
        </div>
      ) : (
        <div className="mt-7 space-y-2.5">
          {movements.map((movement) => (
            <article
              key={movement.id}
              className="rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-wider ${
                        actionStyles[movement.action] ??
                        "border-white/15 bg-white/5 text-white/40"
                      }`}
                    >
                      {actionLabels[movement.action] ?? movement.action}
                    </span>
                    <p className="font-medium text-white">
                      {movement.product_name}
                    </p>
                  </div>
                  <p className="mt-2 text-xs text-white/35">
                    {movement.note ?? "Movimiento de inventario"}
                  </p>
                </div>

                <div className="text-right">
                  <p
                    className={`font-heading text-lg ${
                      movement.qty > 0
                        ? "text-emerald-300"
                        : movement.qty < 0
                          ? "text-red-300"
                          : "text-white/45"
                    }`}
                  >
                    {movement.qty > 0
                      ? `+${movement.qty}`
                      : movement.qty < 0
                        ? movement.qty
                        : "0"}
                  </p>
                  <p className="text-[9px] uppercase tracking-wider text-white/30">
                    {movement.stock_before ?? "—"} →{" "}
                    {movement.stock_after ?? "—"} en stock
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[9px] uppercase tracking-wider text-white/25">
                  {new Date(movement.created_at).toLocaleString("es-VE")}
                </p>
                {movement.product_id ? (
                  <Link
                    href={`/admin/productos/${movement.product_id}`}
                    className="text-[10px] uppercase tracking-wider text-[#5FE8FF] transition hover:text-white"
                  >
                    Ver producto →
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
