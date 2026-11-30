"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type Filters = {
  modelo?: string;
  almacenamiento?: string;
  bateria?: string;
  clase?: string;
};

export default function CatalogSearch({
  defaultValue,
  category,
  filters,
}: {
  defaultValue: string;
  category: string;
  filters: Filters;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreScroll = useRef<number | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = inputRef.current?.value.trim() ?? "";
    const params = new URLSearchParams();
    if (category) params.set("categoria", category);
    if (value) params.set("q", value);
    if (filters.modelo) params.set("modelo", filters.modelo);
    if (filters.almacenamiento) {
      params.set("almacenamiento", filters.almacenamiento);
    }
    if (filters.bateria) params.set("bateria", filters.bateria);
    if (filters.clase) params.set("clase", filters.clase);
    const search = params.toString();
    restoreScroll.current = window.scrollY;
    router.push(search ? `/catalogo?${search}` : "/catalogo", { scroll: false });
  }

  useEffect(() => {
    if (restoreScroll.current === null) return;
    const y = restoreScroll.current;
    restoreScroll.current = null;
    let cancelled = false;
    const apply = () => {
      if (!cancelled) window.scrollTo(0, y);
    };
    const frame = requestAnimationFrame(() => {
      apply();
      window.setTimeout(apply, 80);
      window.setTimeout(apply, 220);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [
    defaultValue,
    category,
    filters.modelo,
    filters.almacenamiento,
    filters.bateria,
    filters.clase,
  ]);

  return (
    <form
      action="/catalogo"
      method="get"
      onSubmit={handleSubmit}
      className="mt-8 flex max-w-xl gap-2"
    >
      <input
        ref={inputRef}
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="Buscar marca o modelo…"
        className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#5FE8FF]/60"
      />
      {category ? (
        <input type="hidden" name="categoria" value={category} />
      ) : null}
      {filters.modelo ? (
        <input type="hidden" name="modelo" value={filters.modelo} />
      ) : null}
      {filters.almacenamiento ? (
        <input
          type="hidden"
          name="almacenamiento"
          value={filters.almacenamiento}
        />
      ) : null}
      {filters.bateria ? (
        <input type="hidden" name="bateria" value={filters.bateria} />
      ) : null}
      {filters.clase ? (
        <input type="hidden" name="clase" value={filters.clase} />
      ) : null}
      <button
        type="submit"
        className="rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff]"
      >
        Buscar
      </button>
    </form>
  );
}
