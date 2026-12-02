"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/brand-logo";
import { useCart } from "@/components/cart-provider";
import { useSite } from "@/components/site-provider";
import PwaInstall from "@/components/pwa-install";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/#garantia", label: "Garantía" },
  { href: "/#contacto", label: "Contacto" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function PublicHeader() {
  const pathname = usePathname();
  const { count, mounted } = useCart();
  const { settings } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const visibleLinks = links.filter((link) => {
    if (link.href === "/#garantia") return settings.home.showAudit;
    if (link.href === "/#contacto") return settings.home.showContact;
    return true;
  });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="wrap nav">
        <BrandLogo size="md" priority />

        <nav className="links">
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${isActive(pathname, link.href) ? "is-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link href="/carrito" className="cart-link" aria-label="Carrito">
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
            <span className="cart-label">Carrito</span>
            {mounted && count > 0 ? (
              <span key={count} className="cart-badge">
                {count}
              </span>
            ) : null}
          </Link>

          <Link href="/catalogo" className="navcta">
            Comprar
          </Link>

          <button
            type="button"
            className={`menu-toggle ${menuOpen ? "is-open" : ""}`}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className={`mobile-menu ${menuOpen ? "is-open" : ""}`}>
        <nav className="mobile-menu-links">
          {visibleLinks.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              style={{ animationDelay: `${index * 55}ms` }}
              className={`mobile-link ${isActive(pathname, link.href) ? "is-active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
              <span>→</span>
            </Link>
          ))}
          <Link className="mobile-link" href="/carrito" onClick={() => setMenuOpen(false)}>
            Carrito
            <span>{mounted && count > 0 ? `(${count})` : "→"}</span>
          </Link>
          <Link
            className="mobile-link muted-link"
            href="/login"
            onClick={() => setMenuOpen(false)}
          >
            Acceso privado
            <span>→</span>
          </Link>
        </nav>

        <Link
          href="/catalogo"
          className="btn primary mobile-cta"
          onClick={() => setMenuOpen(false)}
        >
          Ver catálogo
        </Link>
      </div>

      <PwaInstall />
    </header>
  );
}
