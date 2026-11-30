import Link from "next/link";
import { notFound } from "next/navigation";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import ProductVisual from "@/components/product-visual";
import AddToCart from "@/components/add-to-cart";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Product = {
  id: string;
  brand: string;
  model: string;
  storage: string | null;
  color: string | null;
  condition: string;
  battery_health: number | null;
  price_usd: number;
  notes: string | null;
  photos: string[] | null;
  category: { name: string; slug: string } | null;
};

export default async function ProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    notFound();
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id,brand,model,storage,color,condition,battery_health,price_usd,notes,photos,category:categories(name,slug)"
    )
    .eq("id", id)
    .eq("is_public", true)
    .eq("status", "disponible")
    .single();

  if (error || !data) {
    notFound();
  }

  const product = data as unknown as Product;
  const title = `${product.brand} ${product.model}`;
  const specs = [
    ["Almacenamiento", product.storage],
    ["Color", product.color],
    ["Condición", product.condition === "nuevo" ? "Nuevo" : "Usado certificado"],
    ["Batería", product.battery_health ? `${product.battery_health}%` : null],
    ["Categoría", product.category?.name],
  ].filter(([, value]) => Boolean(value)) as [string, string][];

  return (
    <>
      <PublicHeader />

      <main className="page-enter mx-auto w-[min(1180px,92vw)] py-10 md:py-16">
        <Link
          href="/catalogo"
          className="text-xs text-white/40 transition hover:text-[#5FE8FF]"
        >
          ← Volver al catálogo
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-2">
          <div>
            <ProductVisual
              brand={product.brand}
              model={product.model}
              category={product.category?.name}
              photo={product.photos?.[0]}
              className="!aspect-square"
            />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#5FE8FF]">
                  IMEI
                </p>
                <p className="mt-1 text-xs text-white/55">Verificado</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#5FE8FF]">
                  Garantía
                </p>
                <p className="mt-1 text-xs text-white/55">30 días</p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#5FE8FF]">
              {product.category?.name ?? "Tecnología"}
            </p>
            <h1 className="mt-3 font-heading text-3xl font-semibold leading-tight md:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              {product.notes ||
                "Equipo revisado y probado. Se entrega con factura, IMEI verificado y garantía real."}
            </p>

            <p className="mt-7 font-heading text-4xl font-semibold text-[#5FE8FF]">
              ${Number(product.price_usd).toFixed(2)}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <AddToCart
                item={{
                  id: product.id,
                  brand: product.brand,
                  model: product.model,
                  price: Number(product.price_usd),
                  category: product.category?.name,
                }}
                className="!px-6 !py-3.5 w-full sm:w-auto"
              />
              <a
                href={`https://wa.me/580000000000?text=${encodeURIComponent(
                  `Hola, me interesa el ${title}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-xl border border-white/15 px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-white/80 transition hover:border-[#5FE8FF]/50 hover:text-[#5FE8FF] sm:w-auto"
              >
                Consultar por WhatsApp
              </a>
            </div>

            <div className="mt-8 divide-y divide-white/[0.06] rounded-2xl border border-white/10 bg-white/[0.02] px-5">
              {specs.map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 py-3.5 text-sm"
                >
                  <span className="text-[11px] uppercase tracking-[0.14em] text-white/35">
                    {label}
                  </span>
                  <span className="text-white/75">{value}</span>
                </div>
              ))}
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-white/30">
              El IMEI completo se entrega en la factura al confirmar la compra.
              La disponibilidad se reserva al enviar el pedido.
            </p>
          </div>
        </div>
      </main>

      <PublicFooter />
    </>
  );
}
