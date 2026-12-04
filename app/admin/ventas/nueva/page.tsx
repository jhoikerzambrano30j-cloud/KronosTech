import Link from "next/link";
import SaleForm from "@/components/sale-form";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function NuevaVentaPage() {
  const supabase = await createClient();
  const settings = await getSiteSettings();
  const paymentMethods = settings.payment.methods
    .filter((method) => method.enabled && method.name.trim())
    .map((method) => method.name.trim());
  const { data: products } = await supabase
    .from("products")
    .select("id,brand,model,price_usd,imei,imei_2,status,stock,category:categories(name)")
    .in("status", ["disponible", "reservado"])
    .is("archived_at", null)
    .order("brand", { ascending: true });

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/ventas"
        className="text-xs text-white/40 transition hover:text-[#5FE8FF]"
      >
        ← Volver a ventas
      </Link>
      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Facturación
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">Nueva venta</h1>
      <p className="mt-2 text-sm text-white/45">
        Al generar la factura se descuenta el inventario y se crea la garantía
        automáticamente.
      </p>

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8">
        <SaleForm
          defaultWarrantyDays={settings.store.defaultWarrantyDays}
          paymentMethods={paymentMethods.length ? paymentMethods : undefined}
          products={(products ?? []) as unknown as {
            id: string;
            brand: string;
            model: string;
            price_usd: number;
            imei: string | null;
            imei_2: string | null;
            status: string;
            stock: number;
            category: { name: string } | null;
          }[]}
        />
      </div>
    </div>
  );
}
