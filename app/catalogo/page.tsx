import Link from "next/link";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import ProductCard, { type PublicProduct } from "@/components/product-card";
import AppleMark from "@/components/apple-mark";
import Reveal from "@/components/reveal";
import { createClient } from "@/lib/supabase/server";
import { getPublicCategories, getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

type Category = {
  id: string;
  name: string;
  slug: string;
};

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; q?: string }>;
}) {
  const { categoria, q } = await searchParams;
  const supabase = await createClient();
  const settings = await getSiteSettings();
  const categories = await getPublicCategories();

  const list = categories;
  const activeCategory = list.find((item) => item.slug === categoria);

  let query = supabase
    .from("products")
    .select(
      "id,brand,model,storage,color,condition,battery_health,price_usd,photos,category:categories(name,slug)"
    )
    .eq("is_public", true)
    .eq("status", "disponible")
    .order("created_at", { ascending: false })
    .limit(60);

  if (activeCategory) {
    query = query.eq("category_id", activeCategory.id);
  }

  const search = (q ?? "").replace(/[%,()]/g, "").trim();
  if (search) {
    query = query.or(`brand.ilike.%${search}%,model.ilike.%${search}%`);
  }

  const { data: products } = await query;
  const items = (products ?? []) as unknown as PublicProduct[];

  return (
    <>
      <PublicHeader />

      <main className="page-enter min-h-screen">
        <section className="border-b border-white/10 bg-[radial-gradient(900px_420px_at_20%_0%,rgba(95,232,255,0.12),transparent_65%)]">
          <div className="mx-auto w-[min(1180px,92vw)] py-14 md:py-20">
            <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#5FE8FF]">
              Catálogo
            </p>
            {activeCategory?.slug === "iphone" ? (
              <p className="mt-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/45">
                <AppleMark className="h-4 w-4" />
                iPhone verificado
              </p>
            ) : null}
            <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold leading-tight md:text-5xl">
              {activeCategory?.slug === "iphone"
                ? "iPhone certificados"
                : settings.catalog.title}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/50 md:text-base">
              {settings.catalog.subtitle}
            </p>

            <form
              action="/catalogo"
              method="get"
              className="mt-8 flex max-w-xl gap-2"
            >
              <input
                type="search"
                name="q"
                defaultValue={search}
                placeholder="Buscar marca o modelo…"
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#5FE8FF]/60"
              />
              {categoria ? (
                <input type="hidden" name="categoria" value={categoria} />
              ) : null}
              <button
                type="submit"
                className="rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff]"
              >
                Buscar
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-2">
              <Link
                href={search ? `/catalogo?q=${encodeURIComponent(search)}` : "/catalogo"}
                className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition ${
                  !activeCategory
                    ? "border-[#5FE8FF]/50 bg-[#5FE8FF]/10 text-[#5FE8FF]"
                    : "border-white/10 text-white/50 hover:border-white/25"
                }`}
              >
                Todos
              </Link>
              {list.map((category) => (
                <Link
                  key={category.id}
                  href={`/catalogo?categoria=${category.slug}${
                    search ? `&q=${encodeURIComponent(search)}` : ""
                  }`}
                  className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition ${
                    activeCategory?.slug === category.slug
                      ? "border-[#5FE8FF]/50 bg-[#5FE8FF]/10 text-[#5FE8FF]"
                      : "border-white/10 text-white/50 hover:border-white/25"
                  }`}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-[min(1180px,92vw)] py-12 md:py-16">
          <div className="flex items-end justify-between gap-4">
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">
              {items.length} producto{items.length === 1 ? "" : "s"}
            </p>
            <Link
              href="/carrito"
              className="text-xs text-[#5FE8FF] transition hover:text-white"
            >
              Ver carrito →
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-20 text-center">
              <p className="font-heading text-xl font-semibold">
                No hay productos con ese filtro
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-white/40">
                Prueba con otra categoría o búsqueda. También puedes escribirnos
                para conseguir un modelo específico.
              </p>
              <Link
                href="/catalogo"
                className="mt-6 inline-block rounded-xl border border-[#5FE8FF]/40 px-5 py-3 text-sm text-[#5FE8FF]"
              >
                Ver todo el catálogo
              </Link>
            </div>
          ) : (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((product, index) => (
                <Reveal key={product.id} className="h-full" delay={index * 30}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </>
  );
}
