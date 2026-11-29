"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Correo o contraseña incorrectos.");
      setLoading(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-12">
      <div className="pointer-events-none absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(95,232,255,0.18),transparent_68%)] blur-2xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(124,77,255,0.16),transparent_68%)] blur-2xl" />

      <div className="relative w-full max-w-md">
        <a href="/" className="mb-8 flex items-center justify-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/isotipo-1024.png"
            alt="KRONOSTECH"
            className="h-14 w-14 drop-shadow-[0_0_18px_rgba(95,232,255,0.35)]"
          />
          <span className="font-display text-xl tracking-[0.08em] text-white">
            KRONOSTECH
          </span>
        </a>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 shadow-[0_0_80px_rgba(95,232,255,0.08)] backdrop-blur">
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#5FE8FF]">
            Acceso privado
          </p>
          <h1 className="mt-3 font-heading text-2xl font-semibold text-white">
            Panel de gestión
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-white/50">
            Ingresa con tu cuenta de administrador para gestionar catálogo,
            ventas y garantías.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45"
              >
                Correo
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@correo.com"
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#5FE8FF]/60"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45"
              >
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#5FE8FF]/60"
              />
            </div>

            {error ? (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#5FE8FF] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Entrando…" : "Entrar al panel"}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] text-white/30">
            Solo personal autorizado. El acceso queda registrado en Supabase.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-white/35">
          <a href="/" className="transition hover:text-[#5FE8FF]">
            ← Volver al sitio
          </a>
        </p>
      </div>
    </div>
  );
}
