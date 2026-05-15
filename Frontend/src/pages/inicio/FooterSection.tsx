// src/pages/inicio/FooterSection.tsx
import { DamageWordmark } from "../../components/DamageLogo";

const STORE_ADDRESS  = "Av. Satélite al frente del hospital holandes,galeria virgen de copabana, La Paz, Bolivia";
const MAPS_SHARE_URL = "https://maps.app.goo.gl/F5fj6uRKZ4Ttut2b7";
const MAPS_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d120!2d-68.153923!3d-16.522869!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1ses-419!2sbo!4v1715000000000!5m2!1ses-419!2sbo";

const IconMapPin = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const IconClock = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const IconPhone = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
  </svg>
);

const IconExternalLink = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);

export default function FooterSection() {
  const year = new Date().getFullYear();
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || "591700000000";
  const formattedNumber = whatsappNumber.length > 3 
    ? '+'+whatsappNumber.slice(0, 3) + ' ' + whatsappNumber.slice(3)
    : whatsappNumber;

  return (
    <footer style={{
      background: "var(--bg-carbon)",
      borderTop: "1px solid var(--damage-border)",
      transition: "background 0.35s ease",
    }}>
      <div style={{
        padding: "48px 24px 28px",
        maxWidth: "1240px",
        margin: "0 auto",
        boxSizing: "border-box",
        width: "100%",
      }}>
        <div
          className="footer-cols"
          style={{ display: "grid", gap: 40, marginBottom: 36 }}
        >
          {/* Col 1 – Información */}
          <div style={{
            display: "flex", flexDirection: "column", gap: 28,
            minWidth: 0,   // ← permite que el texto se adapte sin desbordar
          }}>
            {/* ... Marca y contenido sin cambios ... */}
            <div>
              <DamageWordmark height={26} />
              <div style={{
                fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700,
                letterSpacing: "0.22em", textTransform: "uppercase",
                color: "var(--damage-sand-dk)", opacity: 0.7, marginTop: 6,
              }}>
                Artes Gráficas y Diseño
              </div>
            </div>

            <div>
              <div style={{
                fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: "0.08em",
                color: "var(--text-main)", marginBottom: 18, lineHeight: 1,
              }}>
                Cómo llegar
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {/* Dirección */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{ color: "var(--damage-sand)", marginTop: 2, flexShrink: 0 }}>
                    <IconMapPin />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{
                      fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700,
                      letterSpacing: "0.12em", textTransform: "uppercase",
                      color: "var(--damage-sand-dk)", marginBottom: 3,
                    }}>
                      Dirección
                    </div>
                    <span style={{
                      fontFamily: "'Barlow', sans-serif", fontSize: 13,
                      lineHeight: 1.6, color: "var(--text-muted)", wordBreak: "break-word",
                    }}>
                      {STORE_ADDRESS}
                    </span>
                  </div>
                </div>

                {/* Horario */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{ color: "var(--damage-sand)", marginTop: 2, flexShrink: 0 }}>
                    <IconClock />
                  </span>
                  <div>
                    <div style={{
                      fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700,
                      letterSpacing: "0.12em", textTransform: "uppercase",
                      color: "var(--damage-sand-dk)", marginBottom: 3,
                    }}>
                      Horario de atención
                    </div>
                    <div style={{ fontFamily: "'Barlow', sans-serif", fontSize: 13, lineHeight: 1.7, color: "var(--text-muted)" }}>
                      Lun – Vie: 9:00 – 19:00<br />
                      Sáb: 9:00 – 14:00
                    </div>
                  </div>
                </div>

                {/* Teléfono */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{ color: "var(--damage-sand)", marginTop: 2, flexShrink: 0 }}>
                    <IconPhone />
                  </span>
                  <div>
                    <div style={{
                      fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700,
                      letterSpacing: "0.12em", textTransform: "uppercase",
                      color: "var(--damage-sand-dk)", marginBottom: 3,
                    }}>
                      Contacto
                    </div>
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank" rel="noopener noreferrer"
                      style={{
                        fontFamily: "'Barlow', sans-serif", fontSize: 13,
                        color: "var(--text-muted)", textDecoration: "none",
                        transition: "color 0.15s",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = "#25D366")}
                      onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}
                    >
                      WhatsApp {formattedNumber}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Col 2 – Mapa */}
          <div style={{
            display: "flex", flexDirection: "column",
            minWidth: 0,   // ← importante para que el mapa no se desborde
          }}>
            <div style={{
              fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: "0.08em",
              color: "var(--text-main)", marginBottom: 18, lineHeight: 1,
            }}>
              Ubicación
            </div>

            <div style={{
              position: "relative",
              width: "100%",
              maxWidth: "640px",          // ← el mapa no se estirará más de esto
              aspectRatio: "16 / 9",
              borderRadius: 6,
              overflow: "hidden",
              border: "1px solid var(--damage-border)",
              boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
              minHeight: 250,
              alignSelf: "center",        // centrado dentro de la columna si sobra espacio
            }}>
              <iframe
                title="Ubicación DAMAGE Artes Gráficas"
                src={MAPS_EMBED_URL}
                width="100%"
                height="100%"
                style={{
                  display: "block", border: 0,
                  position: "absolute", inset: 0,
                  filter: "grayscale(20%) contrast(1.05)",
                }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <span style={{
                position: "absolute", inset: "0 0 auto 0", height: 3,
                background: "var(--damage-sand)", borderRadius: "6px 6px 0 0",
                pointerEvents: "none", zIndex: 2,
              }} />
            </div>

            <a
              href={MAPS_SHARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                marginTop: 12,
                fontFamily: "'Barlow', sans-serif", fontSize: 11, fontWeight: 700,
                letterSpacing: "0.06em", textTransform: "uppercase",
                color: "var(--damage-sand-dk)", textDecoration: "none",
                transition: "color 0.15s", alignSelf: "flex-start",
              }}
              onMouseEnter={e => (e.currentTarget.style.color = "var(--damage-sand)")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--damage-sand-dk)")}
            >
              <IconExternalLink /> Abrir en Google Maps
            </a>
          </div>
        </div>
      </div>

      <style>{`
        .footer-cols {
          grid-template-columns: 1fr;
        }
        @media (min-width: 768px) {   /* ← breakpoint un poco más grande para evitar columna apretada */
          .footer-cols {
            grid-template-columns: 1fr 1fr;   /* proporción igualada */
            align-items: start;
          }
        }
      `}</style>
    </footer>
  );
}