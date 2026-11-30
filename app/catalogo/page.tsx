import Link from "next/link";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import ProductCard, { type PublicProduct } from "@/components/product-card";
import AppleMark from "@/components/apple-mark";
import CatalogFilters from "@/components/catalog-filters";
import Reveal from "@/components/reveal";
import { createClient } from "@/lib/supabase/server";
import { getPublicCategories, getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type FilterOption = { value: string; label: string };

function iphoneGeneration(model: string) {
  if (/iphone\s*air/i.test(model)) return 17;
  const match = model.match(/iphone\s*(\d+)/i);
  return match ? Number(match[1]) : 0;
}

function iphoneLabel(model: string) {
  return model
    .trim()
    .replace(/iphone/i, "iPhone")
    .replace(/\bpro\s*max\b/i, "Pro Max")
    .replace(/\bpro\b/i, "Pro")
    .replace(/\bplus\b/i, "Plus")
    .replace(/\bmini\b/i, "Mini")
    .replace(/\bair\b/i, "Air")
    .replace(/\be\b/i, "e");
}

function storageLabel(storage: string) {
  const value = storage.trim();
  if (/^\d+$/.test(value)) {
    return Number(value) >= 1024
      ? `${Number(value) / 1024} TB`
      : `${value} GB`;
  }
  return value;
}

function storageSize(storage: string) {
  const match = storage.match(/(\d+)/);
  if (!match) return 0;
  const size = Number(match[1]);
  return /tb/i.test(storage) ? size * 1024 : size;
}

const batteryValues = ["70", "80", "90"] as const;
const gradeValues = ["A", "B", "C"] as const;

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{
    categoria?: string;
    q?: string;
    modelo?: string;
    almacenamiento?: string;
    bateria?: string;
    clase?: string;
  }>;
}) {
  const { categoria, q, modelo, almacenamiento, bateria, clase } =
    await searchParams;
  const supabase = await createClient();
  const settings = await getSiteSettings();
  const categories = await getPublicCategories();

  const list = categories;
  const activeCategory = list.find((item) => item.slug === categoria);

  const selected = {
    modelo: (modelo ?? "").trim(),
    almacenamiento: (almacenamiento ?? "").trim(),
    bateria: batteryValues.includes(bateria as (typeof batteryValues)[number])
      ? (bateria as string)
      : "",
    clase: gradeValues.includes(
      (clase ?? "").toUpperCase() as (typeof gradeValues)[number]
    )
      ? (clase ?? "").toUpperCase()
      : "",
  };

  const { data: optionRows } = await supabase
    .from("products")
    .select("model,storage")
    .eq("is_public", true)
    .eq("status", "disponible")
    .ilike("brand", "apple")
    .ilike("model", "iphone%")
    .limit(300);

  const iphoneRows = (optionRows ?? []).filter(
    (row) => iphoneGeneration(row.model) >= 11
  );

  const modelMap = new Map<string, string>();
  for (const row of iphoneRows) {
    const key = row.model.trim().toLowerCase();
    if (!modelMap.has(key)) modelMap.set(key, row.model.trim());
  }
  const modelOptions: FilterOption[] = [...modelMap.values()]
    .sort((a, b) => {
      const generation = iphoneGeneration(b) - iphoneGeneration(a);
      return generation !== 0
        ? generation
        : iphoneLabel(a).localeCompare(iphoneLabel(b));
    })
    .map((model) => ({ value: model, label: iphoneLabel(model) }));

  const storageMap = new Map<string, string>();
  for (const row of iphoneRows) {
    const storage = row.storage?.trim();
    if (!storage) continue;
    const key = storage.toLowerCase();
    if (!storageMap.has(key)) storageMap.set(key, storage);
  }
  const storageOptions: FilterOption[] = [...storageMap.values()]
    .sort((a, b) => storageSize(a) - storageSize(b))
    .map((storage) => ({ value: storage, label: storageLabel(storage) }));

  let query = supabase
    .from("products")
    .select(
      "id,brand,model,storage,color,condition,grade,battery_health,price_usd,photos,category:categories(name,slug)"
    )
    .eq("is_public", true)
    .eq("status", "disponible")
    .order("created_at", { ascending: false })
    .limit(60);

  if (activeCategory) {
    query = query.eq("category_id", activeCategory.id);
  }

  if (selected.modelo) {
    query = query.ilike("model", selected.modelo);
  }
  if (selected.almacenamiento) {
    query = query.eq("storage", selected.almacenamiento);
  }
  if (selected.bateria) {
    query = query.gte("battery_health", Number(selected.bateria));
  }
  if (selected.clase) {
    query = query.eq("grade", selected.clase);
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
              {selected.modelo ? (
                <input type="hidden" name="modelo" value={selected.modelo} />
              ) : null}
              {selected.almacenamiento ? (
                <input
                  type="hidden"
                  name="almacenamiento"
                  value={selected.almacenamiento}
                />
              ) : null}
              {selected.bateria ? (
                <input type="hidden" name="bateria" value={selected.bateria} />
              ) : null}
              {selected.clase ? (
                <input type="hidden" name="clase" value={selected.clase} />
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

            {!activeCategory || activeCategory.slug === "iphone" ? (
              <CatalogFilters
                models={modelOptions}
                storages={storageOptions}
                selected={selected}
                query={search}
                category={categoria ?? ""}
              />
            ) : null}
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
