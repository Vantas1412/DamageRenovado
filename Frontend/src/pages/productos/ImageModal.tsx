/* ─── ImageModal.tsx ─────────────────────────────────────────────
   Modal de galería de imágenes. 100% Tailwind, sin <style>.
──────────────────────────────────────────────────────────────── */
import { useEffect, useRef, useState } from "react";
import type { Imagen } from "../../types/types";

interface Props {
  descripcion: string;
  categoria:   string;
  imagenes:    Imagen[];
  onClose:     () => void;
}

/* ── Icons inline (pequeños, no vale un archivo extra) ── */
const IClose = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IChevL = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);
const IChevR = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);
const IImgOff = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="2" y1="2" x2="22" y2="22"/>
    <path d="M10.41 10.41a2 2 0 00-2.83 2.83"/>
    <line x1="13.5" y1="13.5" x2="6" y2="21"/>
    <line x1="18" y1="12" x2="21" y2="15"/>
    <path d="M3.59 3.59A1.99 1.99 0 003 5v14a2 2 0 002 2h14c.55 0 1.052-.22 1.41-.59"/>
    <path d="M21 15V5a2 2 0 00-2-2H9"/>
  </svg>
);
const ITag = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
    <line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);
const IImages = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="8" width="15" height="14" rx="2"/>
    <path d="M22 3H9a2 2 0 00-2 2v3"/>
    <path d="M5 14l4-4 4 4 3-3 3 3"/>
  </svg>
);

/* ── Helper de URL ── */
function getSrc(img: Imagen): string {
  if (img.url) return img.url;
  let path = img.imagen_path;
  if (path.startsWith("http")) return path;
  path = path.replace(/^\/+/, "");
  if (!path.startsWith("productos/")) path = "productos/" + path;
  return `${import.meta.env.VITE_API_URL as String}/${path}`;
}

