import { useEffect, useRef, useState } from "react";
import type { Imagen } from "../../types/types";

interface Props {
  descripcion: string;
  categoria: string;
  imagenes: Imagen[];
  onClose: () => void;
}

/* ─── Icons ─────────────────────────────────────────────────── */
const IconClose = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconChevronLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);
const IconChevronRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);
const IconImageOff = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="2" y1="2" x2="22" y2="22"/>
    <path d="M10.41 10.41a2 2 0 00-2.83 2.83"/>
    <line x1="13.5" y1="13.5" x2="6" y2="21"/>
    <line x1="18" y1="12" x2="21" y2="15"/>
    <path d="M3.59 3.59A1.99 1.99 0 003 5v14a2 2 0 002 2h14c.55 0 1.052-.22 1.41-.59"/>
    <path d="M21 15V5a2 2 0 00-2-2H9"/>
  </svg>
);
const IconTag = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
    <line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);
const IconImages = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="8" width="15" height="14" rx="2"/>
    <path d="M22 3H9a2 2 0 00-2 2v3"/>
    <path d="M5 14l4-4 4 4 3-3 3 3"/>
  </svg>
);

export default function ImageModal({ descripcion, categoria, imagenes, onClose }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgError, setImgError]       = useState<Record<number, boolean>>({});
  const [loaded, setLoaded]           = useState<Record<number, boolean>>({});
  const overlayRef                    = useRef<HTMLDivElement>(null);
  const touchStartX                   = useRef<number | null>(null);
  const touchStartY                   = useRef<number | null>(null);

  const prev = () => setActiveIndex(i => (i - 1 + imagenes.length) % imagenes.length);
  const next = () => setActiveIndex(i => (i + 1) % imagenes.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft")  prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [imagenes.length, onClose]);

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

  const handleOverlay = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const getSrc = (img: Imagen): string => {
    if (img.url) return img.url;
    let path = img.imagen_path;
    if (path.startsWith("http")) return path;
    path = path.replace(/^\/+/, "");
    if (!path.startsWith("productos/")) path = "productos/" + path;
    return `http://localhost:8000/${path}`;
  };

  const active = imagenes[activeIndex];

  return (
    <>
      <style>{`
        .modal-overlay {
          position: fixed; inset: 0; z-index: 50;
          display: flex; align-items: center; justify-content: center;
          padding: 16px;
          background: rgba(11,11,9,0.88);
          backdrop-filter: blur(8px);
        }
        .modal-box {
          position: relative;
          width: 100%; max-width: 780px;
          max-height: 92vh;
          display: flex; flex-direction: column;
          background: var(--damage-carbon);
          border: 1px solid var(--damage-border-md);
          overflow: hidden;
        }
        /* Top accent line */
        .modal-box::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: var(--damage-sand);
          z-index: 1;
        }

        /* ── Header ── */
        .modal-header {
          display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
          padding: 18px 20px 16px;
          border-bottom: 1px solid var(--damage-border);
          flex-shrink: 0;
        }
        .modal-meta { min-width: 0; }
        .modal-cat-badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 3px 9px;
          font-family: 'Barlow', sans-serif;
          font-size: 9px; font-weight: 600;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: var(--damage-sand);
          background: rgba(201,169,110,0.10);
          border: 1px solid rgba(201,169,110,0.22);
          border-radius: 2px;
          margin-bottom: 8px;
        }
        .modal-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px; letter-spacing: 0.08em;
          color: var(--damage-cream);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          margin: 0 0 4px;
        }
        .modal-counter {
          display: inline-flex; align-items: center; gap: 5px;
          font-family: 'Barlow', sans-serif;
          font-size: 10px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--damage-sand-dk);
        }
        .modal-close {
          width: 34px; height: 34px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: rgba(201,169,110,0.06);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px; cursor: pointer;
          color: var(--damage-sand-dk);
          transition: background 0.15s, color 0.15s, border-color 0.15s;
        }
        .modal-close:hover {
          background: rgba(201,169,110,0.14);
          border-color: var(--damage-sand);
          color: var(--damage-sand);
        }

        /* ── Main image ── */
        .modal-stage {
          position: relative; flex: 1; min-height: 0;
          display: flex; align-items: center; justify-content: center;
          background: rgba(11,11,9,0.5);
          overflow: hidden;
        }
        .modal-img {
          max-width: 100%; max-height: 58vh;
          object-fit: contain;
          transition: opacity 0.2s;
        }
        .modal-img--hidden { opacity: 0; visibility: hidden; }

        /* skeleton pulse */
        .modal-skel {
          position: absolute; inset: 0;
          background: linear-gradient(90deg,
            rgba(201,169,110,0.04) 25%,
            rgba(201,169,110,0.09) 50%,
            rgba(201,169,110,0.04) 75%
          );
          background-size: 800px 100%;
          animation: shimmer 1.4s ease-in-out infinite;
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }

        .modal-empty {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          gap: 12px;
          color: var(--damage-sand-dk);
          padding: 48px;
          opacity: 0.5;
        }
        .modal-empty-text {
          font-family: 'Barlow', sans-serif;
          font-size: 13px; letter-spacing: 0.06em;
          color: rgba(240,230,208,0.35);
        }

        /* Nav arrows */
        .modal-nav {
          position: absolute; top: 50%; transform: translateY(-50%);
          z-index: 10;
          width: 40px; height: 40px;
          display: flex; align-items: center; justify-content: center;
          background: rgba(17,17,9,0.7);
          border: 1px solid var(--damage-border-md);
          backdrop-filter: blur(4px);
          border-radius: 2px; cursor: pointer;
          color: var(--damage-sand-dk);
          transition: background 0.15s, color 0.15s, border-color 0.15s;
        }
        .modal-nav:hover {
          background: rgba(201,169,110,0.15);
          border-color: var(--damage-sand);
          color: var(--damage-sand);
        }
        .modal-nav--prev { left: 12px; }
        .modal-nav--next { right: 12px; }

        /* Dot indicators */
        .modal-dots {
          position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%);
          display: flex; gap: 6px;
          pointer-events: none;
        }
        .modal-dot {
          width: 20px; height: 3px;
          border-radius: 0;
          border: none; cursor: pointer;
          pointer-events: auto;
          transition: background 0.2s, width 0.2s;
          background: rgba(201,169,110,0.25);
        }
        .modal-dot--active {
          background: var(--damage-sand);
          width: 32px;
        }

        /* ── Thumbnails ── */
        .modal-thumbs {
          display: flex; gap: 6px;
          overflow-x: auto; scrollbar-width: none;
          padding: 12px 20px;
          border-top: 1px solid var(--damage-border);
          background: rgba(17,17,9,0.3);
          justify-content: center;
          flex-shrink: 0;
        }
        .modal-thumbs::-webkit-scrollbar { display: none; }
        .modal-thumb {
          width: 58px; height: 58px; flex-shrink: 0;
          overflow: hidden;
          border: 1px solid var(--damage-border);
          border-radius: 2px; cursor: pointer;
          opacity: 0.5;
          transition: opacity 0.15s, border-color 0.15s;
          background: none; padding: 0;
        }
        .modal-thumb:hover { opacity: 0.8; border-color: var(--damage-sand-dk); }
        .modal-thumb--active {
          opacity: 1 !important;
          border-color: var(--damage-sand) !important;
        }
        .modal-thumb img {
          width: 100%; height: 100%; object-fit: cover;
        }
        .modal-thumb-err {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          color: var(--damage-sand-dk); opacity: 0.4;
        }
      `}</style>

      <div ref={overlayRef} className="modal-overlay" onClick={handleOverlay}>
        <div className="modal-box">

          {/* Header */}
          <div className="modal-header">
            <div className="modal-meta">
              <div className="modal-cat-badge">
                <IconTag /> {categoria}
              </div>
              <h2 className="modal-title">{descripcion}</h2>
              {imagenes.length > 1 && (
                <span className="modal-counter">
                  <IconImages />
                  {activeIndex + 1} / {imagenes.length}
                </span>
              )}
            </div>
            <button className="modal-close" onClick={onClose} aria-label="Cerrar">
              <IconClose />
            </button>
          </div>

          {/* Stage */}
          <div
            className="modal-stage"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {imagenes.length === 0 ? (
              <div className="modal-empty">
                <IconImageOff />
                <span className="modal-empty-text">Sin imágenes disponibles</span>
              </div>
            ) : (
              <>
                {imagenes.length > 1 && (
                  <button className="modal-nav modal-nav--prev" onClick={prev} aria-label="Anterior">
                    <IconChevronLeft />
                  </button>
                )}

                <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {!loaded[activeIndex] && !imgError[activeIndex] && (
                    <div className="modal-skel" />
                  )}
                  {imgError[activeIndex] ? (
                    <div className="modal-empty">
                      <IconImageOff />
                      <span className="modal-empty-text" style={{ fontSize: "11px", maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        No se pudo cargar la imagen
                      </span>
                    </div>
                  ) : (
                    <img
                      key={active.id}
                      src={getSrc(active)}
                      alt={`${descripcion} ${activeIndex + 1}`}
                      className={`modal-img${loaded[activeIndex] ? "" : " modal-img--hidden"}`}
                      onLoad={() => setLoaded(p => ({ ...p, [activeIndex]: true }))}
                      onError={() => setImgError(p => ({ ...p, [activeIndex]: true }))}
                    />
                  )}
                </div>

                {imagenes.length > 1 && (
                  <button className="modal-nav modal-nav--next" onClick={next} aria-label="Siguiente">
                    <IconChevronRight />
                  </button>
                )}

                {/* Dot indicators */}
                {imagenes.length > 1 && imagenes.length <= 12 && (
                  <div className="modal-dots">
                    {imagenes.map((_, i) => (
                      <button
                        key={i}
                        className={`modal-dot${i === activeIndex ? " modal-dot--active" : ""}`}
                        onClick={() => setActiveIndex(i)}
                        aria-label={`Imagen ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Thumbnails */}
          {imagenes.length > 1 && (
            <div className="modal-thumbs">
              {imagenes.map((img, i) => (
                <button
                  key={img.id}
                  className={`modal-thumb${i === activeIndex ? " modal-thumb--active" : ""}`}
                  onClick={() => setActiveIndex(i)}
                  aria-label={`Miniatura ${i + 1}`}
                >
                  {imgError[i] ? (
                    <div className="modal-thumb-err"><IconImageOff /></div>
                  ) : (
                    <img
                      src={getSrc(img)}
                      alt={`Miniatura ${i + 1}`}
                      onError={() => setImgError(p => ({ ...p, [i]: true }))}
                    />
                  )}
                </button>
              ))}
            </div>
          )}

        </div>
      </div>
    </>
  );
}