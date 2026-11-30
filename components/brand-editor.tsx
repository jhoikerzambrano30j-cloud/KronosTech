"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type EditableBrand = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  active: boolean;
};

export default function BrandEditor({
  brands,
}: {
  brands: EditableBrand[];
}) {
  const router = useRouter();
  const supabase = createClient();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(
    event: React.FormEvent<HTMLFormElement>,
    brand: EditableBrand
  ) {
    event.preventDefault();
    setError(null);
    setSavingId(brand.id);

    const data = new FormData(event.currentTarget);
    const { error } = await supabase
      .from("brands")
      .update({
        name: String(data.get("name") ?? "").trim(),
        slug: String(data.get("slug") ?? "").trim(),
        sort_order: Number(data.get("sort_order") ?? 0),
        active: data.get("active") === "on",
      })
      .eq("id", brand.id);

    setSavingId(null);

    if (error) {
      setError(
        error.code === "23505"
          ? "Ese slug ya existe. Usa otro."
          : error.message
      );
      return;
    }

    router.refresh();
  }

  return (
    <div className="mt-7 space-y-3">
      {error ? (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}

      {brands.map((brand) => (
        <form
          key={brand.id}
          onSubmit={(event) => save(event, brand)}
          className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 md:grid-cols-[1.2fr_1fr_80px_110px_110px]"
        >
          <div>
            <label className="mb-1 block text-[9px] uppercase tracking-[0.18em] text-white/35">
              Nombre
            </label>
            <input
              name="name"
              defaultValue={brand.name}
              className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#5FE8FF]/60"
            />
          </div>
          <div>
            <label className="mb-1 block text-[9px] uppercase tracking-[0.18em] text-white/35">
              Slug
            </label>
            <input
              name="slug"
              defaultValue={brand.slug}
              className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#5FE8FF]/60"
            />
          </div>
          <div>
            <label className="mb-1 block text-[9px] uppercase tracking-[0.18em] text-white/35">
              Orden
            </label>
            <input
              name="sort_order"
              type="number"
              defaultValue={brand.sort_order}
              className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#5FE8FF]/60"
            />
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-xs text-white/65">
            <input
              name="active"
              type="checkbox"
              defaultChecked={brand.active}
              className="h-4 w-4 accent-[#5FE8FF]"
            />
            Activa
          </label>
          <button
            type="submit"
            disabled={savingId === brand.id}
            className="self-end rounded-lg border border-[#5FE8FF]/30 px-3 py-2 text-xs text-[#5FE8FF] transition hover:bg-[#5FE8FF]/10 disabled:opacity-50"
          >
            {savingId === brand.id ? "Guardando…" : "Guardar"}
          </button>
        </form>
      ))}
    </div>
  );
}
