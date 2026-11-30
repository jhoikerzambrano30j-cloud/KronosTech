"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function BrandForm() {
  const router = useRouter();
  const supabase = createClient();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const { error } = await supabase.from("brands").insert({
      name: name.trim(),
      slug: slug.trim() || slugify(name),
      sort_order: 99,
    });

    if (error) {
      setError(
        error.code === "23505"
          ? "Ya existe una marca con ese slug."
          : error.message
      );
      setSaving(false);
      return;
    }

    setName("");
    setSlug("");
    setSlugTouched(false);
    setSaving(false);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
    >
      <p className="text-[10px] uppercase tracking-[0.24em] text-[#5FE8FF]">
        Nueva marca
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          required
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (!slugTouched) setSlug(slugify(event.target.value));
          }}
          placeholder="Nombre (ej. Apple)"
          className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#5FE8FF]/60"
        />
        <input
          required
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(slugify(event.target.value));
          }}
          placeholder="slug"
          className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 font-mono text-sm text-white outline-none placeholder:text-white/25 focus:border-[#5FE8FF]/60"
        />
      </div>

      {error ? (
        <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="mt-4 rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff] disabled:opacity-60"
      >
        {saving ? "Guardando…" : "Agregar marca"}
      </button>
    </form>
  );
}
