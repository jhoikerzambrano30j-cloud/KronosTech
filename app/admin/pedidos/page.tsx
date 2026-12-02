import OrderStatus from "@/components/order-status";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type OrderItem = {
  id: string;
  description: string;
  qty: number;
  unit_price_usd: number;
};

type Order = {
  id: string;
  code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  status: string;
  total_usd: number;
  notes: string | null;
  created_at: string;
  order_items: OrderItem[];
};

export default async function PedidosPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false })
    .limit(100);

  const orders = (data ?? []) as unknown as Order[];

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Carrito
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">Pedidos</h1>
      <p className="mt-2 text-sm text-white/45">
        Solicitudes enviadas desde el catálogo. Los equipos quedan reservados
        hasta que confirmes o canceles.
      </p>

      {error ? (
        <div className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {error.message}
        </div>
      ) : null}

      {orders.length === 0 && !error ? (
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold">Sin pedidos aún</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/40">
            Cuando un cliente compre desde el catálogo, aparecerá aquí con sus
            datos y productos.
          </p>
        </div>
      ) : (
        <div className="mt-7 space-y-3">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-[#5FE8FF]">{order.code}</p>
                  <p className="mt-2 font-medium text-white">
                    {order.customer_name}
                  </p>
                  <p className="text-xs text-white/40">
                    {order.customer_phone}
                    {order.customer_email ? ` · ${order.customer_email}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-heading text-xl text-white">
                    ${Number(order.total_usd).toFixed(2)}
                  </p>
                  <OrderStatus orderId={order.id} status={order.status} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {order.order_items.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-lg border border-white/[0.07] px-3 py-1.5 text-xs text-white/50"
                  >
                    {item.description} × {item.qty} · $
                    {(Number(item.unit_price_usd) * item.qty).toFixed(2)}
                  </span>
                ))}
              </div>

              {order.notes ? (
                <p className="mt-3 text-xs text-white/35">{order.notes}</p>
              ) : null}

              <p className="mt-1 text-[10px] uppercase tracking-wider text-white/25">
                {new Date(order.created_at).toLocaleString("es-VE")}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
