import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";

export default function CatalogoLoading() {
  return (
    <>
      <PublicHeader />
      <main className="min-h-screen">
        <section className="border-b border-white/10 bg-[radial-gradient(900px_420px_at_20%_0%,rgba(95,232,255,0.12),transparent_65%)]">
          <div className="mx-auto w-[min(1180px,92vw)] py-14 md:py-20">
            <div className="skeleton h-3 w-24 rounded" />
            <div className="skeleton mt-5 h-10 w-2/3 max-w-xl rounded-lg" />
            <div className="skeleton mt-4 h-4 w-full max-w-lg rounded" />
            <div className="mt-8 flex gap-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="skeleton h-9 w-24 rounded-full"
                />
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-[min(1180px,92vw)] py-12">
          <div className="skeleton h-3 w-28 rounded" />
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-3"
              >
                <div className="skeleton aspect-[4/3] rounded-xl" />
                <div className="mt-4 space-y-2 px-2 pb-2">
                  <div className="skeleton h-3 w-20 rounded" />
                  <div className="skeleton h-4 w-3/4 rounded" />
                  <div className="skeleton mt-4 h-6 w-24 rounded" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
