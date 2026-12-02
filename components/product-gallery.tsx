"use client";

import { useState } from "react";
import ProductVisual from "@/components/product-visual";

export default function ProductGallery({
  brand,
  model,
  category,
  photos,
}: {
  brand: string;
  model: string;
  category?: string | null;
  photos: string[];
}) {
  const [selected, setSelected] = useState(0);
  const current = photos[selected] ?? photos[0] ?? null;

  return (
    <div>
      <ProductVisual
        brand={brand}
        model={model}
        category={category}
        photo={current}
        className="!aspect-square"
      />

      {photos.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {photos.map((photo, index) => (
            <button
              key={`${photo}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Ver foto ${index + 1}`}
              className={`relative aspect-square overflow-hidden rounded-lg border transition ${
                selected === index
                  ? "border-[#5FE8FF]/70 ring-1 ring-[#5FE8FF]/30"
                  : "border-white/10 opacity-65 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt={`${brand} ${model} · foto ${index + 1}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
