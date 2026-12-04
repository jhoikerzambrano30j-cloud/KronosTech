import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/components/product-form";
import ProductPublish from "@/components/product-publish";
import ProductPoster from "@/components/product-poster";
import ProductActions from "@/components/product-actions";
import ProductCharge from "@/components/product-charge";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function EditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    notFound();
  }

  const supabase = await createClient();
  const [{ data: product }, { data: categories }, { data: brands }, settings] =
    await Promise.all([
      supabase
        .from("products")
        .select("*, category:categories(name,slug)")
        .eq("id", id)
        .single(),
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
      getSiteSettings(),
    ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/productos"
        className="text-xs text-white/40 transition hover:text-[#5FE8FF]"
      >
        ← Volver al inventario
      </Link>
      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Inventario
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">
        Editar producto
      </h1>
      {product.archived_at ? (
        <span className="mt-3 inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[10px] uppercase tracking-wider text-amber-300">
          Archivado · no visible en el catálogo
        </span>
      ) : null}
      <p className="mt-2 text-sm text-white/45">
        Actualiza precio, estado, IMEI, clase física y verificaciones del
        equipo.
      </p>

      {!product.archived_at ? (
        <>
          <div className="mt-6">
            <ProductPublish product={product} />
          </div>
          <div className="mt-6">
            <ProductPoster product={product} />
          </div>
          <div className="mt-6">
            <ProductCharge product={product} payment={settings.payment} />
          </div>
        </>
      ) : null}

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8">
        <ProductForm
          categories={categories ?? []}
          brands={brands ?? []}
          product={product}
        />
      </div>

      <ProductActions
        productId={product.id}
        productName={`${product.brand} ${product.model}`}
        status={product.status}
        archived={Boolean(product.archived_at)}
      />
    </div>
  );
}
