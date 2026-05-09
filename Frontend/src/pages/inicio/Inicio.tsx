import { useNavigate } from "react-router-dom";
import { useAuth } from "../../App";

/* ─── SVG Icons ─────────────────────────────────────────────── */
const IconBag = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 01-8 0"/>
  </svg>
);
const IconBook = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
    <line x1="8" y1="7" x2="16" y2="7"/>
    <line x1="8" y1="11" x2="13" y2="11"/>
  </svg>
);
const IconGift = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 12 20 22 4 22 4 12"/>
    <rect x="2" y="7" width="20" height="5"/>
    <line x1="12" y1="22" x2="12" y2="7"/>
    <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z"/>
    <path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z"/>
  </svg>
);
const IconShirt = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.57a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.57a2 2 0 00-1.34-2.23z"/>
  </svg>
);
const IconStar = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const IconPrint = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 6 2 18 2 18 9"/>
    <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
    <rect x="6" y="14" width="12" height="8"/>
  </svg>
);
const IconEdit = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const IconLayers = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 2 7 12 12 22 7 12 2"/>
    <polyline points="2 17 12 22 22 17"/>
    <polyline points="2 12 12 17 22 12"/>
  </svg>
);
const IconArrowRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
);

/* ─── Data ───────────────────────────────────────────────────── */
const CATEGORIAS = [
  { Icon: IconBag,   nombre: "Bolsos",    desc: "Bolsos y mochilas sublimadas en tocuyo con diseños únicos y personalizados." },
  { Icon: IconBook,  nombre: "Papelería", desc: "Libretas, agendas y útiles con sublimación de alta definición." },
  { Icon: IconGift,  nombre: "Regalos",   desc: "Productos personalizados perfectos para toda ocasión especial." },
  { Icon: IconShirt, nombre: "Ropa",      desc: "Camisetas, polos y prendas en tocuyo con sublimación premium." },
];

const FEATURES = [
  { Icon: IconBag,    title: "Confección en tocuyo",   desc: "Fabricamos en tela tocuyo de primera calidad, resistente y suave." },
  { Icon: IconPrint,  title: "Sublimación HD",          desc: "Tecnología que garantiza colores vivos, duraderos y sin deformaciones." },
  { Icon: IconEdit,   title: "Diseño personalizado",    desc: "Aceptamos archivos o diseñamos desde cero para ti." },
  { Icon: IconLayers, title: "Pedidos al por mayor",    desc: "Producción en lote para empresas, eventos y regalos corporativos." },
];

const STEPS = ["Elegís el producto", "Enviás tu diseño", "Producimos", "Te entregamos"];

