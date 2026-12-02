"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  id: string;
  brand: string;
  model: string;
  price: number;
  category?: string;
  stock: number;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  mounted: boolean;
  add: (item: Omit<CartItem, "qty"> & { qty?: number }) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "kronostech-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(
            parsed.map((item) => {
              const stock = Math.max(1, Number(item.stock) || 1);
              const qty = Math.min(
                stock,
                Math.max(1, Number(item.qty) || 1)
              );
              return { ...item, stock, qty };
            })
          );
        }
      }
    } catch {
      // ignore corrupt storage
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, mounted]);

  const add = useCallback((item: Omit<CartItem, "qty"> & { qty?: number }) => {
    setItems((prev) => {
      const stock = Math.max(1, Number(item.stock) || 1);
      const existing = prev.find((current) => current.id === item.id);
      if (existing) {
        return prev.map((current) =>
          current.id === item.id
            ? {
                ...current,
                stock,
                qty: Math.min(stock, current.qty + (item.qty ?? 1)),
              }
            : current
        );
      }
      return [
        ...prev,
        {
          ...item,
          stock,
          qty: Math.min(stock, Math.max(1, item.qty ?? 1)),
        },
      ];
    });
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              qty: Math.min(item.stock, Math.max(1, Math.floor(qty))),
            }
          : item
      )
    );
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.qty, 0),
      total: items.reduce(
        (sum, item) => sum + Number(item.price || 0) * item.qty,
        0
      ),
      mounted,
      add,
      setQty,
      remove,
      clear,
    }),
    [items, mounted, add, setQty, remove, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider");
  }
  return context;
}
