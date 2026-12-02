import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type SaleItem = {
  id: string;
  description: string;
  qty: number;
  unit_price_usd: number;
  warranty:
    | { end_date: string; status: string }
    | { end_date: string; status: string }[]
    | null;
};

type Sale = {
  id: string;
  invoice_number: string | null;
  total_usd: number;
  sold_at: string;
  payment_method: string | null;
  customer: { name: string; phone: string | null } | null;
  sale_items: SaleItem[];
};

function first<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default async function VentasPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sales")
    .select(
      `
      id,invoice_number,total_usd,sold_at,payment_method,
      customer:customers(name,phone),
      sale_items(
        id,description,qty,unit_price_usd,
        warranty:warranties(end_date,status)
      )
    `
    )
    .order("sold_at", { ascending: false })
    .limit(100);

  const sales = (data ?? []) as unknown as Sale[];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
            Facturación
          </p>
          <h1 className="mt-3 font-heading text-3xl font-semibold">Ventas</h1>
          <p className="mt-2 text-sm text-white/45">
            Cada venta genera factura y garantía. El equipo queda marcado como
            vendido.
          </p>
        </div>
        <Link
          href="/admin/ventas/nueva"
          className="rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff]"
        >
          + Nueva venta
        </Link>
      </div>

      {error ? (
        <div className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {error.message}
        </div>
      ) : null}

      {sales.length === 0 && !error ? (
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold">Sin ventas aún</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/40">
            Genera la primera factura desde “Nueva venta”. El producto se marca
            como vendido automáticamente.
          </p>
          <Link
            href="/admin/ventas/nueva"
            className="mt-6 inline-block rounded-xl border border-[#5FE8FF]/40 px-5 py-3 text-sm text-[#5FE8FF]"
          >
            Crear la primera venta
          </Link>
        </div>
      ) : (
        <div className="mt-7 space-y-3">
          {sales.map((sale) => {
            const item = sale.sale_items?.[0];
            const warranty = first(item?.warranty);
            return (
              <article
                key={sale.id}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-[#5FE8FF]">
                      {sale.invoice_number ?? "—"}
                    </p>
                    <p className="mt-2 font-medium text-white">
                      {sale.customer?.name ?? "Cliente"}
                    </p>
                    <p className="text-xs text-white/40">
                      {item?.description ?? "—"}
                      {item && item.qty > 1 ? ` × ${item.qty}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-xl text-white">
                      ${Number(sale.total_usd).toFixed(2)}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-white/30">
                      {new Date(sale.sold_at).toLocaleDateString("es-VE")}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-white/35">
                    Garantía hasta{" "}
                    {warranty
                      ? new Date(`${warranty.end_date}T12:00:00`).toLocaleDateString(
                          "es-VE"
                        )
                      : "—"}
                    {sale.payment_method ? ` · ${sale.payment_method}` : ""}
                  </p>
                  <a
                    href={`/api/facturas/${sale.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[#5FE8FF]/30 px-4 py-2 text-xs text-[#5FE8FF] transition hover:bg-[#5FE8FF]/10"
                  >
                    Descargar factura PDF
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
