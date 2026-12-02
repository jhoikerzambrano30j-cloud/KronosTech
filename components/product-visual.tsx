import Image from "next/image";

export default function ProductVisual({
  brand,
  model,
  category,
  photo,
  showLabel = true,
  className = "",
}: {
  brand: string;
  model: string;
  category?: string | null;
  photo?: string | null;
  showLabel?: boolean;
  className?: string;
}) {
  if (photo) {
    return (
      <div
        className={`relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-black ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo}
          alt={`${brand} ${model}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(130%_120%_at_15%_0%,rgba(95,232,255,0.16),transparent_55%),radial-gradient(100%_100%_at_100%_100%,rgba(124,77,255,0.14),transparent_55%)] ${className}`}
    >
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-[#5FE8FF]/15" />
      <div className="absolute -right-4 top-6 h-28 w-28 rounded-full border border-[#7C4DFF]/20" />
      <Image
        src="/brand/isotipo-1024.png"
        alt=""
        width={120}
        height={120}
        className="absolute -right-3 bottom-2 h-24 w-24 object-contain opacity-20"
      />
      <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-[#5FE8FF]">
        {category ?? "Tecnología"}
      </div>
      <div className="absolute bottom-4 left-4 right-16">
        {showLabel ? (
          <>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
              {brand}
            </p>
            <p className="mt-1 font-heading text-lg font-semibold leading-tight text-white">
              {model}
            </p>
          </>
        ) : (
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
            {brand}
          </p>
        )}
      </div>
    </div>
  );
}
