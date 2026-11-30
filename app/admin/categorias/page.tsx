import CategoryForm from "@/components/category-form";
import CategoryEditor from "@/components/category-editor";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const supabase = await createClient();
  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Catálogo
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">Categorías</h1>
      <p className="mt-2 max-w-2xl text-sm text-white/45">
        iPhone, cargadores certificados y accesorios. Cambia el nombre, el
        orden o desactiva las que no quieras mostrar. Las categorías activas
        aparecen en el catálogo y en la portada.
      </p>

      {error ? (
        <div className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {error.message}
        </div>
      ) : null}

      <div className="mt-7">
        <CategoryForm />
      </div>

      <CategoryEditor
        categories={(categories ?? []) as unknown as {
          id: string;
          name: string;
          slug: string;
          sort_order: number;
          active: boolean;
        }[]}
      />
    </div>
  );
}
