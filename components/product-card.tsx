import Link from "next/link";
import AppleMark from "@/components/apple-mark";
import ProductVisual from "@/components/product-visual";
import AddToCart from "@/components/add-to-cart";

export type PublicProduct = {
  id: string;
  brand: string;
  model: string;
  storage: string | null;
  color: string | null;
  condition: string;
  grade: string | null;
  battery_health: number | null;
  price_usd: number;
  stock: number;
  photos: string[] | null;
  category: { name: string; slug: string } | null;
};

export default function ProductCard({ product }: { product: PublicProduct }) {
  return (
    <article className="product-card group flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] p-3 transition hover:border-[#5FE8FF]/30">
      <Link href={`/producto/${product.id}`}>
        <ProductVisual
          brand={product.brand}
          model={product.model}
          category={product.category?.name}
          photo={product.photos?.[0]}
          showLabel={false}
        />
      </Link>

      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-white/40">
              {product.category?.slug === "iphone" ? (
                <AppleMark className="h-3 w-3 shrink-0" />
              ) : null}
              {product.category?.name ?? "Tecnología"}
            </p>
            <h3 className="mt-1 font-heading text-base font-semibold leading-tight">
              {product.brand} {product.model}
            </h3>
          </div>
          <span className="rounded-full border border-white/10 px-2 py-1 text-[9px] uppercase tracking-wider text-white/45">
            {product.condition === "nuevo"
              ? "Nuevo"
              : product.grade
                ? `Clase ${product.grade}`
                : "Usado"}
          </span>
        </div>

        <p className="mt-2 text-xs text-white/35">
          {[
            product.storage,
            product.battery_health ? `${product.battery_health}%` : null,
            product.color,
          ]
            .filter(Boolean)
            .join(" · ") || "Ver detalles"}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="font-heading text-xl font-semibold text-[#5FE8FF]">
              ${Number(product.price_usd).toFixed(2)}
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-wider text-white/30">
              {product.stock > 1
                ? `${product.stock} disponibles`
                : "Última unidad"}
            </p>
          </div>
          <AddToCart
            item={{
              id: product.id,
              brand: product.brand,
              model: product.model,
              price: Number(product.price_usd),
              stock:
                product.category?.slug === "iphone" ? 1 : product.stock,
              qty: 1,
              category: product.category?.name,
            }}
            className="!px-3 !py-2.5"
          />
        </div>
      </div>
    </article>
  );
}