/* ══════════════════════════════════════════════════════════════ */
export default function ImageModal({ descripcion, categoria, imagenes, onClose }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgError,    setImgError]    = useState<Record<number, boolean>>({});
  const [loaded,      setLoaded]      = useState<Record<number, boolean>>({});
  const overlayRef  = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const prev = () => setActiveIndex(i => (i - 1 + imagenes.length) % imagenes.length);
  const next = () => setActiveIndex(i => (i + 1) % imagenes.length);

  /* Teclado + lock scroll */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape")      onClose();
      if (e.key === "ArrowRight")  next();
      if (e.key === "ArrowLeft")   prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [imagenes.length, onClose]);

  /* Swipe táctil */
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) dx < 0 ? next() : prev();
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const active = imagenes[activeIndex];

  /* ── Clases reutilizables ── */
  const navBtn =
    "absolute top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center " +
    "bg-[rgba(17,17,9,0.72)] border border-[var(--damage-border-md)] backdrop-blur-sm rounded-sm cursor-pointer " +
    "text-[var(--damage-sand-dk)] transition-all duration-150 " +
    "hover:bg-[rgba(201,169,110,0.15)] hover:border-[var(--damage-sand)] hover:text-[var(--damage-sand)]";

  /* ════════════════════════════════════════════════════════════ */
  return (
    /* Overlay */
    <div
      ref={overlayRef}
      onClick={e => { if (e.target === overlayRef.current) onClose(); }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(11,11,9,0.88)] backdrop-blur-[8px]"
    >
      {/* Caja del modal */}
      <div className="relative w-full max-w-[780px] max-h-[92vh] flex flex-col bg-[var(--damage-carbon)] border border-[var(--damage-border-md)] overflow-hidden">

        {/* Línea de acento superior */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--damage-sand)] z-10" />

        {/* ── Header ── */}
        <div className="flex items-start justify-between gap-4 px-5 pt-[18px] pb-4 border-b border-[var(--damage-border)] flex-shrink-0">
          <div className="min-w-0">
            {/* Badge categoría */}
            <div className="inline-flex items-center gap-[5px] px-[9px] py-[3px] mb-2 rounded-sm font-['Barlow'] text-[9px] font-semibold tracking-[0.16em] uppercase text-[var(--damage-sand)] bg-[var(--input-bg)] border border-[var(--damage-border-md)]">
              <ITag /> {categoria}
            </div>
            {/* Título */}
            <h2 className="font-['Bebas_Neue'] text-[22px] tracking-[0.08em] text-[var(--text-main)] truncate m-0 mb-1">
              {descripcion}
            </h2>
            {/* Contador */}
            {imagenes.length > 1 && (
              <span className="inline-flex items-center gap-[5px] font-['Barlow'] text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--damage-sand-dk)]">
                <IImages /> {activeIndex + 1} / {imagenes.length}
              </span>
            )}
          </div>

          {/* Botón cerrar */}
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="w-[34px] h-[34px] flex-shrink-0 flex items-center justify-center rounded-sm border border-[var(--damage-border-md)] bg-[var(--input-bg)] text-[var(--damage-sand-dk)] cursor-pointer transition-all duration-150 hover:bg-[var(--border)] hover:border-[var(--damage-sand)] hover:text-[var(--damage-sand)]"
          >
            <IClose />
          </button>
        </div>

        {/* ── Stage (imagen principal) ── */}
        <div
          className="relative flex-1 min-h-0 flex items-center justify-center bg-[rgba(11,11,9,0.5)] overflow-hidden"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {imagenes.length === 0 ? (
            /* Sin imágenes */
            <div className="flex flex-col items-center justify-center gap-3 p-12 text-[var(--damage-sand-dk)] opacity-50">
              <IImgOff />
              <span className="font-['Barlow'] text-[13px] tracking-[0.06em] text-[var(--text-faint)]">
                Sin imágenes disponibles
              </span>
            </div>
          ) : (
            <>
              {/* Flecha izquierda */}
              {imagenes.length > 1 && (
                <button onClick={prev} aria-label="Anterior" className={`${navBtn} left-3`}>
                  <IChevL />
                </button>
              )}

              {/* Imagen + skeleton */}
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Skeleton mientras carga */}
                {!loaded[activeIndex] && !imgError[activeIndex] && (
                  <div className="absolute inset-0 animate-pulse bg-[var(--border)]" />
                )}

                {imgError[activeIndex] ? (
                  <div className="flex flex-col items-center justify-center gap-3 p-12 text-[var(--damage-sand-dk)] opacity-50">
                    <IImgOff />
                    <span className="font-['Barlow'] text-[11px] text-[var(--text-faint)] max-w-[260px] truncate">
                      No se pudo cargar la imagen
                    </span>
                  </div>
                ) : (
                  <img
                    key={active.id}
                    src={getSrc(active)}
                    alt={`${descripcion} ${activeIndex + 1}`}
                    className={[
                      "max-w-full max-h-[58vh] object-contain transition-opacity duration-200",
                      loaded[activeIndex] ? "opacity-100" : "opacity-0 invisible",
                    ].join(" ")}
                    onLoad={() => setLoaded(p => ({ ...p, [activeIndex]: true }))}
                    onError={() => setImgError(p => ({ ...p, [activeIndex]: true }))}
                  />
                )}
              </div>

              {/* Flecha derecha */}
              {imagenes.length > 1 && (
                <button onClick={next} aria-label="Siguiente" className={`${navBtn} right-3`}>
                  <IChevR />
                </button>
              )}

              {/* Dot indicators */}
              {imagenes.length > 1 && imagenes.length <= 12 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-[6px] pointer-events-none">
                  {imagenes.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveIndex(i)}
                      aria-label={`Imagen ${i + 1}`}
                      className={[
                        "h-[3px] rounded-none border-none cursor-pointer pointer-events-auto transition-all duration-200",
                        i === activeIndex
                          ? "w-8 bg-[var(--damage-sand)]"
                          : "w-5 bg-[rgba(201,169,110,0.25)]",
                      ].join(" ")}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Miniaturas ── */}
        {imagenes.length > 1 && (
          <div
            className="flex gap-[6px] overflow-x-auto px-5 py-3 border-t border-[var(--damage-border)] bg-[rgba(11,11,9,0.3)] justify-center flex-shrink-0"
            style={{ scrollbarWidth: "none" }}
          >
            {imagenes.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveIndex(i)}
                aria-label={`Miniatura ${i + 1}`}
                className={[
                  "w-[58px] h-[58px] flex-shrink-0 overflow-hidden rounded-sm p-0 cursor-pointer",
                  "border transition-all duration-150",
                  i === activeIndex
                    ? "opacity-100 border-[var(--damage-sand)]"
                    : "opacity-50 border-[var(--damage-border)] hover:opacity-80 hover:border-[var(--damage-sand-dk)]",
                ].join(" ")}
              >
                {imgError[i] ? (
                  <div className="w-full h-full flex items-center justify-center text-[var(--damage-sand-dk)] opacity-40">
                    <IImgOff />
                  </div>
                ) : (
                  <img
                    src={getSrc(img)}
                    alt={`Miniatura ${i + 1}`}
                    className="w-full h-full object-cover"
                    onError={() => setImgError(p => ({ ...p, [i]: true }))}
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
