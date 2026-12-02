import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  start_date: string;
  end_date: string;
  status: string;
  sale_item?: {
    id: string;
    description: string;
    imei: string | null;
    imei_2: string | null;
    product?: { brand: string; model: string } | null;
    sale?: {
      invoice_number: string | null;
      customer?: { name: string; phone: string | null } | null;
    } | null;
  } | null;
};

export default async function GarantiasPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("warranties")
    .select(
      `
      id,start_date,end_date,status,
      sale_item:sale_items(
        id,description,imei,imei_2,
        product:products(brand,model),
        sale:sales(
          invoice_number,
          customer:customers(name,phone)
        )
      )
    `
    )
    .order("end_date", { ascending: true })
    .limit(200);

  const rows = (data ?? []) as unknown as Row[];
  const now = Date.now();

  const enriched = rows.map((row) => {
    const item = Array.isArray(row.sale_item) ? row.sale_item[0] : row.sale_item;
    const sale = item?.sale && (Array.isArray(item.sale) ? item.sale[0] : item.sale);
    const customer =
      sale?.customer &&
      (Array.isArray(sale.customer) ? sale.customer[0] : sale.customer);
    const end = new Date(`${row.end_date}T23:59:59`).getTime();
    const days = Math.ceil((end - now) / 86_400_000);
    return { row, item, sale, customer, days };
  });

  const active = enriched.filter((entry) => entry.days > 0).length;
  const soon = enriched.filter((entry) => entry.days > 0 && entry.days <= 7).length;

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Postventa
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">Garantías</h1>
      <p className="mt-2 text-sm text-white/45">
        Cada venta genera una garantía. Aquí ves el tiempo restante por equipo.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Activas
          </p>
          <p className="mt-2 font-display text-3xl">{active}</p>
        </div>
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-amber-200/60">
            Vencen en 7 días
          </p>
          <p className="mt-2 font-display text-3xl text-amber-200">{soon}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Total registradas
          </p>
          <p className="mt-2 font-display text-3xl">{rows.length}</p>
        </div>
      </div>

      {error ? (
        <div className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {error.message}
        </div>
      ) : null}

      {rows.length === 0 && !error ? (
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold">Sin garantías aún</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/40">
            Al generar una factura desde Ventas, la garantía aparecerá aquí con
            su fecha de vencimiento.
          </p>
        </div>
      ) : (
        <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
          <div className="divide-y divide-white/[0.06] xl:hidden">
            {enriched.map(({ row, item, sale, customer, days }) => (
              <div key={row.id} className="px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">
                      {item?.product?.brand} {item?.product?.model}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-white/35">
                      {item?.imei ?? "—"}
                      {item?.imei_2 ? (
                        <span className="block text-white/25">
                          {item.imei_2}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-medium ${
                      days <= 0
                        ? "text-red-300"
                        : days <= 7
                          ? "text-amber-300"
                          : "text-emerald-300"
                    }`}
                  >
                    {days <= 0 ? "VENCIDA" : `${days} DÍAS`}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-white/50">
                  <span>{customer?.name ?? "—"}</span>
                  <span className="font-mono text-[10px]">
                    {sale?.invoice_number ?? "—"}
                  </span>
                </div>
                <p className="mt-2 text-[10px] uppercase tracking-wider text-white/30">
                  VENCE{" "}
                  {new Date(`${row.end_date}T12:00:00`).toLocaleDateString(
                    "es-VE"
                  )}
                </p>
              </div>
            ))}
          </div>
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-white/10 bg-black/40 text-[10px] uppercase tracking-[0.16em] text-white/35">
                <tr>
                  <th className="px-5 py-4 font-medium">Equipo</th>
                  <th className="px-5 py-4 font-medium">Cliente</th>
                  <th className="px-5 py-4 font-medium">Factura</th>
                  <th className="px-5 py-4 font-medium">Vence</th>
                  <th className="px-5 py-4 font-medium">Tiempo</th>
                  <th className="px-5 py-4 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {enriched.map(({ row, item, sale, customer, days }) => (
                  <tr key={row.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">
                        {item?.product?.brand} {item?.product?.model}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-white/35">
                        {item?.imei ?? "—"}
                        {item?.imei_2 ? (
                          <span className="block text-white/25">
                            {item.imei_2}
                          </span>
                        ) : null}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-white/65">
                      {customer?.name ?? "—"}
                      <p className="text-[10px] text-white/30">
                        {customer?.phone ?? ""}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-white/45">
                      {sale?.invoice_number ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-white/60">
                      {new Date(`${row.end_date}T12:00:00`).toLocaleDateString(
                        "es-VE"
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`font-medium ${
                          days <= 0
                            ? "text-red-300"
                            : days <= 7
                              ? "text-amber-300"
                              : "text-emerald-300"
                        }`}
                      >
                        {days <= 0 ? "Vencida" : `${days} días`}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-wider text-white/45">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
