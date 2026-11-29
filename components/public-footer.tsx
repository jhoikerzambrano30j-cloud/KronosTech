import Link from "next/link";

export default function PublicFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap foot">
        <span>© 2026 KRONOSTECH · TECNOLOGÍA QUE TRASCIENDE</span>
        <span className="flex flex-wrap gap-4">
          <Link href="/catalogo">Catálogo</Link>
          <Link href="/#garantia">Garantía</Link>
          <Link href="/#contacto">Contacto</Link>
          <Link href="/login">Acceso privado</Link>
        </span>
      </div>
    </footer>
  );
}
