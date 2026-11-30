import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/sign-out-button";
import BrandLogo from "@/components/brand-logo";
import AdminNav from "@/components/admin-nav";

export const dynamic = "force-dynamic";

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
    <div className="admin-shell min-h-screen bg-[#030507] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-black/70 p-6 md:flex">
        <BrandLogo size="md" href="/admin" />
        <p className="mt-2 pl-[52px] text-[9px] uppercase tracking-[0.28em] text-white/35">
          Panel privado
        </p>

        <AdminNav />

        <div className="mt-auto border-t border-white/10 pt-4">
          <p className="truncate text-[11px] text-white/40">{user.email}</p>
          <SignOutButton />
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="flex items-center justify-between border-b border-white/10 bg-black/40 px-5 py-3 md:px-10 md:py-4">
          <div className="md:hidden">
            <BrandLogo size="sm" href="/admin" />
          </div>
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

        <AdminNav mobile />

        <main className="page-enter p-5 md:p-10">{children}</main>
      </div>
    </div>
  );
}