/* ─── Component ─────────────────────────────────────────────── */
export default function Inicio() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  return (
    <>
      <style>{`
        /* ── Tokens ── */
        .inicio {
          min-height: 100vh;
          background: var(--damage-black);
          color: var(--damage-cream);
          overflow-x: hidden;
        }

        /* ── Badges ── */
        .badge {
          display: inline-block;
          padding: 4px 12px;
          font-family: 'Barlow', sans-serif;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--damage-sand);
          background: rgba(201,169,110,0.10);
          border: 1px solid rgba(201,169,110,0.22);
          border-radius: 2px;
        }

        /* ── Buttons ── */
        .btn-primary {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 12px 24px;
          background: var(--damage-sand);
          color: var(--damage-black);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 16px;
          letter-spacing: 0.12em;
          border: none; border-radius: 2px; cursor: pointer;
          transition: background 0.2s, transform 0.15s;
        }
        .btn-primary:hover  { background: var(--damage-sand-lt); }
        .btn-primary:active { transform: scale(0.98); }

        .btn-ghost {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 22px;
          background: transparent;
          color: var(--damage-sand);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 16px;
          letter-spacing: 0.12em;
          border: 1px solid rgba(201,169,110,0.35);
          border-radius: 2px; cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }
        .btn-ghost:hover {
          background: rgba(201,169,110,0.08);
          border-color: rgba(201,169,110,0.6);
        }

        .btn-danger {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 22px;
          background: transparent;
          color: #c0504a;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 16px;
          letter-spacing: 0.12em;
          border: 1px solid rgba(192,80,74,0.35);
          border-radius: 2px; cursor: pointer;
          transition: background 0.2s;
        }
        .btn-danger:hover { background: rgba(192,80,74,0.08); }

        /* ── Section divider ── */
        .section-divider {
          border: none;
          border-top: 1px solid var(--damage-border);
          margin: 0;
        }

        /* ── Hero ── */
        .hero {
          position: relative;
          min-height: 88vh;
          display: flex;
          align-items: center;
          overflow: hidden;
        }
        .hero-noise {
          position: absolute; inset: 0; z-index: 0;
          background-image: repeating-linear-gradient(
            0deg, transparent, transparent 23px,
            rgba(201,169,110,0.025) 23px, rgba(201,169,110,0.025) 24px
          ),
          repeating-linear-gradient(
            90deg, transparent, transparent 23px,
            rgba(201,169,110,0.025) 23px, rgba(201,169,110,0.025) 24px
          );
        }
        .hero-glow {
          position: absolute; inset: 0; z-index: 0;
          background: radial-gradient(ellipse 60% 50% at 20% 40%, rgba(201,169,110,0.07) 0%, transparent 70%);
        }
        .hero-inner {
          position: relative; z-index: 1;
          max-width: 1200px; margin: 0 auto;
          padding: 80px 1.5rem;
          width: 100%;
          display: grid;
          grid-template-columns: 1fr;
          gap: 48px;
          align-items: center;
        }
        @media (min-width: 1024px) {
          .hero-inner { grid-template-columns: 1fr 1fr; }
        }
        .hero-brand {
          display: flex; align-items: center; gap: 14px;
          margin-bottom: 12px;
        }
        .hero-logo {
          width: 50px; height: 50px;
          border-radius: 3px; object-fit: cover;
          border: 1px solid var(--damage-border-md);
        }
        .hero-brand-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px; letter-spacing: 0.14em;
          color: var(--damage-cream);
          line-height: 1;
        }
        .hero-brand-name span { color: var(--damage-sand); }
        .hero-brand-sub {
          font-size: 9px; letter-spacing: 0.22em;
          text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-top: 3px;
        }
        .hero-h1 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(52px, 8vw, 90px);
          letter-spacing: 0.04em;
          line-height: 0.92;
          color: var(--damage-cream);
          margin: 20px 0 0;
        }
        .hero-h1 em {
          font-style: italic;
          color: var(--damage-sand);
        }
        .hero-desc {
          font-size: 16px;
          color: rgba(240,230,208,0.55);
          line-height: 1.7;
          max-width: 480px;
          margin: 20px 0 32px;
        }
        .hero-desc strong { color: var(--damage-sand); font-weight: 600; }
        .hero-actions { display: flex; flex-wrap: wrap; gap: 10px; }

        /* Hero card */
        .hero-card {
          display: none;
          background: var(--damage-carbon);
          border: 1px solid var(--damage-border-md);
          border-radius: 4px;
          padding: 40px;
          position: relative;
          overflow: hidden;
        }
        @media (min-width: 1024px) { .hero-card { display: block; } }
        .hero-card::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 3px;
          background: var(--damage-sand);
        }
        .hero-card-number {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 100px; letter-spacing: -2px; line-height: 1;
          color: var(--damage-sand);
          opacity: 0.9;
        }
        .hero-card-label {
          font-size: 10px; letter-spacing: 0.25em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-top: 4px; margin-bottom: 28px;
        }
        .hero-card-tags { display: flex; flex-wrap: wrap; gap: 8px; }
        .hero-tag {
          padding: 6px 14px;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px;
        }
        .hero-card-corner {
          position: absolute; bottom: -20px; right: -20px;
          width: 120px; height: 120px;
          border-radius: 50%;
          border: 1px solid var(--damage-border);
        }

        /* ── Stats ── */
        .stats {
          border-top: 1px solid var(--damage-border);
          border-bottom: 1px solid var(--damage-border);
          background: rgba(255,255,255,0.01);
        }
        .stats-inner {
          max-width: 1200px; margin: 0 auto;
          padding: 32px 1.5rem;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }
        @media (min-width: 768px) { .stats-inner { grid-template-columns: repeat(4, 1fr); } }
        .stat { text-align: center; }
        .stat-n {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 32px; letter-spacing: 0.06em;
          color: var(--damage-sand);
        }
        .stat-label {
          font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase;
          color: rgba(201,169,110,0.5);
          margin-top: 2px;
        }

        /* ── Section heading ── */
        .section {
          padding: 80px 0;
        }
        .section-inner {
          max-width: 1200px; margin: 0 auto;
          padding: 0 1.5rem;
        }
        .section-head {
          text-align: center;
          margin-bottom: 48px;
        }
        .section-head h2 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(36px, 5vw, 52px);
          letter-spacing: 0.06em;
          color: var(--damage-cream);
          margin: 12px 0 0;
          line-height: 1;
        }
        .section-head h2 em { font-style: italic; color: var(--damage-sand); }

        /* ── Categorías grid ── */
        .cat-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1px;
          background: var(--damage-border);
          border: 1px solid var(--damage-border);
        }
        @media (min-width: 640px)  { .cat-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (min-width: 1024px) { .cat-grid { grid-template-columns: repeat(4, 1fr); } }
        .cat-card {
          background: var(--damage-carbon);
          padding: 32px 28px;
          position: relative;
          overflow: hidden;
          transition: background 0.25s;
        }
        .cat-card:hover { background: var(--damage-charcoal); }
        .cat-card::after {
          content: '';
          position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
          background: var(--damage-sand);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.3s ease;
        }
        .cat-card:hover::after { transform: scaleX(1); }
        .cat-icon {
          color: var(--damage-sand);
          margin-bottom: 20px;
          opacity: 0.85;
        }
        .cat-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px; letter-spacing: 0.1em;
          color: var(--damage-cream);
          margin-bottom: 10px;
        }
        .cat-desc {
          font-size: 13px; line-height: 1.65;
          color: rgba(240,230,208,0.45);
          margin-bottom: 20px;
        }
        .cat-link {
          display: inline-flex; align-items: center; gap: 6px;
          background: none; border: none; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.12em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          transition: color 0.2s;
          padding: 0;
        }
        .cat-link:hover { color: var(--damage-sand); }

        /* ── About ── */
        .about-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 48px;
          align-items: center;
        }
        @media (min-width: 1024px) { .about-grid { grid-template-columns: 1fr 1fr; } }
        .about-img-wrap {
          aspect-ratio: 1;
          background: var(--damage-carbon);
          border: 1px solid var(--damage-border-md);
          display: flex; align-items: center; justify-content: center;
          padding: 48px;
          position: relative;
        }
        .about-img-wrap::before {
          content: '';
          position: absolute; top: 12px; left: 12px;
          right: -12px; bottom: -12px;
          border: 1px solid var(--damage-border);
          z-index: -1;
        }
        .about-img-wrap img {
          width: 100%; height: 100%; object-fit: contain;
        }
        .about-content { display: flex; flex-direction: column; gap: 20px; }
        .about-content h2 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(36px, 4vw, 50px);
          letter-spacing: 0.06em;
          color: var(--damage-cream);
          line-height: 1;
          margin: 8px 0 0;
        }
        .about-content h2 em { font-style: italic; color: var(--damage-sand); }
        .about-desc {
          font-size: 15px; line-height: 1.7;
          color: rgba(240,230,208,0.55);
        }
        .about-desc strong { color: var(--damage-sand); font-weight: 600; }
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
          margin-top: 4px;
        }
        .step-item {
          display: flex; align-items: center; gap: 12px;
        }
        .step-num {
          width: 32px; height: 32px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          border: 1px solid var(--damage-border-md);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 16px; letter-spacing: 0.08em;
          color: var(--damage-sand);
          background: rgba(201,169,110,0.06);
        }
        .step-label {
          font-size: 13px; font-weight: 600;
          letter-spacing: 0.04em;
          color: rgba(240,230,208,0.7);
        }

        /* ── Features ── */
        .features-grid {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          gap: 0;
          border: 1px solid var(--damage-border);
        }
        @media (min-width: 640px)  { .features-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (min-width: 1024px) { .features-grid { grid-template-columns: repeat(4, 1fr); } }
        .feature-card {
          padding: 32px 24px;
          border-right: 1px solid var(--damage-border);
          border-bottom: 1px solid var(--damage-border);
          text-align: center;
          transition: background 0.2s;
        }
        .feature-card:hover { background: rgba(201,169,110,0.04); }
        .feature-icon {
          display: inline-flex;
          align-items: center; justify-content: center;
          width: 48px; height: 48px;
          border: 1px solid var(--damage-border-md);
          color: var(--damage-sand);
          margin: 0 auto 20px;
          background: rgba(201,169,110,0.05);
        }
        .feature-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 18px; letter-spacing: 0.1em;
          color: var(--damage-cream);
          margin-bottom: 10px;
        }
        .feature-desc {
          font-size: 13px; line-height: 1.65;
          color: rgba(240,230,208,0.4);
        }

        /* ── CTA ── */
        .cta {
          padding: 80px 0;
          text-align: center;
          border-top: 1px solid var(--damage-border);
          position: relative; overflow: hidden;
          background: var(--damage-carbon);
        }
        .cta::before {
          content: 'DAMAGE';
          position: absolute;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 200px; letter-spacing: 0.05em;
          color: rgba(201,169,110,0.04);
          left: 50%; top: 50%;
          transform: translate(-50%, -50%);
          white-space: nowrap;
          pointer-events: none;
          z-index: 0;
        }
        .cta-inner { position: relative; z-index: 1; }
        .cta h2 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(38px, 5vw, 60px);
          letter-spacing: 0.06em;
          color: var(--damage-cream);
          margin-bottom: 32px;
          line-height: 1;
        }
        .cta h2 em { font-style: italic; color: var(--damage-sand); }
      `}</style>

      <div className="inicio">

        {/* ── HERO ─────────────────────────────────────────── */}
        <section className="hero">
          <div className="hero-noise" />
          <div className="hero-glow" />
          <div className="hero-inner">
            <div>
              <div className="hero-brand">
                <img src="/logo.jpeg" alt="Damage Sublimación" className="hero-logo" />
                <div>
                  <div className="hero-brand-name">D<span>AMAGE</span></div>
                  <div className="hero-brand-sub">Artes Gráficas y Diseño · Bolivia</div>
                </div>
              </div>
              <span className="badge">Sublimación · Bolivia</span>
              <h1 className="hero-h1">
                Diseños que<br />
                <em>subliman</em><br />
                tu marca
              </h1>
              <p className="hero-desc">
                Confeccionamos en <strong>tocuyo</strong> y sublimamos con tecnología de alta definición.
                Bolsos, ropa, papelería y regalos con tu diseño o el nuestro.
              </p>
              <div className="hero-actions">
                <button className="btn-primary" onClick={() => navigate("/productos")}>
                  Ver Catálogo <IconArrowRight />
                </button>
                <button className="btn-ghost" onClick={() => navigate("/contacto")}>
                  Pedir Cotización
                </button>
                {!isAuthenticated ? (
                  <button className="btn-ghost" onClick={() => navigate("/admin/login")}>
                    Iniciar Sesión
                  </button>
                ) : (
                  <>
                    <button className="btn-ghost" onClick={() => navigate("/admin")}>
                      Panel Admin
                    </button>
                    <button className="btn-danger" onClick={() => { logout(); navigate("/"); }}>
                      Cerrar Sesión
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="hero-card">
              <div style={{ borderBottom: "1px solid var(--damage-border)", paddingBottom: "24px", marginBottom: "24px" }}>
                <span className="badge">Producción propia</span>
              </div>
              <div className="hero-card-number">4</div>
              <div className="hero-card-label">Líneas de productos</div>
              <div className="hero-card-tags">
                {["Bolsos", "Ropa", "Regalos", "Papelería"].map(t => (
                  <span key={t} className="hero-tag">{t}</span>
                ))}
              </div>
              <div className="hero-card-corner" />
            </div>
          </div>
        </section>

        {/* ── STATS ─────────────────────────────────────────── */}
        <div className="stats">
          <div className="stats-inner">
            {[
              { n: "100%", label: "Producción propia" },
              { n: "4",    label: "Líneas de productos" },
              { n: "Bs.",  label: "Precios accesibles" },
              { n: "✓",   label: "Pedidos personalizados" },
            ].map(({ n, label }) => (
              <div key={label} className="stat">
                <div className="stat-n">{n}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── CATEGORÍAS ────────────────────────────────────── */}
        <section className="section" style={{ borderTop: "1px solid var(--damage-border)" }}>
          <div className="section-inner">
            <div className="section-head">
              <span className="badge">Nuestras líneas</span>
              <h2>¿Qué <em>producimos</em>?</h2>
            </div>
            <div className="cat-grid">
              {CATEGORIAS.map(({ Icon, nombre, desc }) => (
                <div key={nombre} className="cat-card">
                  <div className="cat-icon"><Icon /></div>
                  <div className="cat-name">{nombre}</div>
                  <p className="cat-desc">{desc}</p>
                  <button className="cat-link" onClick={() => navigate("/productos")}>
                    Ver productos <IconArrowRight />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ABOUT ─────────────────────────────────────────── */}
        <section className="section" style={{ borderTop: "1px solid var(--damage-border)" }}>
          <div className="section-inner">
            <div className="about-grid">
              <div className="about-img-wrap">
                <img src="/logo.jpeg" alt="Damage Sublimación" />
              </div>
              <div className="about-content">
                <span className="badge">Quiénes somos</span>
                <h2>Confección propia,<br />diseño <em>original</em></h2>
                <p className="about-desc">
                  Somos una empresa boliviana especializada en la confección en <strong>tocuyo</strong> y
                  sublimación de alta calidad. Cada pieza es fabricada en nuestro taller con materiales seleccionados.
                </p>
                <div className="steps-grid">
                  {STEPS.map((step, i) => (
                    <div key={step} className="step-item">
                      <div className="step-num">{i + 1}</div>
                      <span className="step-label">{step}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: "8px" }}>
                  <button className="btn-ghost" onClick={() => navigate("/contacto")}>
                    Solicitar cotización <IconArrowRight />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── FEATURES ──────────────────────────────────────── */}
        <section className="section" style={{ borderTop: "1px solid var(--damage-border)", background: "rgba(255,255,255,0.01)" }}>
          <div className="section-inner">
            <div className="section-head">
              <span className="badge">¿Por qué elegirnos?</span>
              <h2>Lo que nos <em>diferencia</em></h2>
            </div>
            <div className="features-grid">
              {FEATURES.map(({ Icon, title, desc }) => (
                <div key={title} className="feature-card">
                  <div className="feature-icon"><Icon /></div>
                  <div className="feature-title">{title}</div>
                  <p className="feature-desc">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────── */}
        <section className="cta">
          <div className="cta-inner">
            <h2>¿Listo para <em>personalizar</em><br />tu pedido?</h2>
            <button className="btn-primary" onClick={() => navigate("/contacto")}>
              Pedir Cotización <IconArrowRight />
            </button>
          </div>
        </section>

      </div>
    </>
  );
}