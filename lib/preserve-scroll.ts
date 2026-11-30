type ScrollRouter = {
  push: (href: string, options?: { scroll?: boolean }) => void;
};

/**
 * Navega sin perder la posición actual.
 * Next.js puede restaurar el scroll al inicio; estos ajustes lo corrigen
 * después del render sin bloquear la interacción.
 */
export function navigatePreservingScroll(router: ScrollRouter, href: string) {
  if (typeof window === "undefined") return;
  const y = window.scrollY;
  router.push(href, { scroll: false });

  // Next puede restaurar el scroll después del render. Mantenemos la posición
  // durante la transición y evitamos el salto al inicio.
  const started = Date.now();
  window.scrollTo(0, y);
  const timer = window.setInterval(() => {
    if (Date.now() - started > 1800) {
      window.clearInterval(timer);
      return;
    }
    window.scrollTo(0, y);
  }, 80);
}
