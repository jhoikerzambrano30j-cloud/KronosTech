import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [products, available, sales] = await Promise.all([
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .is("archived_at", null),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("status", "disponible")
      .is("archived_at", null),
    supabase.from("sales").select("*", { count: "exact", head: true }),
  ]);

  const schemaMissing = Boolean(products.error);
  const stats = [
    { label: "Productos", value: products.count ?? 0, hint: "En catálogo" },
    {
      label: "Disponibles",
      value: available.count ?? 0,
      hint: "Listos para vender",
    },
    { label: "Ventas", value: sales.count ?? 0, hint: "Registradas" },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5FE8FF]">
        Resumen
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">
        Tu negocio, en orden.
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/45">
        Desde aquí controlas el inventario, las ventas y la garantía de cada
        equipo. Empieza cargando tu primer producto.
      </p>

      {schemaMissing ? (
        <div className="mt-7 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          Falta crear las tablas en Supabase. Ejecuta el esquema SQL del
          proyecto para activar el catálogo y las ventas.
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
          >
            <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">
              {stat.label}
            </p>
            <p className="mt-3 font-display text-4xl text-white">
              {schemaMissing ? "—" : stat.value}
            </p>
            <p className="mt-2 text-xs text-white/35">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Link
          href="/admin/productos/nuevo"
          className="group rounded-2xl border border-[#5FE8FF]/25 bg-[#5FE8FF]/[0.06] p-6 transition hover:border-[#5FE8FF]/60"
        >
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#5FE8FF]">
            Acción rápida
          </p>
          <h2 className="mt-3 font-heading text-xl font-semibold">
            Cargar un producto
          </h2>
          <p className="mt-2 text-sm text-white/45">
            Registra marca, modelo, IMEI, condición y precio.
          </p>
          <span className="mt-5 inline-block text-sm text-[#5FE8FF] group-hover:translate-x-1 transition">
            Nuevo producto →
          </span>
        </Link>

        <Link
          href="/admin/productos"
          className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-white/25"
        >
          <p className="text-[10px] uppercase tracking-[0.24em] text-white/40">
            Inventario
          </p>
          <h2 className="mt-3 font-heading text-xl font-semibold">
            Ver catálogo
          </h2>
          <p className="mt-2 text-sm text-white/45">
            Revisa disponibilidad, precios y estado de cada equipo.
          </p>
          <span className="mt-5 inline-block text-sm text-white/60 group-hover:translate-x-1 transition">
            Abrir catálogo →
          </span>
        </Link>
      </div>

      <div className="mt-10 rounded-2xl border border-white/10 bg-black/30 p-6">
        <p className="text-[10px] uppercase tracking-[0.24em] text-white/35">
          Siguientes módulos
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {["Ventas y factura", "Escaneo de documentos", "Garantías"].map(
            (item) => (
              <div
                key={item}
                className="rounded-xl border border-white/[0.07] px-4 py-3 text-sm text-white/45"
              >
                {item}
                <span className="ml-2 rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-wider text-white/30">
                  Pronto
                </span>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
