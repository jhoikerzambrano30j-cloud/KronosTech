"use client";

import Link from "next/link";
import BrandLogo from "@/components/brand-logo";
import AppleMark from "@/components/apple-mark";
import { useSite } from "@/components/site-provider";

export default function PublicFooter() {
  const { settings, categories } = useSite();
  const contact = settings.contact;
  const footer = settings.footer;
  const instagramUrl = `https://instagram.com/${contact.instagram.replace(/^@/, "")}`;
  const categoryLinks =
    categories.length > 0
      ? categories.slice(0, 3).map((category) => ({
          name: category.name,
          href: `/catalogo?categoria=${category.slug}`,
        }))
      : [
          { name: "iPhone", href: "/catalogo?categoria=iphone" },
          {
            name: "Cargadores",
            href: "/catalogo?categoria=cargadores",
          },
          {
            name: "Accesorios",
            href: "/catalogo?categoria=accesorios",
          },
        ];

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <BrandLogo size="sm" href="/" />
            <p>{footer.tagline}</p>
            <span className="footer-apple">
              <AppleMark className="h-3.5 w-3.5" />
              iPhone certificado
            </span>
            <div className="footer-social">
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z" />
                  <path d="M8.5 9.5c.4 2.4 2.6 4.6 5 5 .8.1 1.5-.4 1.5-1.2v-.8l-1.8-.7-.8.8c-1-.5-1.8-1.3-2.3-2.3l.8-.8-.7-1.8h-.8c-.8 0-1.3.7-1.2 1.5z" />
                </svg>
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a href={`mailto:${contact.email}`} aria-label="Correo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M4 7l8 6 8-6" />
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explorar</h4>
            <Link href="/">Inicio</Link>
            <Link href="/catalogo">Catálogo</Link>
            {settings.home.showAudit ? (
              <Link href="/#garantia">Garantía</Link>
            ) : null}
            {settings.home.showContact ? (
              <Link href="/#contacto">Contacto</Link>
            ) : null}
          </div>

          <div className="footer-col">
            <h4>Compra</h4>
            <Link href="/carrito">Carrito</Link>
            {categoryLinks.map((category) => (
              <Link key={category.href} href={category.href}>
                {category.name}
              </Link>
            ))}
          </div>

          <div className="footer-col">
            <h4>Contacto</h4>
            <span>{contact.whatsapp}</span>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <span>{contact.instagram}</span>
            <span>{contact.hours}</span>
          </div>
        </div>

        <div className="foot">
          <span>© 2026 KRONOSTECH · TECNOLOGÍA QUE TRASCIENDE</span>
          <span className="flex flex-wrap gap-4">
            <Link href="/login">Acceso privado</Link>
            <span>{footer.note}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
