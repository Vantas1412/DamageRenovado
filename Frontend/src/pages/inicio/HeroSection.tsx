// src/pages/inicio/HeroSection.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DamageLogo, { DamageWordmark } from "../../components/DamageLogo";
import { ArrowRight } from "./InicioData";
import { apiService } from "../../services/apiService";
import type { ProductoWithImagenes } from "../../types/types";

const BASE_URL = import.meta.env.VITE_API_URL as string;

function getImageUrl(img: { imagen_path: string; url?: string } | null | undefined): string {
  if (!img) return "";
  if (img.url?.includes("/api/storage/productos/")) return img.url;
  const filename = (img.imagen_path ?? "").split("/").pop() || "";
  return filename ? `${BASE_URL}/api/storage/productos/${filename}` : "";
}

interface ProductCardData {
  id: number;
  categoria: string;
  descripcion: string;
  imgUrl: string;
}

function getCategoryName(p: ProductoWithImagenes): string {
  if (typeof p.categoria === 'object' && p.categoria?.nombre) {
    return p.categoria.nombre;
  }
  return (p as any).categoria ?? 'Sin categoría';
}

function getProductCards(productos: ProductoWithImagenes[]): ProductCardData[] {
  return productos
    .filter(p => p.imagen_principal || (p.imagenes && p.imagenes.length > 0))
    .map(p => ({
      id: p.id,
      categoria: getCategoryName(p),
      descripcion: p.descripcion,
      imgUrl: getImageUrl(p.imagen_principal ?? p.imagenes?.[0] ?? null),
    }));
}

const ChevronLeftIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const ChevronRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const STATS = [
  { value: "HD", label: "Sublimación" },
  { value: "100%", label: "Tocuyo" },
  { value: "24h", label: "Cotización" },
  { value: "+500", label: "Diseños" },
];

const FEATURES = [
  {
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
    title: "Diseño personalizado",
    desc: "Adaptamos cada pieza a tu marca o evento, desde el arte hasta el producto final.",
  },
  {
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
      </svg>
    ),
    title: "Bolsos & ropa",
    desc: "Confeccionamos en tocuyo resistente. Costuras reforzadas y cortes limpios.",
  },
  {
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
    title: "Papelería & regalos",
    desc: "Tazas, libretas, cuadernos y artículos corporativos sublimados con nitidez HD.",
  },
  {
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    title: "Entrega rápida",
    desc: "Producción local en La Paz. Coordinamos tiempos para eventos y fechas especiales.",
  },
];

