"use client";

import { useState } from "react";
import { useCart, type CartItem } from "@/components/cart-provider";

export default function AddToCart({
  item,
  className = "",
}: {
  item: CartItem;
  className?: string;
}) {
  const { add, items } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = items.some((current) => current.id === item.id);

  function handleAdd() {
    add(item);
    setAdded(true);
  }

  if (inCart || added) {
    return (
      <button
        type="button"
        disabled
        className={`rounded-xl border border-[#5FE8FF]/25 bg-[#5FE8FF]/[0.06] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#5FE8FF] ${className}`}
      >
        En el carrito
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={`rounded-xl bg-[#5FE8FF] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black transition hover:bg-[#8df0ff] ${className}`}
    >
      Agregar al carrito
    </button>
  );
}
