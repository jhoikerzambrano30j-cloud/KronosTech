import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/productos", label: "Productos" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#030507] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-black/70 p-6 md:flex">
        <Link href="/admin" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/isotipo-1024.png"
            alt="KRONOSTECH"
            className="h-10 w-10"
          />
          <span className="font-display text-sm tracking-[0.06em] text-white">
            KRONOSTECH
          </span>
        </Link>
        <p className="mt-2 pl-[52px] text-[9px] uppercase tracking-[0.28em] text-white/35">
          Panel privado
        </p>

        <nav className="mt-9 space-y-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg px-3 py-2.5 text-sm text-white/65 transition hover:bg-white/[0.04] hover:text-[#5FE8FF]"
            >
              {item.label}
            </Link>
          ))}
          <div className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-white/25">
            <span>Ventas</span>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-wider">
              Pronto
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-white/25">
            <span>Garantías</span>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-wider">
              Pronto
            </span>
          </div>
        </nav>

        <div className="mt-auto border-t border-white/10 pt-4">
          <p className="truncate text-[11px] text-white/40">{user.email}</p>
          <SignOutButton />
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="flex items-center justify-between border-b border-white/10 bg-black/40 px-5 py-3 md:px-10 md:py-4">
          <Link href="/admin" className="flex items-center gap-2 md:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/isotipo-1024.png"
              alt="KRONOSTECH"
              className="h-8 w-8"
            />
            <span className="font-display text-xs tracking-[0.06em]">
              KRONOSTECH
            </span>
          </Link>
          <p className="hidden text-[10px] uppercase tracking-[0.28em] text-white/35 md:block">
            Panel privado
          </p>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[220px] truncate text-[11px] text-white/40 sm:block">
              {user.email}
            </span>
            <a
              href="/"
              className="rounded-lg border border-white/10 px-3 py-2 text-[11px] text-white/60 transition hover:border-[#5FE8FF]/40 hover:text-[#5FE8FF]"
            >
              Ver sitio
            </a>
          </div>
        </header>

        <main className="p-5 md:p-10">{children}</main>
      </div>
    </div>
  );
}
