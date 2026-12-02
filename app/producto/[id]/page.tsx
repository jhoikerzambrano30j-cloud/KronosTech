import Link from "next/link";
import { notFound } from "next/navigation";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import ProductGallery from "@/components/product-gallery";
import AddToCart from "@/components/add-to-cart";
import AppleMark from "@/components/apple-mark";
import { WHATSAPP_NUMBER } from "@/lib/share-message";
import { createClient } from "@/lib/supabase/server";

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
  price_usd: number;
  stock: number;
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
      "id,brand,model,storage,color,condition,grade,face_id,true_tone,battery_health,price_usd,stock,notes,photos,category:categories(name,slug)"
    )
    .eq("id", id)
    .eq("is_public", true)
    .eq("status", "disponible")
    .gt("stock", 0)
    .is("archived_at", null)
    .single();

  if (error || !data) {
    notFound();
  }

  const product = data as unknown as Product;
  const title = `${product.brand} ${product.model}`;
  const isIphone = product.category?.slug === "iphone";
  const specs = [
    ["Almacenamiento", product.storage],
    ["Color", product.color],
    ["Condición", product.condition === "nuevo" ? "Nuevo" : "Usado certificado"],
    [
      "Clase física",
      product.condition === "usado" && product.grade
        ? `Clase ${product.grade}`
        : null,
    ],
    ["Batería", product.battery_health ? `${product.battery_health}%` : null],
    [
      "Disponibilidad",
      product.stock > 1 ? `${product.stock} unidades` : "Última unidad",
    ],
    ["Face ID", isIphone ? (product.face_id ? "Verificado" : "No disponible") : null],
    [
      "True Tone",
      isIphone ? (product.true_tone ? "Verificado" : "No disponible") : null,
    ],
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
            <ProductGallery
              brand={product.brand}
              model={product.model}
              category={product.category?.name}
              photos={product.photos ?? []}
            />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-3.5">
                <span className="spec-seal">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2.5l7.5 3.2v6.1c0 4.5-3 8-7.5 9.7-4.5-1.7-7.5-5.2-7.5-9.7V5.7L12 2.5z" />
                    <path d="M8.8 12.1l2.2 2.2 4.3-4.4" />
                  </svg>
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#9FE7F0]">
                    Certificación
                  </p>
                  <p className="mt-1 text-xs text-white/60">100% premium</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-3.5">
                <span className="spec-seal">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="9.5" r="5.5" />
                    <path d="M9 14.3L7.5 21l4.5-2.4L16.5 21 15 14.3" />
                    <path d="M10.2 9.4l1.3 1.3 2.4-2.4" />
                  </svg>
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#9FE7F0]">
                    Garantía
                  </p>
                  <p className="mt-1 text-xs text-white/60">30 días</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#5FE8FF]">
              {product.category?.slug === "iphone" ? (
                <AppleMark className="h-4 w-4 shrink-0" />
              ) : null}
              {product.category?.name ?? "Tecnología"}
            </p>
            <h1 className="mt-3 font-heading text-3xl font-semibold leading-tight md:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              {product.notes ||
                "Producto certificado KRONOSTECH. Calidad premium, revisado y probado. Se entrega con factura y garantía real."}
            </p>

            <p className="mt-7 font-heading text-4xl font-semibold text-[#5FE8FF]">
              ${Number(product.price_usd).toFixed(2)}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-white/35">
              {product.stock > 1
                ? `${product.stock} disponibles`
                : "Última unidad"}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <AddToCart
                item={{
                  id: product.id,
                  brand: product.brand,
                  model: product.model,
                  price: Number(product.price_usd),
                  stock: isIphone ? 1 : product.stock,
                  qty: 1,
                  category: product.category?.name,
                }}
                className="!px-6 !py-3.5 w-full sm:w-auto"
              />
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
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
              Producto certificado 100% por KRONOSTECH. Calidad premium y
              garantía real en cada compra. La disponibilidad se reserva al
              enviar el pedido.
            </p>
          </div>
        </div>
      </main>

      <PublicFooter />
    </>
  );
}
