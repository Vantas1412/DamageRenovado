// src/pages/inicio/FeaturesSection.tsx
import { FEATURES, STEPS } from "./InicioData";

export default function FeaturesSection() {
  return (
    <section style={{
      borderBottom: "1px solid var(--damage-border)",
      background: "var(--bg-carbon)",
      transition: "background 0.35s ease",
    }}>
      {/* Contenedor más ancho, menos centrado */}
      <div style={{
        padding: "56px 24px",        // un poco más de respiro lateral
        maxWidth: "1240px",          // más ancho que antes
        margin: "0 auto",
      }}>

        {/* ── Features grid ── */}
        <div style={{ marginBottom: 52 }}>
          <div style={{ marginBottom: 36 }}>
            <span style={{
              display: "inline-block", marginBottom: 10,
              padding: "4px 12px",
              fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700,
              letterSpacing: "0.22em", textTransform: "uppercase",
              borderRadius: 3, border: "1px solid var(--damage-border-md)",
              color: "var(--damage-sand)", background: "var(--input-bg)",
            }}>
              Por qué elegirnos
            </span>
            <h2 style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(28px, 4.5vw, 40px)",
              letterSpacing: "0.06em", lineHeight: 1,
              color: "var(--text-main)", margin: 0,
            }}>
              Calidad que{" "}
              <em style={{ fontStyle: "normal", color: "var(--damage-sand)" }}>se nota</em>
            </h2>
          </div>

          <div style={{ display: "grid", gap: 12 }} className="feat-grid">
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} style={{
                display: "flex", gap: 14, alignItems: "flex-start",
                padding: "18px 16px",               // más compacto
                border: "1px solid var(--damage-border)",
                borderRadius: 6,
                background: "var(--bg-base)",
                transition: "border-color 0.2s",
                minHeight: 110,
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--damage-border-md)")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--damage-border)")}
              >
                <div style={{
                  width: 36, height: 36, flexShrink: 0,   // icono un poco más pequeño
                  display: "flex", alignItems: "center", justifyContent: "center",
                  borderRadius: 8,
                  border: "1px solid var(--damage-border-md)",
                  background: "var(--input-bg)",
                  color: "var(--damage-sand)",
                }}>
                  {icon}
                </div>
                <div>
                  <div style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 16, letterSpacing: "0.08em",   // fuente algo menor
                    color: "var(--text-main)", marginBottom: 5,
                  }}>
                    {title}
                  </div>
                  <div style={{
                    fontFamily: "'Barlow', sans-serif",
                    fontSize: 12, lineHeight: 1.6,           // un punto menos
                    color: "var(--text-muted)",
                  }}>
                    {desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Proceso (sin cambios) ── */}
        <div>
          <div style={{ marginBottom: 28 }}>
            <span style={{
              display: "inline-block", marginBottom: 10,
              padding: "4px 12px",
              fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700,
              letterSpacing: "0.22em", textTransform: "uppercase",
              borderRadius: 3, border: "1px solid var(--damage-border-md)",
              color: "var(--damage-sand)", background: "var(--input-bg)",
            }}>
              Proceso
            </span>
            <h2 style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(26px, 4vw, 36px)",
              letterSpacing: "0.06em", lineHeight: 1,
              color: "var(--text-main)", margin: 0,
            }}>
              ¿Cómo trabajamos?
            </h2>
          </div>

          <div style={{ display: "grid", gap: 2 }} className="steps-grid">
            {STEPS.map((step, i) => (
              <div key={step} style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "20px 24px",
                border: "1px solid var(--damage-border)",
                borderRadius: 5,
                background: "var(--bg-base)",
                position: "relative",
                overflow: "hidden",
              }}>
                {/* Número grande de fondo */}
                <div style={{
                  position: "absolute", right: 16, top: "50%",
                  transform: "translateY(-50%)",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 72, lineHeight: 1,
                  letterSpacing: "-0.02em",
                  color: "var(--damage-sand)",
                  opacity: 0.05,
                  pointerEvents: "none", userSelect: "none",
                }}>
                  {i + 1}
                </div>

                {/* Número visible */}
                <div style={{
                  width: 36, height: 36, flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  borderRadius: "50%",
                  border: "1px solid var(--damage-border-md)",
                  background: "var(--input-bg)",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 18, letterSpacing: "0.06em",
                  color: "var(--damage-sand)",
                }}>
                  {i + 1}
                </div>

                <div style={{
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: 14, fontWeight: 600,
                  color: "var(--text-muted)",
                  letterSpacing: "0.02em",
                }}>
                  {step}
                </div>

                {/* Conector */}
                {i < STEPS.length - 1 && (
                  <svg
                    style={{ marginLeft: "auto", color: "var(--damage-sand-dk)", opacity: 0.4, flexShrink: 0 }}
                    width="14" height="14" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                )}
                {i === STEPS.length - 1 && (
                  <svg
                    style={{ marginLeft: "auto", color: "#4aa870", flexShrink: 0 }}
                    width="16" height="16" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2.5"
                    strokeLinecap="round" strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .feat-grid  { grid-template-columns: 1fr; }
        .steps-grid { grid-template-columns: 1fr; }
        @media (min-width: 640px) {
          .feat-grid  { grid-template-columns: repeat(2, 1fr); }
          .steps-grid { grid-template-columns: repeat(2, 1fr); }
        }
        /* 4 columnas en escritorio para que quepan en una línea */
        @media (min-width: 1024px) {
          .feat-grid  { grid-template-columns: repeat(4, 1fr); }
          .steps-grid { grid-template-columns: repeat(4, 1fr); }
        }
      `}</style>
    </section>
  );
}