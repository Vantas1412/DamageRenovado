// src/pages/admin/productos/ProductosTab.tsx
import { useState, useRef, useEffect, useCallback } from "react";
import type { ProductoWithImagenes, Imagen, CreateProductoDTO, UpdateProductoDTO } from "../../../types/types";
import { apiService } from "../../../services/apiService";
import {
  useToast, ToastContainer, ConfirmDialog, EmptyState, Pagination, SearchBar, SkeletonList,
} from "../../../components/ui";

const BASE_URL  = "http://localhost:8000";
const PAGE_SIZE = 10;
type ToastFn = (msg: string, type?: "ok" | "err" | "info") => void;

/* ─── SVG Icons ──────────────────────────────────────────── */
const IconX = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconEdit = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const IconTrash = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
  </svg>
);
const IconImage = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
);
const IconImageLg = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
);
const IconCamera = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);
const IconPlus = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const IconStar = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const IconStarOutline = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const IconChevLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);
const IconChevRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);
const IconUpload = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 16 12 12 8 16"/>
    <line x1="12" y1="12" x2="12" y2="21"/>
    <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
  </svg>
);
const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const IconLoader = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "dmg-spin 0.7s linear infinite" }}>
    <line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
    <line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
  </svg>
);
const IconAlertTriangle = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

/* ─── Shared styles ──────────────────────────────────────── */
const S = {
  input: {
    width: "100%",
    background: "rgba(201,169,110,0.04)",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 2,
    padding: "10px 14px",
    fontFamily: "'Barlow', sans-serif",
    fontSize: 13,
    color: "var(--damage-cream)",
    outline: "none",
    boxSizing: "border-box" as const,
    transition: "border-color 0.2s, background 0.2s",
  } as React.CSSProperties,
  label: {
    display: "block",
    fontFamily: "'Barlow', sans-serif",
    fontSize: 9, fontWeight: 700,
    letterSpacing: "0.18em", textTransform: "uppercase" as const,
    color: "var(--damage-sand-dk)",
    marginBottom: 8,
  } as React.CSSProperties,
  btnPrimary: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
    padding: "10px 18px",
    background: "var(--damage-sand)",
    color: "var(--damage-black)",
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 14, letterSpacing: "0.1em",
    border: "none", borderRadius: 2, cursor: "pointer",
    transition: "background 0.2s",
    whiteSpace: "nowrap" as const,
  } as React.CSSProperties,
  btnSecondary: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
    padding: "10px 18px",
    background: "none",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 2, cursor: "pointer",
    fontFamily: "'Barlow', sans-serif",
    fontSize: 11, fontWeight: 700,
    letterSpacing: "0.1em", textTransform: "uppercase" as const,
    color: "rgba(240,230,208,0.4)",
    transition: "color 0.15s, border-color 0.15s",
  } as React.CSSProperties,
  iconBtn: {
    width: 30, height: 30,
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    background: "rgba(201,169,110,0.06)",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 2, cursor: "pointer",
    color: "var(--damage-sand-dk)",
    transition: "background 0.15s, color 0.15s",
  } as React.CSSProperties,
};

/* ─── Helpers ────────────────────────────────────────────── */
function getSrc(img: Imagen): string {
  if (img.url) return img.url;
  let p = img.imagen_path ?? "";
  if (p.startsWith("http")) return p;
  p = p.replace(/^\/+/, "");
  if (!p.startsWith("productos/")) p = "productos/" + p;
  return `${BASE_URL}/${p}`;
}
function getPrincipalId(p: ProductoWithImagenes): number | null {
  if (!p.imagen_principal) return null;
  if (typeof p.imagen_principal === "object") return p.imagen_principal.id;
  return p.imagen_principal as unknown as number;
}

/* ─── Shared modal shell ─────────────────────────────────── */
function Modal({ onClose, maxWidth = 520, children }: {
  onClose: () => void; maxWidth?: number; children: React.ReactNode;
}) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);
  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 16,
        background: "rgba(0,0,0,0.80)",
        backdropFilter: "blur(6px)",
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        position: "relative", width: "100%", maxWidth, maxHeight: "90vh",
        display: "flex", flexDirection: "column", overflow: "hidden",
        background: "var(--damage-carbon)",
        border: "1px solid var(--damage-border)",
        borderTop: "3px solid var(--damage-sand)",
        borderRadius: 2,
      }}>
        {children}
      </div>
    </div>
  );
}

