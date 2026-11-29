"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/cart-provider";

export default function PublicHeader() {
  const { count, mounted } = useCart();

  return (
    <header className="site-header">
      <div className="wrap nav">
        <Link href="/" className="brand">
          <Image
            src="/brand/isotipo-1024.png"
            alt="KRONOSTECH"
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
          />
          <span>KRONOSTECH</span>
        </Link>

        <nav className="links">
          <Link href="/catalogo">Catálogo</Link>
          <Link href="/#garantia">Garantía</Link>
          <Link href="/#contacto">Contacto</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/carrito"
            className="relative flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-white/70 transition hover:border-[#5FE8FF]/40 hover:text-[#5FE8FF]"
            aria-label="Carrito"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            <span className="hidden sm:inline">Carrito</span>
            {mounted && count > 0 ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#5FE8FF] px-1 text-[10px] font-bold text-black">
                {count}
              </span>
            ) : null}
          </Link>

          <Link href="/catalogo" className="navcta hidden sm:inline-block">
            Comprar
          </Link>
        </div>
      </div>
    </header>
  );
}
