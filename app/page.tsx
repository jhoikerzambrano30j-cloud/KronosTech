export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <div className="wrap nav">
          <a href="#inicio" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/isotipo-1024.png" alt="KRONOSTECH" />
            <span>KRONOSTECH</span>
          </a>
          <nav className="links">
            <a href="#catalogo">Catálogo</a>
            <a href="#garantia">Garantía</a>
            <a href="#contacto">Contacto</a>
          </nav>
          <a className="navcta" href="#contacto">
            Escríbenos
          </a>
        </div>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="glow a" />
          <div className="glow b" />
          <div className="wrap hero-grid">
            <div>
              <span className="kicker">Tecnología premium</span>
              <h1>
                Tecnología que <span>trasciende</span>.
              </h1>
              <p className="lead">
                Teléfonos, cargadores y accesorios seleccionados. Cada equipo se
                entrega con IMEI verificado, factura y garantía real.
              </p>
              <div className="btns">
                <a className="btn primary" href="#catalogo">
                  Ver catálogo
                </a>
                <a className="btn ghost" href="#contacto">
                  Hablar con nosotros
                </a>
              </div>
            </div>
            <div className="hero-art">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/isotipo.png" alt="Símbolo KRONOSTECH" />
            </div>
          </div>
        </section>

        <section className="section" id="catalogo">
          <div className="wrap">
            <span className="slabel">Catálogo</span>
            <h2>Equipos y accesorios con respaldo.</h2>
            <p className="sub">
              Seleccionamos cada producto antes de publicarlo. Si buscas un
              modelo específico, escríbenos y lo conseguimos.
            </p>
            <div className="catalog">
              <article className="cat">
                <div className="num">01</div>
                <h3>Teléfonos</h3>
                <p>
                  Nuevos y usados certificados. IMEI verificado, batería
                  revisada y factura.
                </p>
                <span className="tag">DISPONIBILIDAD POR WHATSAPP</span>
              </article>
              <article className="cat">
                <div className="num">02</div>
                <h3>Cargadores y energía</h3>
                <p>
                  Carga rápida, cables reforzados y power banks para tu día
                  completo.
                </p>
                <span className="tag">ORIGINALES Y CERTIFICADOS</span>
              </article>
              <article className="cat">
                <div className="num">03</div>
                <h3>Audio y accesorios</h3>
                <p>
                  Audífonos, cases y protección premium para acompañar tu
                  equipo.
                </p>
                <span className="tag">SELECCIÓN PREMIUM</span>
              </article>
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <span className="slabel">Por qué KRONOSTECH</span>
            <h2>Menos dudas, más confianza.</h2>
            <div className="features">
              <article className="feat">
                <div className="ico">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3l7 3v6c0 4.2-2.8 7.4-7 9-4.2-1.6-7-4.8-7-9V6l7-3z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>
                <h3>IMEI verificado</h3>
                <p>
                  Revisamos el IMEI de 15 dígitos antes de cada venta. El equipo
                  queda registrado en tu factura.
                </p>
              </article>
              <article className="feat">
                <div className="ico">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 7h16v10H4z" />
                    <path d="M8 7V5h8v2" />
                    <path d="M8 17v2h8v-2" />
                  </svg>
                </div>
                <h3>Garantía real</h3>
                <p>
                  30 días por fallas de fábrica, con condiciones claras y soporte
                  directo. Sin letra pequeña.
                </p>
              </article>
              <article className="feat">
                <div className="ico">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3v18" />
                    <path d="M5 8l7-5 7 5" />
                    <path d="M5 16l7 5 7-5" />
                  </svg>
                </div>
                <h3>Atención personal</h3>
                <p>
                  Te acompañamos antes y después de la compra. Configuración,
                  dudas y seguimiento real.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="garantia" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <span className="slabel">Garantía</span>
            <h2>Así de simple.</h2>
            <div className="steps">
              <div className="step">
                <h3>Compra</h3>
                <p>
                  Recibes tu factura con modelo, IMEI, precio y fecha de inicio
                  de garantía.
                </p>
              </div>
              <div className="step">
                <h3>Prueba</h3>
                <p>
                  Revisas el equipo con nosotros: pantalla, batería, cámaras,
                  carga y llamadas.
                </p>
              </div>
              <div className="step">
                <h3>Respaldo</h3>
                <p>
                  Si aparece una falla de fábrica dentro del plazo, la evaluamos
                  y resolvemos.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section contact" id="contacto">
          <div className="wrap contact-grid">
            <div>
              <span className="slabel">Contacto</span>
              <h2>Hablemos de tu próximo equipo.</h2>
              <p className="sub">
                Escríbenos con el modelo que buscas. Te confirmamos
                disponibilidad, condición y precio.
              </p>
              <div className="btns" style={{ marginTop: 26 }}>
                <a
                  className="btn primary"
                  href="https://wa.me/580000000000"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
                <a className="btn ghost" href="mailto:hola@kronostech.store">
                  Correo
                </a>
              </div>
            </div>
            <div className="contact-card">
              <div className="contact-row">
                <span>WHATSAPP</span>
                <span className="placeholder">[+58 000-0000000]</span>
              </div>
              <div className="contact-row">
                <span>CORREO</span>
                <span>hola@kronostech.store</span>
              </div>
              <div className="contact-row">
                <span>INSTAGRAM</span>
                <span className="placeholder">[@kronostech]</span>
              </div>
              <div className="contact-row">
                <span>CIUDAD</span>
                <span className="placeholder">[Ciudad, Venezuela]</span>
              </div>
              <div className="contact-row">
                <span>HORARIO</span>
                <span>Lun–Sáb · 9:00–18:00</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap foot">
          <span>© 2026 KRONOSTECH · TECNOLOGÍA QUE TRASCIENDE</span>
          <span>
            <a href="/login">Acceso privado</a>
          </span>
        </div>
      </footer>
    </>
  );
}