function ModalHeader({ title, subtitle, onClose, actions }: {
  title: string; subtitle?: string; onClose: () => void; actions?: React.ReactNode;
}) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", justifyContent: "space-between",
      gap: 12, padding: "16px 20px",
      borderBottom: "1px solid var(--damage-border)",
      background: "rgba(0,0,0,0.2)", flexShrink: 0,
    }}>
      <div style={{ minWidth: 0 }}>
        <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.1em", color: "var(--damage-cream)", margin: 0, lineHeight: 1 }}>{title}</h3>
        {subtitle && <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.4)", marginTop: 4 }}>{subtitle}</p>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
        {actions}
        <button onClick={onClose} style={S.iconBtn}><IconX /></button>
      </div>
    </div>
  );
}

function ModalBody({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 16 }}>
      {children}
    </div>
  );
}

function ModalFooter({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8,
      padding: "14px 20px",
      borderTop: "1px solid var(--damage-border)",
      background: "rgba(0,0,0,0.2)", flexShrink: 0,
    }}>
      {children}
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={S.label}>
        {label}{required && <span style={{ color: "#c0504a", marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

function InputEl(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input {...props} style={{ ...S.input, ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; e.target.style.background = "rgba(201,169,110,0.07)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; e.target.style.background = "rgba(201,169,110,0.04)"; }}
    />
  );
}

function SelectEl(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} style={{ ...S.input, appearance: "none", cursor: "pointer", ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; }}
    />
  );
}

function TextareaEl(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea {...props} style={{ ...S.input, resize: "none", lineHeight: 1.6, ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; e.target.style.background = "rgba(201,169,110,0.07)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; e.target.style.background = "rgba(201,169,110,0.04)"; }}
    />
  );
}

/* ════ IMAGE MANAGER ════════════════════════════════════════ */
function ImageManager({ producto, onClose, onRefresh, toast }: {
  producto: ProductoWithImagenes; onClose: () => void;
  onRefresh: (u: ProductoWithImagenes) => void; toast: ToastFn;
}) {
  const [images, setImages]           = useState<Imagen[]>(producto.imagenes ?? []);
  const [principalId, setPrincipalId] = useState<number | null>(getPrincipalId(producto));
  const [uploading, setUploading]     = useState(false);
  const [deleting, setDeleting]       = useState<number | null>(null);
  const [preview, setPreview]         = useState<string | null>(null);
  const [activeIdx, setActiveIdx]     = useState(() => {
    const pid = getPrincipalId(producto);
    if (!pid) return 0;
    const i = (producto.imagenes ?? []).findIndex(x => x.id === pid);
    return i >= 0 ? i : 0;
  });
  const [imgErr, setImgErr] = useState<Record<number, boolean>>({});
  const fileRef  = useRef<HTMLInputElement>(null);
  const touchX   = useRef<number | null>(null);

  const prev = () => setActiveIdx(i => (i - 1 + images.length) % images.length);
  const next = () => setActiveIdx(i => (i + 1) % images.length);
  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd   = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) dx < 0 ? next() : prev();
    touchX.current = null;
  };

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData(); fd.append("imagen", file); fd.append("producto_id", String(producto.id));
      const nueva = await apiService.createImagen(fd);
      const nxt = [...images, nueva];
      setImages(nxt); setActiveIdx(nxt.length - 1); setPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      onRefresh({ ...producto, imagenes: nxt });
      toast("Imagen subida ✓");
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setUploading(false); }
  };

  const handleDelete = async (imgId: number) => {
    if (!confirm("¿Eliminar esta imagen?")) return;
    setDeleting(imgId);
    try {
      await apiService.deleteImagen(imgId);
      const nxt = images.filter(i => i.id !== imgId);
      setImages(nxt);
      setActiveIdx(Math.min(activeIdx, Math.max(0, nxt.length - 1)));
      let updated: ProductoWithImagenes = { ...producto, imagenes: nxt };
      if (principalId === imgId) {
        try { updated = await apiService.setImagenPrincipal(producto.id, null); setPrincipalId(null); } catch { /**/ }
        updated = { ...updated, imagenes: nxt };
      }
      onRefresh(updated); toast("Imagen eliminada");
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setDeleting(null); }
  };

  const handleSetPrincipal = async () => {
    const active = images[activeIdx];
    if (!active) return;
    const isP = principalId === active.id;
    try {
      const nuevoId = isP ? null : active.id;
      const updated = await apiService.setImagenPrincipal(producto.id, nuevoId);
      setPrincipalId(nuevoId);
      onRefresh({ ...updated, imagenes });
      toast(isP ? "Principal quitada" : "Imagen principal establecida");
    } catch (err) { toast((err as Error).message, "err"); }
  };

  const active        = images[activeIdx];
  const activeIsPrinc = active ? principalId === active.id : false;

  return (
    <Modal onClose={onClose} maxWidth={580}>
      <ModalHeader title={producto.descripcion} subtitle={producto.categoria} onClose={onClose} />

      {/* Viewer */}
      <div style={{ flexShrink: 0, background: "rgba(0,0,0,0.3)" }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {images.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            minHeight: 160, gap: 12,
            color: "rgba(240,230,208,0.25)",
          }}>
            <IconImageLg />
            <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12 }}>Sin imágenes</p>
          </div>
        ) : (
          <div style={{ position: "relative" }}>
            {/* Nav arrows */}
            {images.length > 1 && (
              <>
                {[
                  { dir: "prev", fn: prev, pos: { left: 10 } },
                  { dir: "next", fn: next, pos: { right: 10 } },
                ].map(({ dir, fn, pos }) => (
                  <button key={dir} onClick={fn} style={{
                    position: "absolute", top: "50%", transform: "translateY(-50%)",
                    zIndex: 10, ...pos,
                    width: 36, height: 36,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: "rgba(0,0,0,0.6)",
                    border: "1px solid var(--damage-border-md)",
                    borderRadius: 2, cursor: "pointer",
                    color: "var(--damage-sand)",
                    transition: "background 0.15s",
                  }}>
                    {dir === "prev" ? <IconChevLeft /> : <IconChevRight />}
                  </button>
                ))}
              </>
            )}

            {/* Main image */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              minHeight: 200, maxHeight: 300, overflow: "hidden",
              background: "rgba(201,169,110,0.03)",
              position: "relative",
            }}>
              {activeIsPrinc && (
                <div style={{
                  position: "absolute", top: 10, left: 10,
                  display: "flex", alignItems: "center", gap: 4,
                  padding: "4px 10px",
                  background: "var(--damage-sand)",
                  borderRadius: 2,
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: 9, fontWeight: 700,
                  letterSpacing: "0.1em", textTransform: "uppercase",
                  color: "var(--damage-black)",
                }}>
                  <IconStar /> Principal
                </div>
              )}
              {imgErr[activeIdx] ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 0", gap: 8, color: "rgba(240,230,208,0.2)" }}>
                  <IconImageLg />
                  <small style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10 }}>{active?.imagen_path}</small>
                </div>
              ) : (
                <img key={active?.id} src={getSrc(active)} alt=""
                  style={{ maxWidth: "100%", maxHeight: 300, objectFit: "contain" }}
                  onError={() => setImgErr(p => ({ ...p, [activeIdx]: true }))}
                />
              )}
            </div>

            {/* Controls */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 16px",
              borderTop: "1px solid var(--damage-border)",
              gap: 8,
            }}>
              {images.length > 1 && (
                <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 14, letterSpacing: "0.1em", color: "rgba(240,230,208,0.3)" }}>
                  {activeIdx + 1} / {images.length}
                </span>
              )}
              <button
                onClick={handleSetPrincipal}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "6px 12px",
                  background: activeIsPrinc ? "var(--damage-sand)" : "none",
                  border: activeIsPrinc ? "1px solid var(--damage-sand)" : "1px solid var(--damage-border-md)",
                  borderRadius: 2, cursor: "pointer",
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: 10, fontWeight: 700,
                  letterSpacing: "0.1em", textTransform: "uppercase",
                  color: activeIsPrinc ? "var(--damage-black)" : "rgba(240,230,208,0.4)",
                  transition: "background 0.15s, color 0.15s",
                }}
              >
                {activeIsPrinc ? <IconStar /> : <IconStarOutline />}
                {activeIsPrinc ? "Principal" : "Hacer principal"}
              </button>
              <button
                onClick={() => active && handleDelete(active.id)}
                disabled={deleting === active?.id}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "6px 12px",
                  background: "rgba(192,80,74,0.08)",
                  border: "1px solid rgba(192,80,74,0.25)",
                  borderRadius: 2, cursor: "pointer",
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: 10, fontWeight: 700,
                  letterSpacing: "0.1em", textTransform: "uppercase",
                  color: "#c0504a",
                  opacity: deleting === active?.id ? 0.5 : 1,
                  marginLeft: "auto",
                }}
              >
                {deleting === active?.id ? <IconLoader /> : <IconTrash />}
                Eliminar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div style={{
          display: "flex", gap: 6, padding: "10px 16px",
          overflowX: "auto", borderTop: "1px solid var(--damage-border)",
          background: "rgba(0,0,0,0.2)", flexShrink: 0,
          scrollbarWidth: "none",
        }}>
          {images.map((img, i) => (
            <button key={img.id} onClick={() => setActiveIdx(i)} style={{
              position: "relative",
              width: 48, height: 48, flexShrink: 0,
              overflow: "hidden",
              border: i === activeIdx ? "2px solid var(--damage-sand)" : "2px solid transparent",
              borderRadius: 2, cursor: "pointer",
              opacity: i === activeIdx ? 1 : 0.45,
              background: "rgba(201,169,110,0.05)",
              transition: "opacity 0.15s, border-color 0.15s",
            }}>
              {imgErr[i] ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", color: "rgba(240,230,208,0.2)" }}>
                  <IconImage />
                </div>
              ) : (
                <img src={getSrc(img)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  onError={() => setImgErr(p => ({ ...p, [i]: true }))}
                />
              )}
              {principalId === img.id && (
                <span style={{ position: "absolute", top: 2, right: 2, color: "var(--damage-sand)" }}>
                  <IconStar />
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Upload zone */}
      <div style={{ padding: "14px 16px", borderTop: "1px solid var(--damage-border)", background: "rgba(0,0,0,0.15)", flexShrink: 0 }}>
        <div
          onClick={() => fileRef.current?.click()}
          style={{
            border: `1px dashed ${preview ? "var(--damage-sand)" : "var(--damage-border-md)"}`,
            borderRadius: 2,
            background: "rgba(201,169,110,0.02)",
            cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 6, minHeight: preview ? "auto" : 80,
            overflow: "hidden",
            transition: "border-color 0.2s",
          }}
        >
          {preview ? (
            <img src={preview} alt="preview" style={{ width: "100%", height: 112, objectFit: "cover" }} />
          ) : (
            <>
              <span style={{ color: "rgba(201,169,110,0.4)" }}><IconCamera /></span>
              <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.4)", margin: 0 }}>
                Clic para agregar imagen
              </p>
              <small style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, color: "rgba(201,169,110,0.25)" }}>
                JPG · PNG · WEBP · Máx 5 MB
              </small>
            </>
          )}
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
            onChange={e => { const f = e.target.files?.[0]; if (f) setPreview(URL.createObjectURL(f)); }}
          />
        </div>
        {preview && (
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button style={{ ...S.btnPrimary, flex: 1 }} onClick={handleUpload} disabled={uploading}>
              {uploading ? <><IconLoader /> Subiendo…</> : <><IconUpload /> Subir imagen</>}
            </button>
            <button style={S.btnSecondary} onClick={() => { setPreview(null); if (fileRef.current) fileRef.current.value = ""; }}>
              Cancelar
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ════ PRODUCTO FORM MODAL ══════════════════════════════════ */
function ProductoFormModal({ producto, categorias, onClose, onSaved, toast }: {
  producto?: ProductoWithImagenes; categorias: string[];
  onClose: () => void; onSaved: (p: ProductoWithImagenes) => void; toast: ToastFn;
}) {
  const isEdit   = !!producto;
  const catExiste = producto ? categorias.includes(producto.categoria) : true;
  const [form, setForm] = useState({
    categoria:   isEdit ? (catExiste ? producto!.categoria : "otro") : "",
    descripcion: isEdit ? producto!.descripcion : "",
    precio:      isEdit ? String(producto!.precio ?? 0) : "",
  });
  const [catCustom, setCatCustom] = useState(!catExiste ? (producto?.categoria ?? "") : "");
  const [step, setStep]     = useState<1 | 2>(1);
  const [saving, setSaving] = useState(false);
  const [newProd, setNewProd] = useState<ProductoWithImagenes | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const cat   = form.categoria === "otro" ? catCustom.trim() : form.categoria;
  const valid = !!cat && !!form.descripcion.trim() && !!form.precio;
  const set   = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      const payload = { categoria: cat, descripcion: form.descripcion.trim(), precio: parseFloat(form.precio) || 0 };
      if (isEdit) {
        const updated = await apiService.updateProducto(producto!.id, payload as UpdateProductoDTO);
        onSaved({ ...producto!, ...updated }); toast("Producto actualizado ✓"); onClose();
      } else {
        const created = await apiService.createProducto(payload as CreateProductoDTO);
        setNewProd({ ...created, imagenes: [] }); toast("Producto creado ✓"); setStep(2);
      }
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setSaving(false); }
  };

  const handleUpload = async () => {
    if (!newProd) return;
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData(); fd.append("imagen", file); fd.append("producto_id", String(newProd.id));
      const img = await apiService.createImagen(fd);
      let final: ProductoWithImagenes = { ...newProd, imagenes: [img] };
      try { const u = await apiService.setImagenPrincipal(newProd.id, img.id); final = { ...u, imagenes: [img] }; } catch { /**/ }
      onSaved(final); toast("Producto listo con imagen ✓"); onClose();
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setUploading(false); }
  };

  return (
    <Modal onClose={onClose} maxWidth={480}>
      <ModalHeader
        title={isEdit ? "Editar producto" : step === 1 ? "Nuevo producto" : "Agregar imagen"}
        onClose={onClose}
      />

      {/* Steps indicator */}
      {!isEdit && (
        <div style={{
          display: "flex", alignItems: "center", gap: 0,
          padding: "12px 20px",
          borderBottom: "1px solid var(--damage-border)",
          background: "rgba(0,0,0,0.15)",
          flexShrink: 0,
        }}>
          {[
            { n: 1, label: "Datos" },
            { n: 2, label: "Imagen" },
          ].map(({ n, label }, i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 2,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: step >= n ? "var(--damage-sand)" : "rgba(201,169,110,0.08)",
                  border: step >= n ? "1px solid var(--damage-sand)" : "1px solid var(--damage-border-md)",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 13, letterSpacing: "0.06em",
                  color: step >= n ? "var(--damage-black)" : "rgba(240,230,208,0.3)",
                  transition: "background 0.2s",
                }}>{n}</div>
                <span style={{
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: 11, fontWeight: 600,
                  letterSpacing: "0.06em", textTransform: "uppercase",
                  color: step >= n ? "var(--damage-cream)" : "rgba(240,230,208,0.3)",
                }}>{label}</span>
              </div>
              {i === 0 && (
                <div style={{
                  width: 32, height: 1, margin: "0 8px",
                  background: step >= 2 ? "var(--damage-sand)" : "var(--damage-border)",
                  transition: "background 0.3s",
                }} />
              )}
            </div>
          ))}
        </div>
      )}

      <ModalBody>
        {(isEdit || step === 1) && (
          <>
            <Field label="Categoría" required>
              <SelectEl
                value={form.categoria}
                onChange={e => { set("categoria", e.target.value); if (e.target.value !== "otro") setCatCustom(""); }}
              >
                <option value="">— Selecciona —</option>
                {categorias.map(c => <option key={c} value={c}>{c}</option>)}
                <option value="otro">+ Nueva categoría</option>
              </SelectEl>
            </Field>
            {form.categoria === "otro" && (
              <Field label="Nueva categoría" required>
                <InputEl
                  placeholder="Ej: Bolsas, Delantales…"
                  value={catCustom}
                  onChange={e => setCatCustom(e.target.value)}
                  maxLength={50}
                />
              </Field>
            )}
            <Field label="Descripción" required>
              <TextareaEl
                rows={3}
                placeholder="Describe el producto…"
                value={form.descripcion}
                onChange={e => set("descripcion", e.target.value)}
              />
            </Field>
            <Field label="Precio (Bs.)" required>
              <InputEl
                type="number" min={0} step={0.5} placeholder="0.00"
                value={form.precio}
                onChange={e => set("precio", e.target.value)}
              />
            </Field>
          </>
        )}

        {!isEdit && step === 2 && (
          <>
            <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 13, color: "rgba(240,230,208,0.45)", lineHeight: 1.7 }}>
              Agrega una imagen principal para que el cliente lo vea mejor.
            </p>
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border: `1px dashed ${preview ? "var(--damage-sand)" : "var(--damage-border-md)"}`,
                borderRadius: 2,
                background: "rgba(201,169,110,0.02)",
                cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: 8, minHeight: preview ? "auto" : 140,
                overflow: "hidden",
              }}
            >
              {preview ? (
                <img src={preview} alt="preview" style={{ width: "100%", height: 176, objectFit: "cover" }} />
              ) : (
                <>
                  <span style={{ color: "rgba(201,169,110,0.3)" }}><IconCamera /></span>
                  <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 13, fontWeight: 700, color: "rgba(240,230,208,0.5)", margin: 0 }}>
                    Clic para seleccionar
                  </p>
                  <small style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, color: "rgba(201,169,110,0.25)" }}>
                    JPG · PNG · WEBP · Máx 5 MB
                  </small>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
                onChange={e => { const f = e.target.files?.[0]; if (f) setPreview(URL.createObjectURL(f)); }}
              />
            </div>
            {!preview && (
              <div style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "10px 14px",
                background: "rgba(192,80,74,0.06)",
                border: "1px solid rgba(192,80,74,0.2)",
                borderRadius: 2,
                fontFamily: "'Barlow', sans-serif",
                fontSize: 12, color: "#c0504a",
              }}>
                <IconAlertTriangle />
                Sin imagen el producto no se mostrará al cliente.
              </div>
            )}
          </>
        )}
      </ModalBody>

      <ModalFooter>
        {isEdit || step === 1 ? (
          <>
            <button style={S.btnSecondary} onClick={onClose}>Cancelar</button>
            <button style={{ ...S.btnPrimary, opacity: saving || !valid ? 0.5 : 1 }} onClick={handleSave} disabled={saving || !valid}>
              {saving ? <><IconLoader /> Guardando…</> : isEdit ? <><IconCheck /> Guardar</> : <>Continuar <IconChevRight /></>}
            </button>
          </>
        ) : (
          <>
            <button style={S.btnSecondary} onClick={() => { if (newProd) { onSaved(newProd); onClose(); } }}>Omitir</button>
            {preview ? (
              <button style={{ ...S.btnPrimary, opacity: uploading ? 0.5 : 1 }} onClick={handleUpload} disabled={uploading}>
                {uploading ? <><IconLoader /> Subiendo…</> : <><IconCheck /> Subir y finalizar</>}
              </button>
            ) : (
              <button style={{ ...S.btnPrimary, opacity: 0.4 }} disabled>Selecciona imagen</button>
            )}
          </>
        )}
      </ModalFooter>
    </Modal>
  );
}

