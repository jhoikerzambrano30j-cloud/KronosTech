"use client";

import { useCart, type CartItem } from "@/components/cart-provider";

export default function AddToCart({
  item,
  className = "",
}: {
  item: CartItem;
  className?: string;
}) {
  const { add, items } = useCart();
  const current = items.find((cartItem) => cartItem.id === item.id);
  const quantity = current?.qty ?? 0;
  const stock = Math.max(1, item.stock);
  const full = quantity >= stock;

  if (full) {
    return (
      <button
        type="button"
        disabled
        className={`rounded-xl border border-[#5FE8FF]/25 bg-[#5FE8FF]/[0.06] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#5FE8FF] ${className}`}
      >
        {stock <= 1 ? "En el carrito" : "Sin más stock"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => add(item)}
      className={`rounded-xl bg-[#5FE8FF] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black transition hover:bg-[#8df0ff] ${className}`}
    >
      {quantity > 0 ? "Agregar otra" : "Agregar al carrito"}
    </button>
  );
}
