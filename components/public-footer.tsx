import Link from "next/link";
import BrandLogo from "@/components/brand-logo";

export default function PublicFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <BrandLogo size="sm" href="/" />
            <p>
              Tecnología premium con respaldo real. Equipos verificados, factura
              y garantía en cada compra.
            </p>
            <div className="footer-social">
              <a
                href="https://wa.me/580000000000"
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
                href="https://instagram.com"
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
              <a href="mailto:hola@kronostech.store" aria-label="Correo">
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
            <Link href="/#garantia">Garantía</Link>
            <Link href="/#contacto">Contacto</Link>
          </div>

          <div className="footer-col">
            <h4>Compra</h4>
            <Link href="/carrito">Carrito</Link>
            <Link href="/catalogo?categoria=iphone">iPhone</Link>
            <Link href="/catalogo?categoria=cargadores">Cargadores</Link>
            <Link href="/catalogo?categoria=accesorios">Accesorios</Link>
          </div>

          <div className="footer-col">
            <h4>Contacto</h4>
            <span>[+58 000-0000000]</span>
            <a href="mailto:hola@kronostech.store">hola@kronostech.store</a>
            <span>[@kronostech]</span>
            <span>Lun–Sáb · 9:00–18:00</span>
          </div>
        </div>

        <div className="foot">
          <span>© 2026 KRONOSTECH · TECNOLOGÍA QUE TRASCIENDE</span>
          <span className="flex flex-wrap gap-4">
            <Link href="/login">Acceso privado</Link>
            <span>Hecho con precisión.</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
