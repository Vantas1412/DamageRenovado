// src/pages/inicio/SocialSection.tsx
import { SOCIAL } from "./InicioData";

export default function SocialSection() {
  return (
    <section style={{
      borderBottom: "1px solid var(--damage-border)",
      background: "var(--bg-carbon)",
      transition: "background 0.35s ease",
    }}>
      {/* Contenedor centrado con ancho máximo */}
      <div style={{
        padding: "44px 20px",
        maxWidth: "960px",      // ← evita el estiramiento excesivo
        margin: "0 auto",        // ← centra el bloque
      }}>

        {/* Encabezado */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
          <span style={{
            fontFamily: "'Barlow', sans-serif",
            fontSize: 9, fontWeight: 700,
            letterSpacing: "0.22em", textTransform: "uppercase",
            color: "var(--damage-sand-dk)",
          }}>
            Encontranos en
          </span>
          <div style={{ flex: 1, height: 1, background: "var(--damage-border)" }} />
        </div>

        {/* Cards de redes */}
        <div style={{ display: "grid", gap: 12 }} className="social-grid">
          {SOCIAL.map(({ label, href, color, bg, border, icon, desc }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",   // ← centra verticalmente ícono, texto y flecha
                gap: 16,
                padding: "18px 20px",
                borderRadius: 6,
                border: `1px solid ${border}`,
                background: bg,
                textDecoration: "none",
                overflow: "hidden",
                minHeight: 80,           // ← altura uniforme
                transition: "transform 0.18s, box-shadow 0.18s, border-color 0.18s",
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = "translateY(-2px)";
                el.style.boxShadow = "var(--shadow-card)";
                el.style.borderColor = color;
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = "translateY(0)";
                el.style.boxShadow = "none";
                el.style.borderColor = border;
              }}
            >
              {/* Fondo decorativo */}
              <div style={{
                position: "absolute", right: -16, top: "50%",
                transform: "translateY(-50%)",
                width: 80, height: 80,
                borderRadius: "50%",
                border: `2px solid ${color}`,
                opacity: 0.06,
                pointerEvents: "none",
              }} />

              {/* Ícono */}
              <div style={{
                width: 44, height: 44, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                borderRadius: "50%",
                border: `1px solid ${border}`,
                color: color,
              }}>
                {icon}
              </div>

              {/* Texto */}
              <div>
                <div style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 17, letterSpacing: "0.1em",
                  color: color, lineHeight: 1,
                }}>
                  {label}
                </div>
                <div style={{
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: 12, marginTop: 4,
                  color: "var(--text-muted)",
                }}>
                  {desc}
                </div>
              </div>

              {/* Flecha sutil */}
              <svg
                style={{ marginLeft: "auto", color: color, opacity: 0.5, flexShrink: 0 }}
                width="14" height="14" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round"
              >
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </a>
          ))}
        </div>
      </div>

      <style>{`
        .social-grid {
          grid-template-columns: 1fr;
        }
        @media (min-width: 560px) {
          .social-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
    </section>
  );
}