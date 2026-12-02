import Link from "next/link";
import ProductForm from "@/components/product-form";
import { createClient } from "@/lib/supabase/server";

export default async function NuevoProductoPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: brands }] = await Promise.all([
    supabase
      .from("categories")
      .select("id,name,slug")
      .eq("active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("brands")
      .select("id,name")
      .eq("active", true)
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/productos"
        className="text-xs text-white/40 transition hover:text-[#5FE8FF]"
      >
        ← Volver al catálogo
      </Link>
      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Inventario
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">
        Nuevo producto
      </h1>
      <p className="mt-2 text-sm text-white/45">
        Registra el equipo con su IMEI, condición y precio. Podrás editarlo más
        adelante.
      </p>

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8">
        <ProductForm
          categories={categories ?? []}
          brands={brands ?? []}
        />
      </div>
    </div>
  );
}
