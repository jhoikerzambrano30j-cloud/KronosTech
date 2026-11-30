export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse">
      <div className="skeleton h-3 w-24 rounded" />
      <div className="skeleton mt-4 h-9 w-64 rounded-lg" />
      <div className="skeleton mt-3 h-4 w-full max-w-lg rounded" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
          >
            <div className="skeleton h-3 w-20 rounded" />
            <div className="skeleton mt-4 h-9 w-16 rounded" />
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="skeleton h-40 rounded-2xl border border-white/10"
          />
        ))}
      </div>
    </div>
  );
}
