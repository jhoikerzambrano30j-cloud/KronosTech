import CategoryForm from "@/components/category-form";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const supabase = await createClient();
  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Catálogo
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">Categorías</h1>
      <p className="mt-2 text-sm text-white/45">
        Organiza el catálogo público: teléfonos, cargadores, audio, accesorios y
        más.
      </p>

      {error ? (
        <div className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {error.message}
        </div>
      ) : null}

      <div className="mt-7">
        <CategoryForm />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {(categories ?? []).map((category) => (
          <div
            key={category.id}
            className="rounded-xl border border-white/10 bg-white/[0.02] px-5 py-4"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium text-white">{category.name}</p>
              <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-wider text-white/35">
                /{category.slug}
              </span>
            </div>
            {category.description ? (
              <p className="mt-2 text-xs text-white/35">
                {category.description}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
