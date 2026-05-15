// src/pages/inicio/CategoriasSection.tsx
import { useNavigate } from "react-router-dom";
import { CATEGORIAS, ArrowRight } from "./InicioData";

export default function CategoriasSection() {
  const navigate = useNavigate();

  return (
    <section style={{ borderBottom: "1px solid var(--damage-border)", transition: "background 0.35s ease" }}>
      {/* Contenedor más ancho y menos centrado */}
      <div style={{
        padding: "56px 24px",        // un poco más de respiro lateral
        maxWidth: "1240px",          // más ancho, evita que se vea encajonado
        margin: "0 auto",
      }}>

        {/* Header */}
        <div style={{ marginBottom: 36, display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <span style={{
              display: "inline-block", marginBottom: 10,
              padding: "4px 12px",
              fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700,
              letterSpacing: "0.22em", textTransform: "uppercase",
              borderRadius: 3, border: "1px solid var(--damage-border-md)",
              color: "var(--damage-sand)", background: "var(--input-bg)",
            }}>
              Catálogo
            </span>
            <h2 style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(30px, 5vw, 44px)",
              letterSpacing: "0.06em", lineHeight: 1,
              color: "var(--text-main)", margin: 0,
            }}>
              Líneas de{" "}
              <em style={{ fontStyle: "normal", color: "var(--damage-sand)" }}>productos</em>
            </h2>
          </div>
          <button
            onClick={() => navigate("/productos")}
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "10px 20px",
              fontFamily: "'Bebas Neue', sans-serif", fontSize: 14, letterSpacing: "0.1em",
              border: "1px solid var(--damage-border-md)", borderRadius: 4,
              background: "transparent", color: "var(--damage-sand-dk)",
              cursor: "pointer", transition: "border-color 0.2s, background 0.2s, color 0.2s",
            }}
            onMouseEnter={e => {
              const el = e.currentTarget;
              el.style.borderColor = "var(--damage-sand)";
              el.style.color = "var(--damage-sand)";
              el.style.background = "var(--input-bg)";
            }}
            onMouseLeave={e => {
              const el = e.currentTarget;
              el.style.borderColor = "var(--damage-border-md)";
              el.style.color = "var(--damage-sand-dk)";
              el.style.background = "transparent";
            }}
          >
            Ver todo <ArrowRight />
          </button>
        </div>

        {/* Grid de 4 columnas con tarjetas más compactas */}
        <div style={{ display: "grid", gap: 12 }} className="cat-grid">
          {CATEGORIAS.map(({ icon, nombre, desc }) => (
            <button
              key={nombre}
              onClick={() => navigate("/productos")}
              style={{
                position: "relative", overflow: "hidden",
                display: "flex", flexDirection: "column", alignItems: "flex-start",
                gap: 12, padding: "20px 16px 18px",        // padding reducido
                background: "var(--bg-carbon)",
                border: "1px solid var(--damage-border)",
                borderRadius: 6, cursor: "pointer", textAlign: "left",
                minHeight: 200,                             // altura mínima más compacta
                transition: "border-color 0.2s, background 0.2s, transform 0.18s, box-shadow 0.18s",
              }}
              onMouseEnter={e => {
                const el = e.currentTarget;
                el.style.borderColor = "var(--damage-sand-dk)";
                el.style.background = "var(--bg-charcoal)";
                el.style.transform = "translateY(-2px)";
                el.style.boxShadow = "var(--shadow-card)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget;
                el.style.borderColor = "var(--damage-border)";
                el.style.background = "var(--bg-carbon)";
                el.style.transform = "translateY(0)";
                el.style.boxShadow = "none";
              }}
            >
              {/* Franja dorada top */}
              <span style={{ position: "absolute", inset: "0 0 auto 0", height: 2, background: "var(--damage-border-md)", borderRadius: "6px 6px 0 0", transition: "background 0.2s" }} />

              {/* Icono un poco más pequeño */}
              <div style={{
                width: 40, height: 40,
                display: "flex", alignItems: "center", justifyContent: "center",
                borderRadius: 8,
                border: "1px solid var(--damage-border-md)",
                background: "var(--input-bg)",
                color: "var(--damage-sand)",
              }}>
                {icon}
              </div>

              {/* Texto con tamaños ajustados */}
              <div>
                <div style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 18, letterSpacing: "0.08em",    // un poco más pequeño
                  color: "var(--text-main)", lineHeight: 1, marginBottom: 6,
                }}>
                  {nombre}
                </div>
                <div style={{
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: 12, lineHeight: 1.6,           // un poco más pequeño
                  color: "var(--text-muted)",
                }}>
                  {desc}
                </div>
              </div>

              {/* Flecha */}
              <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 6, color: "var(--damage-sand-dk)", fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Ver productos <ArrowRight />
              </div>
            </button>
          ))}
        </div>
      </div>

      <style>{`
        .cat-grid { grid-template-columns: 1fr; }
        @media (min-width: 560px)  { .cat-grid { grid-template-columns: repeat(2, 1fr); } }
        /* 4 columnas exactas, ahora caben sin caerse */
        @media (min-width: 1024px) { .cat-grid { grid-template-columns: repeat(4, 1fr); } }
      `}</style>
    </section>
  );
}