/* ════ PRODUCTOS TAB ════════════════════════════════════════ */
export default function ProductosTab({ onStatsChange }: { onStatsChange?: (n: number, cats: number) => void }) {
  const { toasts, push: toast } = useToast();
  const [productos, setProductos]   = useState<ProductoWithImagenes[]>([]);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [loading, setLoading]       = useState(false);
  const [loaded, setLoaded]         = useState(false);
  const [query, setQuery]           = useState("");
  const [searching, setSearching]   = useState(false);
  const [results, setResults]       = useState<ProductoWithImagenes[] | null>(null);
  const [page, setPage]             = useState(1);
  const [showForm, setShowForm]     = useState<"new" | ProductoWithImagenes | null>(null);
  const [imgProd, setImgProd]       = useState<ProductoWithImagenes | null>(null);
  const [confirmDel, setConfirmDel] = useState<{ id: number; desc: string } | null>(null);
  const [deleting, setDeleting]     = useState(false);
  const [filterCat, setFilterCat]   = useState("");
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiService.getProductos();
      setProductos(data);
      const cats = [...new Set(data.map(p => p.categoria).filter(Boolean))].sort() as string[];
      setCategorias(cats); setLoaded(true);
      onStatsChange?.(data.length, cats.length);
    } catch { toast("Error al cargar productos", "err"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    if (!query.trim()) { setResults(null); setPage(1); return; }
    setSearching(true);
    debounce.current = setTimeout(async () => {
      try {
        const data = await apiService.buscarProductos(query.trim());
        setResults(Array.isArray(data) ? data : []); setPage(1);
      } catch { toast("Error en la búsqueda", "err"); }
      finally { setSearching(false); }
    }, 380);
  }, [query]);

  const handleDelete = async () => {
    if (!confirmDel) return;
    setDeleting(true);
    try {
      await apiService.deleteProducto(confirmDel.id);
      const nxt = (prev: ProductoWithImagenes[]) => prev.filter(p => p.id !== confirmDel.id);
      setProductos(nxt); setResults(r => r ? nxt(r) : null);
      toast("Producto eliminado"); setConfirmDel(null);
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setDeleting(false); }
  };

  const handleCreated = (p: ProductoWithImagenes) => {
    setProductos(prev => [p, ...prev]);
    const cats = [...new Set([...categorias, p.categoria].filter(Boolean))].sort();
    setCategorias(cats); setPage(1);
    onStatsChange?.(productos.length + 1, cats.length);
  };

  const handleSaved = (u: ProductoWithImagenes) => {
    const upd = (prev: ProductoWithImagenes[]) => prev.map(p => p.id === u.id ? u : p);
    setProductos(upd); setResults(r => r ? upd(r) : null);
    const cats = [...new Set(productos.map(p => p.id === u.id ? u.categoria : p.categoria).filter(Boolean))].sort();
    setCategorias(cats);
  };

  const handleImgRefresh = (u: ProductoWithImagenes) => { handleSaved(u); setImgProd(u); };

  const cardImg = (prod: ProductoWithImagenes): Imagen | undefined => {
    const imgs = prod.imagenes ?? [];
    if (!imgs.length) return undefined;
    const pid = getPrincipalId(prod);
    if (pid) { const p = imgs.find(i => i.id === pid); if (p) return p; }
    return imgs[0];
  };

  const baseList  = results ?? productos;
  const filtered  = filterCat ? baseList.filter(p => p.categoria === filterCat) : baseList;
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <style>{`@keyframes dmg-spin { to { transform: rotate(360deg); } }`}</style>
      <ToastContainer toasts={toasts} />

      {showForm && (
        <ProductoFormModal
          producto={showForm === "new" ? undefined : showForm}
          categorias={categorias} toast={toast}
          onClose={() => setShowForm(null)}
          onSaved={showForm === "new" ? handleCreated : handleSaved}
        />
      )}
      {imgProd && (
        <ImageManager producto={imgProd} toast={toast}
          onClose={() => setImgProd(null)} onRefresh={handleImgRefresh} />
      )}
      {confirmDel && (
        <ConfirmDialog
          mensaje={`¿Eliminar "${confirmDel.desc}" y todas sus imágenes? Esta acción no se puede deshacer.`}
          onConfirm={handleDelete} onCancel={() => setConfirmDel(null)} loading={deleting}
        />
      )}

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.08em", color: "var(--damage-cream)", margin: 0, lineHeight: 1 }}>
            Productos
          </h2>
          <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.3)", marginTop: 6 }}>
            {results
              ? `${filtered.length} resultado${filtered.length !== 1 ? "s" : ""} para "${query}"`
              : `${filtered.length} producto${filtered.length !== 1 ? "s" : ""}`
            }
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {categorias.length > 0 && (
            <SelectEl
              value={filterCat}
              onChange={e => { setFilterCat(e.target.value); setPage(1); }}
              style={{ padding: "8px 12px", fontSize: 11, width: "auto" }}
            >
              <option value="">Todas las categorías</option>
              {categorias.map(c => <option key={c} value={c}>{c}</option>)}
            </SelectEl>
          )}
          <button style={S.btnPrimary} onClick={() => setShowForm("new")}>
            <IconPlus /> Nuevo
          </button>
        </div>
      </div>

      {/* ── Search ── */}
      <SearchBar
        value={query}
        onChange={v => { setQuery(v); setPage(1); }}
        placeholder="Buscar por categoría o descripción…"
        loading={searching}
      />

      {/* ── List ── */}
      {loading ? (
        <SkeletonList count={5} height={80} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 16 }}>
          {paginated.map(prod => {
            const img     = cardImg(prod);
            const imgs    = prod.imagenes?.length ?? 0;
            const hasPrin = getPrincipalId(prod) !== null;
            return (
              <div
                key={prod.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "76px 1fr auto",
                  alignItems: "center",
                  gap: 14,
                  padding: "12px 14px",
                  background: "var(--damage-carbon)",
                  border: "1px solid var(--damage-border)",
                  borderRadius: 2,
                  transition: "border-color 0.15s, background 0.15s",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--damage-border-md)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--damage-border)"; }}
              >
                {/* Thumbnail */}
                <div
                  onClick={() => setImgProd(prod)}
                  style={{
                    position: "relative",
                    width: 76, height: 76, flexShrink: 0,
                    overflow: "hidden",
                    cursor: "pointer",
                    border: "1px solid var(--damage-border-md)",
                    borderRadius: 2,
                    background: "rgba(201,169,110,0.04)",
                  }}
                >
                  {img ? (
                    <img src={getSrc(img)} alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", color: "rgba(201,169,110,0.2)" }}>
                      <IconImageLg />
                    </div>
                  )}
                  {hasPrin && (
                    <span style={{ position: "absolute", top: 4, left: 4, color: "var(--damage-sand)" }}>
                      <IconStar />
                    </span>
                  )}
                  {imgs > 1 && (
                    <span style={{
                      position: "absolute", bottom: 3, right: 3,
                      background: "rgba(0,0,0,0.75)",
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: 10, letterSpacing: "0.06em",
                      color: "var(--damage-sand)",
                      padding: "1px 5px",
                      borderRadius: 2,
                    }}>+{imgs - 1}</span>
                  )}
                  {imgs === 0 && (
                    <div style={{
                      position: "absolute", bottom: 0, left: 0, right: 0,
                      background: "rgba(192,80,74,0.85)",
                      fontFamily: "'Barlow', sans-serif",
                      fontSize: 8, fontWeight: 700,
                      letterSpacing: "0.12em", textTransform: "uppercase",
                      color: "white", textAlign: "center",
                      padding: "3px 0",
                    }}>Sin foto</div>
                  )}
                </div>

                {/* Info */}
                <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{
                    display: "inline-flex", alignSelf: "flex-start",
                    padding: "2px 8px",
                    background: "rgba(201,169,110,0.10)",
                    border: "1px solid rgba(201,169,110,0.22)",
                    borderRadius: 2,
                    fontFamily: "'Barlow', sans-serif",
                    fontSize: 9, fontWeight: 700,
                    letterSpacing: "0.1em", textTransform: "uppercase",
                    color: "var(--damage-sand)",
                  }}>{prod.categoria}</span>
                  <p style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 16, letterSpacing: "0.06em",
                    color: "var(--damage-cream)",
                    margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>{prod.descripcion}</p>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.3)" }}>
                    <span style={{ color: "var(--damage-sand)", fontWeight: 600 }}>Bs. {(prod.precio ?? 0).toFixed(2)}</span>
                    <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
                    {imgs} foto{imgs !== 1 ? "s" : ""}
                    <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
                    #{prod.id}
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
                  {/* Images button with count badge */}
                  <div style={{ position: "relative" }}>
                    <button
                      title="Imágenes"
                      onClick={() => setImgProd(prod)}
                      style={S.iconBtn}
                    ><IconImage /></button>
                    {imgs > 0 && (
                      <span style={{
                        position: "absolute", top: -4, right: -4,
                        background: "var(--damage-sand)",
                        color: "var(--damage-black)",
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 10, letterSpacing: "0.04em",
                        minWidth: 16, height: 16,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        borderRadius: 2, padding: "0 3px",
                        pointerEvents: "none",
                      }}>{imgs}</span>
                    )}
                  </div>
                  <button
                    title="Editar"
                    onClick={() => setShowForm(prod)}
                    style={S.iconBtn}
                  ><IconEdit /></button>
                  <button
                    title="Eliminar"
                    onClick={() => setConfirmDel({ id: prod.id, desc: prod.descripcion })}
                    style={{ ...S.iconBtn, background: "rgba(192,80,74,0.08)", borderColor: "rgba(192,80,74,0.2)", color: "#c0504a" }}
                  ><IconTrash /></button>
                </div>
              </div>
            );
          })}

          {loaded && filtered.length === 0 && !loading && (
            <EmptyState
              title={query ? `Sin resultados para "${query}"` : "No hay productos aún"}
              action={!query ? "Agregar primero" : undefined}
              onAction={() => setShowForm("new")}
            />
          )}
        </div>
      )}

      <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={p => setPage(p)} />
    </div>
  );
}