export default function HeroSection() {
  const navigate = useNavigate();

  const [cards, setCards] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    apiService
      .getProductos()
      .then(d => { setCards(getProductCards(d)); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (cards.length < 2) return;
    const id = setInterval(() => setCurrentIndex(i => (i + 1) % cards.length), 4500);
    return () => clearInterval(id);
  }, [cards.length]);

  const goTo = (index: number) => {
    if (isAnimating || cards.length === 0) return;
    setIsAnimating(true);
    setTimeout(() => { setCurrentIndex(index); setIsAnimating(false); }, 180);
  };

  const next = () => goTo((currentIndex + 1) % cards.length);
  const prev = () => goTo((currentIndex - 1 + cards.length) % cards.length);

  const currentCard = cards[currentIndex] || null;

  const btnPrimary = "inline-flex items-center gap-2 px-5 py-2.5 font-['Bebas_Neue'] text-sm tracking-widest rounded cursor-pointer border-none transition-colors duration-200";
  const btnOutline = "inline-flex items-center gap-2 px-4 py-2.5 font-['Bebas_Neue'] text-sm tracking-widest rounded cursor-pointer transition-colors duration-200 border";

  return (
    <section className="relative flex flex-col lg:flex-row overflow-hidden" style={{ minHeight: "100vh" }}>

      {/* ═══ IZQUIERDA (58%) ═══ */}
      <div
        className="relative z-10 flex flex-col w-full lg:w-[58%] shrink-0 px-8 lg:px-12"
        style={{
          background: "var(--bg-base)",
          borderRight: "1px solid var(--damage-border)",
          minHeight: "100vh",
        }}
      >
        {/* Textura grid */}
        <div className="absolute inset-0 pointer-events-none opacity-40" style={{
          backgroundImage: `repeating-linear-gradient(0deg,transparent,transparent 23px,var(--border) 23px,var(--border) 24px),
                            repeating-linear-gradient(90deg,transparent,transparent 23px,var(--border) 23px,var(--border) 24px)`,
        }} />
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse 80% 60% at 10% 60%, rgba(201,169,110,0.07) 0%, transparent 70%)",
        }} />

        {/* ── BLOQUE 1: Logo + headline + botones ── */}
        <div className="relative flex flex-col gap-4 pt-12 pb-8" style={{ borderBottom: "1px solid var(--damage-border)" }}>
          <div className="flex items-center gap-3">
            <DamageLogo size={48} />
            <div className="flex flex-col gap-0.5">
              <DamageWordmark height={26} />
              <span className="font-['Barlow'] font-semibold tracking-[0.2em] uppercase" style={{ fontSize: 7, color: "var(--damage-sand-dk)" }}>
                Sublimación · Artes Gráficas
              </span>
            </div>
          </div>

          <span className="self-start px-3 py-1 rounded font-['Barlow'] font-bold tracking-[0.18em] uppercase"
            style={{ fontSize: 8, border: "1px solid var(--damage-border-md)", color: "var(--damage-sand)", background: "var(--input-bg)" }}>
            La Paz · Bolivia
          </span>

          <h1 className="font-['Bebas_Neue'] leading-[0.88] tracking-wide m-0"
            style={{ fontSize: "clamp(52px, 6vw, 80px)", color: "var(--text-main)" }}>
            Diseños que<br />
            <em className="not-italic" style={{ color: "var(--damage-sand)" }}>subliman</em><br />
            tu marca
          </h1>

          <p className="font-['Barlow'] leading-relaxed m-0 max-w-md"
            style={{ fontSize: 14, color: "var(--text-muted)" }}>
            Confeccionamos en <strong style={{ color: "var(--damage-sand)", fontWeight: 600 }}>tocuyo</strong> y sublimamos con tecnología HD. Bolsos, ropa, papelería y regalos con identidad propia.
          </p>

          <div className="flex flex-wrap gap-2">
            <button className={btnPrimary} style={{ background: "var(--damage-sand)", color: "var(--bg-base)" }}
              onClick={() => navigate("/productos")}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--damage-sand-lt)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--damage-sand)")}>
              Ver catálogo <ArrowRight />
            </button>
            <button className={btnOutline} style={{ color: "var(--damage-sand)", borderColor: "var(--damage-border-md)", background: "transparent" }}
              onClick={() => navigate("/contacto")}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--input-bg)")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              Cotizar
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["Bolsos", "Ropa", "Papelería", "Regalos"].map(t => (
              <span key={t}
                className="px-2.5 py-1 font-['Barlow'] font-bold tracking-widest uppercase cursor-pointer rounded transition-all duration-150"
                style={{ fontSize: 8, border: "1px solid var(--damage-border)", color: "var(--text-faint)" }}
                onClick={() => navigate("/productos")}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--damage-sand-dk)"; (e.currentTarget as HTMLElement).style.color = "var(--damage-sand)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--damage-border)"; (e.currentTarget as HTMLElement).style.color = "var(--text-faint)"; }}>
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* ── BLOQUE 2: Stats 4 columnas ── */}
        <div className="relative grid grid-cols-4" style={{ borderBottom: "1px solid var(--damage-border)" }}>
          {STATS.map((s, i) => (
            <div key={s.label}
              className="flex flex-col items-center justify-center py-5 text-center"
              style={{ borderRight: i < STATS.length - 1 ? "1px solid var(--damage-border)" : "none" }}>
              <div className="mb-1" style={{ width: 20, height: 2, background: "var(--damage-sand)", opacity: 0.5, margin: "0 auto 6px" }} />
              <span className="font-['Bebas_Neue'] tracking-wider"
                style={{ fontSize: 30, color: "var(--damage-sand)", lineHeight: 1 }}>
                {s.value}
              </span>
              <span className="font-['Barlow'] font-semibold tracking-widest uppercase mt-1"
                style={{ fontSize: 8, color: "var(--text-faint)" }}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ DERECHA — carrusel full-bleed (42%) ═══ */}
      <div className="relative flex-1 w-full lg:w-[42%] flex flex-col"
        style={{ background: "var(--bg-charcoal)", minHeight: "100vh" }}>

        {/* Barra top */}
        <div className="w-full py-2 px-5 flex items-center justify-between shrink-0"
          style={{ borderBottom: "1px solid var(--damage-border)", background: "var(--bg-base)" }}>
          <span className="font-['Barlow'] text-[9px] tracking-[0.1em] uppercase" style={{ color: "var(--text-faint)" }}>
            {loading ? "Cargando..." : cards.length > 0 ? `${cards.length} destacados` : ""}
          </span>
          {cards.length > 0 && (
            <button onClick={() => navigate("/productos")}
              className="font-['Barlow'] text-[9px] font-semibold tracking-[0.08em] uppercase bg-transparent border-none cursor-pointer"
              style={{ color: "var(--damage-sand)" }}>
              Ver todos →
            </button>
          )}
        </div>

        {/* Imagen principal full-bleed */}
        <div className="flex-1 relative overflow-hidden">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border-2 animate-spin"
                style={{ borderColor: "var(--damage-border-md)", borderTopColor: "var(--damage-sand)" }} />
            </div>
          ) : cards.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-['Bebas_Neue'] text-base tracking-widest" style={{ color: "var(--text-faint)" }}>
                Sin productos aún
              </span>
            </div>
          ) : (
            <div className="absolute inset-0 cursor-pointer"
              style={{ opacity: isAnimating ? 0.7 : 1, transition: "opacity 0.18s" }}
              onClick={() => navigate("/productos")}>
              <img src={currentCard?.imgUrl} alt={currentCard?.descripcion}
                className="w-full h-full object-cover"
                onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = "0.15"; }} />
              <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-1.5"
                style={{
                  background: "linear-gradient(to top, rgba(10,9,8,0.93) 0%, rgba(10,9,8,0.4) 55%, transparent 100%)",
                  padding: "32px 20px 16px",
                }}>
                <span className="self-start px-2 py-0.5 rounded-sm font-['Barlow'] font-bold tracking-[0.12em] uppercase"
                  style={{ fontSize: 8, background: "rgba(201,169,110,0.15)", border: "1px solid rgba(201,169,110,0.3)", color: "var(--damage-sand)" }}>
                  {currentCard?.categoria}
                </span>
                <p className="m-0 font-['Bebas_Neue'] tracking-wide leading-tight"
                  style={{ fontSize: 20, color: "var(--text-main)" }}>
                  {currentCard?.descripcion}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Miniaturas 4-col */}
        {cards.length > 1 && (
          <div className="grid grid-cols-4 shrink-0"
            style={{ borderTop: "1px solid var(--damage-border)", height: 80 }}>
            {cards.slice(0, 4).map((card, idx) => (
              <div key={card.id} className="relative cursor-pointer overflow-hidden"
                style={{
                  borderRight: idx < 3 ? "1px solid var(--damage-border)" : "none",
                  outline: idx === currentIndex % 4 ? "2px solid var(--damage-sand)" : "none",
                  outlineOffset: -2,
                }}
                onClick={() => goTo(idx)}>
                <img src={card.imgUrl} alt={card.descripcion}
                  className="w-full h-full object-cover transition-opacity duration-200"
                  style={{ opacity: idx === currentIndex % 4 ? 1 : 0.4 }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = "0.1"; }} />
                {idx === currentIndex % 4 && (
                  <div className="absolute bottom-0 left-0 right-0" style={{ height: 2, background: "var(--damage-sand)" }} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Controles */}
        {cards.length > 1 && (
          <div className="flex items-center justify-between px-4 py-2 shrink-0"
            style={{ borderTop: "1px solid var(--damage-border)", background: "var(--bg-base)" }}>
            <div className="flex items-center gap-1.5">
              <button onClick={prev} disabled={isAnimating} className="p-1.5 rounded"
                style={{ background: "rgba(201,169,110,0.08)", border: "1px solid rgba(201,169,110,0.2)", color: "var(--damage-sand)", cursor: "pointer" }}>
                <ChevronLeftIcon />
              </button>
              <button onClick={next} disabled={isAnimating} className="p-1.5 rounded"
                style={{ background: "rgba(201,169,110,0.08)", border: "1px solid rgba(201,169,110,0.2)", color: "var(--damage-sand)", cursor: "pointer" }}>
                <ChevronRightIcon />
              </button>
            </div>
            <div className="flex items-center gap-1 overflow-hidden">
              {cards.slice(0, 10).map((_, idx) => (
                <button key={idx} onClick={() => goTo(idx)} disabled={isAnimating}
                  style={{
                    width: idx === currentIndex ? 14 : 5, height: 5, borderRadius: 3,
                    background: idx === currentIndex ? "var(--damage-sand)" : "rgba(201,169,110,0.25)",
                    border: "none", cursor: "pointer", padding: 0, transition: "width 0.2s",
                  }} />
              ))}
              {cards.length > 10 && (
                <span className="font-['Barlow']" style={{ fontSize: 8, color: "var(--text-faint)", marginLeft: 2 }}>
                  +{cards.length - 10}
                </span>
              )}
            </div>
            <span className="font-['Barlow'] font-semibold tabular-nums"
              style={{ fontSize: 10, color: "var(--text-faint)" }}>
              {String(currentIndex + 1).padStart(2, "0")} / {String(cards.length).padStart(2, "0")}
            </span>
          </div>
        )}

        {/* Pie */}
        <div className="w-full py-1.5 px-4 text-center shrink-0"
          style={{ borderTop: "1px solid var(--damage-border)", background: "var(--bg-base)" }}>
          <span className="font-['Barlow'] text-[8px] tracking-[0.1em] uppercase" style={{ color: "var(--text-faint)" }}>
            Tocuyo & Sublimación HD
          </span>
        </div>
      </div>
    </section>
  );
}