import Link from "next/link";
import BrandForm from "@/components/brand-form";
import BrandEditor from "@/components/brand-editor";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function MarcasPage() {
  const supabase = await createClient();
  const { data: brands, error } = await supabase
    .from("brands")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Catálogo
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">Marcas</h1>
      <p className="mt-2 max-w-2xl text-sm text-white/45">
        Estas marcas aparecen en el desplegable del formulario de producto.
        Agrega, ordena o desactiva las que necesites.
      </p>

      <div className="mt-4">
        <Link
          href="/admin/productos/nuevo"
          className="text-xs text-[#5FE8FF] hover:text-white"
        >
          ← Ir a nuevo producto
        </Link>
      </div>

      {error ? (
        <div className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {error.message}
        </div>
      ) : null}

      <div className="mt-7">
        <BrandForm />
      </div>

      <BrandEditor
        brands={(brands ?? []) as unknown as {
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
