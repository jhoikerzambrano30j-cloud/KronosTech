import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { buildProductMessage, whatsappShareUrl } from "@/lib/share-message";

export const dynamic = "force-dynamic";

type Product = {
  id: string;
  brand: string;
  model: string;
  storage: string | null;
  color: string | null;
  condition: string;
  grade: string | null;
  face_id: boolean;
  true_tone: boolean;
  battery_health: number | null;
  imei: string | null;
  price_usd: number;
  status: string;
  created_at: string;
  category: { name: string } | null;
};

const statusStyles: Record<string, string> = {
  disponible: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  reservado: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  vendido: "border-white/15 bg-white/5 text-white/40",
  garantia: "border-violet-400/25 bg-violet-400/10 text-violet-300",
};

function publishHref(product: Product) {
  return whatsappShareUrl(buildProductMessage(product));
}

export default async function ProductosPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(name)")
    .order("created_at", { ascending: false })
    .limit(100);

  const products = (data ?? []) as Product[];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
            Inventario
          </p>
          <h1 className="mt-3 font-heading text-3xl font-semibold">
            Productos
          </h1>
          <p className="mt-2 text-sm text-white/45">
            Equipos y accesorios registrados con su IMEI y precio.
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff]"
        >
          + Nuevo producto
        </Link>
      </div>

      {error ? (
        <div className="mt-7 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          No se pudo leer la tabla de productos.{" "}
          {error.code === "PGRST205"
            ? "Falta aplicar el esquema SQL en Supabase."
            : error.message}
        </div>
      ) : null}

      <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
        {products.length === 0 && !error ? (
          <div className="px-6 py-16 text-center">
            <p className="font-heading text-lg font-semibold">
              Todavía no hay productos
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-white/40">
              Carga tu primer equipo para empezar a controlar inventario, IMEI y
              precios.
            </p>
            <Link
              href="/admin/productos/nuevo"
              className="mt-6 inline-block rounded-xl border border-[#5FE8FF]/40 px-5 py-3 text-sm text-[#5FE8FF] transition hover:bg-[#5FE8FF]/10"
            >
              Cargar el primero
            </Link>
          </div>
        ) : (
          <>
            <div className="divide-y divide-white/[0.06] xl:hidden">
              {products.map((product) => (
                <div key={product.id} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-white">
                        {product.brand} {product.model}
                      </p>
                      <p className="mt-1 text-xs text-white/35">
                        {[
                          product.category?.name,
                          product.storage,
                          product.color,
                          product.grade ? `Clase ${product.grade}` : null,
                          product.face_id ? "Face ID" : null,
                          product.true_tone ? "True Tone" : null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                        statusStyles[product.status] ??
                        "border-white/15 bg-white/5 text-white/40"
                      }`}
                    >
                      {product.status}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] text-white/45">
                      {product.imei ?? "—"}
                    </p>
                    <p className="font-medium text-[#5FE8FF]">
                      ${Number(product.price_usd).toFixed(2)}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-[10px] uppercase tracking-wider text-white/30">
                      {product.condition}
                      {product.grade ? ` · Clase ${product.grade}` : ""}
                    </p>
                    <Link
                      href={`/admin/productos/${product.id}`}
                      className="rounded-lg border border-[#5FE8FF]/30 px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#5FE8FF] transition hover:bg-[#5FE8FF]/10"
                    >
                      Editar
                    </Link>
                  </div>
                  <a
                    href={publishHref(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-emerald-300 transition hover:text-emerald-200"
                  >
                    Publicar en WhatsApp
                  </a>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-white/10 bg-black/40 text-[10px] uppercase tracking-[0.18em] text-white/35">
                  <tr>
                    <th className="px-5 py-4 font-medium">Equipo</th>
                    <th className="px-5 py-4 font-medium">IMEI</th>
                    <th className="px-5 py-4 font-medium">Condición</th>
                    <th className="px-5 py-4 font-medium">Precio</th>
                    <th className="px-5 py-4 font-medium">Estado</th>
                    <th className="px-5 py-4 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">
                          {product.brand} {product.model}
                        </p>
                        <p className="mt-1 text-xs text-white/35">
                          {[
                            product.category?.name,
                            product.storage,
                            product.color,
                            product.grade ? `Clase ${product.grade}` : null,
                            product.face_id ? "Face ID" : null,
                            product.true_tone ? "True Tone" : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-white/55">
                        {product.imei ?? "—"}
                      </td>
                      <td className="px-5 py-4 text-white/60 capitalize">
                        {product.condition}
                        {product.grade ? ` · Clase ${product.grade}` : ""}
                      </td>
                      <td className="px-5 py-4 font-medium text-[#5FE8FF]">
                        ${Number(product.price_usd).toFixed(2)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                            statusStyles[product.status] ??
                            "border-white/15 bg-white/5 text-white/40"
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <a
                            href={publishHref(product)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-emerald-400/30 px-3 py-1.5 text-[10px] uppercase tracking-wider text-emerald-300 transition hover:bg-emerald-400/10"
                          >
                            Publicar
                          </a>
                          <Link
                            href={`/admin/productos/${product.id}`}
                            className="rounded-lg border border-[#5FE8FF]/30 px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#5FE8FF] transition hover:bg-[#5FE8FF]/10"
                          >
                            Editar
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
