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
  imei_2: string | null;
  price_usd: number;
  stock: number;
  status: string;
  created_at: string;
  archived_at: string | null;
  category: { name: string; slug: string } | null;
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

function stockStyles(stock: number) {
  if (stock <= 0) return "border-red-400/25 bg-red-400/10 text-red-300";
  if (stock <= 3) return "border-amber-400/25 bg-amber-400/10 text-amber-300";
  return "border-emerald-400/25 bg-emerald-400/10 text-emerald-300";
}

function isUniqueProduct(product: Product) {
  return (
    Boolean(product.imei || product.imei_2) ||
    /iphone|telefono|teléfono/i.test(
      `${product.category?.slug ?? ""} ${product.category?.name ?? ""}`
    )
  );
}

function productStockLabel(product: Product) {
  if (product.stock <= 0) return "Agotado";
  if (isUniqueProduct(product)) return "Equipo único";
  if (product.stock <= 3) return `${product.stock} por agotarse`;
  return `${product.stock} en stock`;
}

function productStockStyles(product: Product) {
  if (product.stock <= 0) return stockStyles(0);
  if (isUniqueProduct(product)) return "border-[#5FE8FF]/25 bg-[#5FE8FF]/10 text-[#9FE7F0]";
  return stockStyles(product.stock);
}

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<{ archivo?: string }>;
}) {
  const { archivo } = await searchParams;
  const showArchived = archivo === "1";
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("*, category:categories(name,slug)")
    .order("created_at", { ascending: false })
    .limit(100);

  query = showArchived
    ? query.not("archived_at", "is", null)
    : query.is("archived_at", null);

  const { data, error } = await query;

  const products = (data ?? []) as Product[];
  const totalUnits = products.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0
  );
  const lowStock = products.filter(
    (product) =>
      product.stock > 0 &&
      product.stock <= 3 &&
      !isUniqueProduct(product)
  ).length;
  const outOfStock = products.filter((product) => product.stock <= 0).length;
  const inventoryValue = products.reduce(
    (sum, product) => sum + Number(product.price_usd) * product.stock,
    0
  );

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

      <div className="mt-6 flex gap-2">
        <Link
          href="/admin/productos"
          className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition ${
            !showArchived
              ? "border-[#5FE8FF]/50 bg-[#5FE8FF]/10 text-[#5FE8FF]"
              : "border-white/10 text-white/50 hover:border-white/25"
          }`}
        >
          Activos
        </Link>
        <Link
          href="/admin/productos?archivo=1"
          className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition ${
            showArchived
              ? "border-amber-400/50 bg-amber-400/10 text-amber-300"
              : "border-white/10 text-white/50 hover:border-white/25"
          }`}
        >
          Archivados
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

      {products.length > 0 && !showArchived ? (
        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
              Unidades en inventario
            </p>
            <p className="mt-2 font-heading text-2xl text-white">
              {totalUnits}
            </p>
          </div>
          <div className="rounded-2xl border border-[#5FE8FF]/20 bg-[#5FE8FF]/[0.04] px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
              Valor del inventario
            </p>
            <p className="mt-2 font-heading text-2xl text-[#5FE8FF]">
              ${inventoryValue.toFixed(2)}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
              Stock bajo
            </p>
            <p className="mt-2 font-heading text-2xl text-amber-300">
              {lowStock}
            </p>
          </div>
          <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
              Agotados
            </p>
            <p className="mt-2 font-heading text-2xl text-red-300">
              {outOfStock}
            </p>
          </div>
        </div>
      ) : null}

      {showArchived ? (
        <div className="mt-7 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-4 py-3 text-xs leading-relaxed text-amber-200/80">
          Estos productos ya no aparecen en el catálogo ni en el inventario
          activo. Su registro e historial se conservan. Usa Editar para
          restaurarlos.
        </div>
      ) : null}

      <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
        {products.length === 0 && !error ? (
          <div className="px-6 py-16 text-center">
            <p className="font-heading text-lg font-semibold">
              {showArchived ? "No hay productos archivados" : "Todavía no hay productos"}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-white/40">
              {showArchived
                ? "Los productos que elimines aparecerán aquí con su registro completo."
                : "Carga tu primer equipo para empezar a controlar inventario, IMEI y precios."}
            </p>
            {!showArchived ? (
              <Link
                href="/admin/productos/nuevo"
                className="mt-6 inline-block rounded-xl border border-[#5FE8FF]/40 px-5 py-3 text-sm text-[#5FE8FF] transition hover:bg-[#5FE8FF]/10"
              >
                Cargar el primero
              </Link>
            ) : null}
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
                      {product.imei_2 ? (
                        <span className="block text-white/30">
                          {product.imei_2}
                        </span>
                      ) : null}
                    </p>
                    <p className="font-medium text-[#5FE8FF]">
                      ${Number(product.price_usd).toFixed(2)}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-[10px] uppercase tracking-wider text-white/30">
                      {product.condition}
                      {product.grade ? ` · Clase ${product.grade}` : ""} ·{" "}
                      {productStockLabel(product)}
                    </p>
                    <Link
                      href={`/admin/productos/${product.id}`}
                      className="rounded-lg border border-[#5FE8FF]/30 px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#5FE8FF] transition hover:bg-[#5FE8FF]/10"
                    >
                      Editar
                    </Link>
                  </div>
                  {!product.archived_at ? (
                    <a
                      href={publishHref(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-emerald-300 transition hover:text-emerald-200"
                    >
                      Publicar en WhatsApp
                    </a>
                  ) : null}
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
                    <th className="px-5 py-4 font-medium">Stock</th>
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
                        {product.imei_2 ? (
                          <span className="block text-white/35">
                            {product.imei_2}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-white/60 capitalize">
                        {product.condition}
                        {product.grade ? ` · Clase ${product.grade}` : ""}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-wider ${productStockStyles(
                            product
                          )}`}
                        >
                          {productStockLabel(product)}
                        </span>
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
                          {!product.archived_at ? (
                            <a
                              href={publishHref(product)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg border border-emerald-400/30 px-3 py-1.5 text-[10px] uppercase tracking-wider text-emerald-300 transition hover:bg-emerald-400/10"
                            >
                              Publicar
                            </a>
                          ) : null}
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
