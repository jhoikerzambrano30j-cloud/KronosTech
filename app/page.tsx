import Image from "next/image";
import Link from "next/link";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import AppleMark from "@/components/apple-mark";
import Reveal from "@/components/reveal";
import ProductCard, { type PublicProduct } from "@/components/product-card";
import { createClient } from "@/lib/supabase/server";
import { getPublicCategories, getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

const checks = [
  "Certificación de calidad 100%",
  "Batería real, sin engaños",
  "Pantalla y táctil de calidad",
  "Cámaras, Face ID y audio",
  "Carga, puerto y batería",
  "Software y activación",
  "Revisión premium completa",
  "Factura y garantía por escrito",
];

const categoryCopy: Record<string, string> = {
  iphone: "Equipos certificados, calidad premium y garantía.",
  cargadores: "Carga rápida y certificada.",
  accesorios: "Protección y complementos premium.",
};

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export default async function HomePage() {
  const supabase = await createClient();

  const [{ data: products }, settings, categories] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id,brand,model,storage,color,condition,grade,battery_health,price_usd,stock,photos,category:categories(name,slug)"
      )
      .eq("is_public", true)
      .eq("status", "disponible")
      .gt("stock", 0)
      .is("archived_at", null)
      .order("created_at", { ascending: false })
      .limit(3),
    getSiteSettings(),
    getPublicCategories(),
  ]);

  const featured = (products ?? []) as unknown as PublicProduct[];
  const cats = categories.slice(0, 3);

  return (
    <>
      <PublicHeader />

      <main>
        <section className="trust-hero">
          <div className="glow a" />
          <div className="glow b" />
          <div className="wrap">
            <div className="trust-grid">
              <div className="animate-in">
                <span className="kicker">{settings.hero.kicker}</span>
                <h1>
                  {settings.hero.titleBefore}{" "}
                  <span>{settings.hero.highlight}</span>{" "}
                  {settings.hero.titleAfter}
                </h1>
                <p className="lead">{settings.hero.lead}</p>
                <p className="hero-tags flex items-center gap-2">
                  <AppleMark className="h-3.5 w-3.5 shrink-0" />
                  <span>{settings.hero.tags}</span>
                </p>
                <div className="btns">
                  <Link className="btn primary" href="/catalogo">
                    {settings.hero.primaryCta}
                  </Link>
                  {settings.home.showContact ? (
                    <a className="btn ghost" href="#contacto">
                      {settings.hero.secondaryCta}
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="hero-visual">
                <AppleMark className="apple-watermark" />
                <div className="hv-ring r1" />
                <div className="hv-ring r2" />
                <div className="device back">
                  <div className="screen">
                    <Image
                      src="/brand/isotipo-1024.png"
                      alt=""
                      width={120}
                      height={120}
                      quality={95}
                    />
                  </div>
                </div>
                <div className="device front">
                  <div className="notch" />
                  <div className="screen">
                    <Image
                      src="/brand/isotipo.png"
                      alt=""
                      width={150}
                      height={225}
                      quality={95}
                    />
                  </div>
                </div>
                <div className="float-card tl">
                  <div className="fc-ic">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <path d="M12 3l7 3v6c0 4.2-2.8 7.4-7 9-4.2-1.6-7-4.8-7-9V6l7-3z" />
                      <path d="M9 12l2 2 4-4" />
                    </svg>
                  </div>
                  <div className="fc-tx">
                    <b>Producto certificado</b>
                    <span>Calidad premium 100% garantizada</span>
                  </div>
                </div>

                <div className="float-card br">
                  <div className="fc-ic">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <path d="M6 3h9l3 3v15H6z" />
                      <path d="M9 11h6M9 15h6M9 7h3" />
                    </svg>
                  </div>
                  <div className="fc-tx">
                    <b>Factura + garantía</b>
                    <span>30 días de respaldo real</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="trust-badges animate-in delay-2">
              <div className="trust-badge">
                <div className="tb-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M12 3l7 3v6c0 4.2-2.8 7.4-7 9-4.2-1.6-7-4.8-7-9V6l7-3z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <b>Certificado 100%</b>
                  <span>Calidad premium en cada producto.</span>
                </div>
              </div>
              <div className="trust-badge">
                <div className="tb-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M6 3h9l3 3v15H6z" />
                    <path d="M9 11h6M9 15h6M9 7h3" />
                  </svg>
                </div>
                <div>
                  <b>Factura legal</b>
                  <span>Garantizamos tu compra.</span>
                </div>
              </div>
              <div className="trust-badge">
                <div className="tb-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <circle cx="12" cy="10" r="6" />
                    <path d="M8.5 15.5L7 22l5-2 5 2-1.5-6.5" />
                    <path d="M9.5 10l1.7 1.7L14.5 8" />
                  </svg>
                </div>
                <div>
                  <b>Garantía real</b>
                  <span>Soporte y respaldo directo.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {settings.home.showFeatured ? (
        <section className="section" id="catalogo">
          <div className="wrap">
            <div className="featured-head animate-in">
              <div>
                <span className="slabel">Catálogo</span>
                <h2>{settings.home.featuredTitle}</h2>
                <p className="sub">{settings.home.featuredSubtitle}</p>
              </div>
              <Link href="/catalogo" className="featured-link">
                Ver todo el catálogo →
              </Link>
            </div>

            {featured.length > 0 ? (
              <div className="catalog">
                {featured.map((product, index) => (
                  <Reveal key={product.id} className="h-full" delay={index * 35}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="catalog">
                {cats.map((category, index) => (
                  <Reveal key={category.id} className="h-full" delay={index * 35}>
                    <Link
                      href={`/catalogo?categoria=${category.slug}`}
                      className="cat"
                    >
                      {category.slug === "iphone" ? (
                        <AppleMark className="cat-apple" />
                      ) : null}
                      <div className="num">0{index + 1}</div>
                      <h3>{category.name}</h3>
                      <p>{categoryCopy[category.slug] ?? "Explora lo disponible."}</p>
                      <span className="tag">VER CATEGORÍA</span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
        ) : null}

        {settings.home.showAudit ? (
        <section className="section audit" id="garantia">
          <div className="wrap">
            <Reveal className="audit-grid">
            <div>
              <div className="flex items-center gap-3">
                <span className="apple-seal">
                  <AppleMark className="h-4 w-4" />
                </span>
                <span className="slabel">Compra informada · iPhone</span>
              </div>
              <h2>iPhone revisado. Sin piezas desconocidas.</h2>
              <p className="sub">
                No trabajamos con equipos de procedencia dudosa ni con
                reparaciones improvisadas. Cada iPhone pasa por una revisión
                técnica y se entrega con su historial claro, factura y garantía.
              </p>
              <div className="audit-note">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 3l7 3v6c0 4.2-2.8 7.4-7 9-4.2-1.6-7-4.8-7-9V6l7-3z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span>
                  Si un equipo no pasa la revisión, no se publica. Así de simple.
                </span>
              </div>
            </div>

            <div className="check-grid">
              {checks.map((item) => (
                <div className="check-item" key={item}>
                  <span className="check-ic">
                    <CheckIcon />
                  </span>
                  {item}
                </div>
              ))}
            </div>
            </Reveal>
          </div>
        </section>
        ) : null}

        {settings.home.showProcess ? (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <span className="slabel">Cómo comprar</span>
            <h2>Tres pasos, cero sorpresas.</h2>
            <Reveal>
              <div className="steps">
              <div className="step">
                <h3>Eliges</h3>
                <p>
                  Revisa el catálogo o escríbenos con el modelo que buscas. Te
                  confirmamos disponibilidad y condición.
                </p>
              </div>
              <div className="step">
                <h3>Verificamos</h3>
                <p>
                  Revisamos cada detalle: batería, pantalla, cámaras, Face ID y
                  carga antes de entregar.
                </p>
              </div>
              <div className="step">
                <h3>Recibes</h3>
                <p>
                  Te entregamos el equipo con factura, garantía por escrito y
                  la calidad certificada KRONOSTECH.
                </p>
              </div>
            </div>
            </Reveal>
          </div>
        </section>
        ) : null}

        {settings.home.showContact ? (
        <section className="section contact" id="contacto">
          <div className="wrap">
            <Reveal className="contact-grid">
            <div>
              <span className="slabel">Contacto</span>
              <h2>Hablemos de tu próximo equipo.</h2>
              <p className="sub">
                Escríbenos con el modelo que buscas. Te confirmamos
                disponibilidad, condición y precio. Atención directa, sin
                intermediarios.
              </p>
              <div className="btns" style={{ marginTop: 26 }}>
                <a
                  className="btn primary"
                  href={settings.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
                <a
                  className="btn ghost"
                  href={`mailto:${settings.contact.email}`}
                >
                  Correo
                </a>
              </div>
            </div>
            <div className="contact-card">
              <div className="contact-row">
                <span>WHATSAPP</span>
                <span>{settings.contact.whatsapp}</span>
              </div>
              <div className="contact-row">
                <span>CORREO</span>
                <span>{settings.contact.email}</span>
              </div>
              <div className="contact-row">
                <span>INSTAGRAM</span>
                <span>{settings.contact.instagram}</span>
              </div>
              <div className="contact-row">
                <span>CIUDAD</span>
                <span>{settings.contact.city}</span>
              </div>
              <div className="contact-row">
                <span>HORARIO</span>
                <span>{settings.contact.hours}</span>
              </div>
            </div>
            </Reveal>
          </div>
        </section>
        ) : null}
      </main>

      <PublicFooter />
    </>
  );
}
