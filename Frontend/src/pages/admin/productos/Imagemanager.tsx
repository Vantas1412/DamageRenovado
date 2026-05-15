import { useState, useRef } from "react";
import type { Imagen, ProductoWithImagenes } from "../../../types/types";
import { apiService } from "../../../services/apiService";
import { getSrc, getPrincipalId, type ToastFn } from "./utils";
import { S } from "./index";
import {
  IconStar, IconStarOutline, IconTrash, IconLoader, IconImage, IconImageLg,
  IconCamera, IconUpload, IconChevLeft, IconChevRight,
} from "./IndexIcons";
import { Modal, ModalHeader } from "./Primitives";
import { applyWatermark } from "./Watermark"; // ← NUEVO

/* ─── Sub-components ──────────────────────────────────────── */

function ImageViewer({
  images,
  activeIdx,
  principalId,
  imgErr,
  onPrev,
  onNext,
  onTouchStart,
  onTouchEnd,
  onSetPrincipal,
  onDelete,
  deleting,
}: {
  images: Imagen[];
  activeIdx: number;
  principalId: number | null;
  imgErr: Record<number, boolean>;
  onPrev: () => void;
  onNext: () => void;
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent) => void;
  onSetPrincipal: () => void;
  onDelete: (id: number) => void;
  deleting: number | null;
}) {
  const active        = images[activeIdx];
  const activeIsPrinc = active ? principalId === active.id : false;

  if (images.length === 0) {
    return (
      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        minHeight: 160, gap: 12, color: "var(--text-faint)",
      }}>
        <IconImageLg />
        <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12 }}>Sin imágenes</p>
      </div>
    );
  }

  return (
    <div style={{ position: "relative" }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {images.length > 1 && (
        <>
          {([
            { dir: "prev", fn: onPrev, pos: { left: 10 } },
            { dir: "next", fn: onNext, pos: { right: 10 } },
          ] as const).map(({ dir, fn, pos }) => (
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
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 0", gap: 8, color: "var(--text-faint)" }}>
            <IconImageLg />
            <small style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10 }}>{active?.imagen_path}</small>
          </div>
        ) : (
          <img key={active?.id} src={getSrc(active)} alt=""
            style={{ maxWidth: "100%", maxHeight: 300, objectFit: "contain" }}
          />
        )}
      </div>

      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "10px 16px",
        borderTop: "1px solid var(--damage-border)",
        gap: 8,
      }}>
        {images.length > 1 && (
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 14, letterSpacing: "0.1em", color: "var(--text-faint)" }}>
            {activeIdx + 1} / {images.length}
          </span>
        )}
        <button
          onClick={onSetPrincipal}
          style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "6px 12px",
            background: activeIsPrinc ? "var(--damage-sand)" : "none",
            border: activeIsPrinc ? "1px solid var(--damage-sand)" : "1px solid var(--damage-border-md)",
            borderRadius: 2, cursor: "pointer",
            fontFamily: "'Barlow', sans-serif",
            fontSize: 10, fontWeight: 700,
            letterSpacing: "0.1em", textTransform: "uppercase",
            color: activeIsPrinc ? "var(--damage-black)" : "var(--text-faint)",
            transition: "background 0.15s, color 0.15s",
          }}
        >
          {activeIsPrinc ? <IconStar /> : <IconStarOutline />}
          {activeIsPrinc ? "Principal" : "Hacer principal"}
        </button>
        <button
          onClick={() => active && onDelete(active.id)}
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
  );
}

function ThumbnailStrip({
  images,
  activeIdx,
  principalId,
  imgErr,
  onSelect,
}: {
  images: Imagen[];
  activeIdx: number;
  principalId: number | null;
  imgErr: Record<number, boolean>;
  onSelect: (i: number) => void;
}) {
  if (images.length <= 1) return null;
  return (
    <div style={{
      display: "flex", gap: 6, padding: "10px 16px",
      overflowX: "auto", borderTop: "1px solid var(--damage-border)",
      background: "rgba(0,0,0,0.2)", flexShrink: 0,
      scrollbarWidth: "none",
    }}>
      {images.map((img, i) => (
        <button key={img.id} onClick={() => onSelect(i)} style={{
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
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", color: "var(--text-faint)" }}>
              <IconImage />
            </div>
          ) : (
            <img src={getSrc(img)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )}
          {principalId === img.id && (
            <span style={{ position: "absolute", top: 2, right: 2, color: "var(--damage-sand)" }}>
              <IconStar />
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function UploadZone({
  preview,
  uploading,
  fileRef,
  onPreviewChange,
  onUpload,
  onCancel,
}: {
  preview: string | null;
  uploading: boolean;
  fileRef: React.RefObject<HTMLInputElement>;
  onPreviewChange: (url: string) => void;
  onUpload: () => void;
  onCancel: () => void;
}) {
  return (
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
            <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", margin: 0 }}>
              Clic para agregar imagen
            </p>
            <small style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, color: "rgba(201,169,110,0.25)" }}>
              JPG · PNG · WEBP · Máx 5 MB
            </small>
          </>
        )}
        <input
          ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
          onChange={e => { const f = e.target.files?.[0]; if (f) onPreviewChange(URL.createObjectURL(f)); }}
        />
      </div>
      {preview && (
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button style={{ ...S.btnPrimary, flex: 1 }} onClick={onUpload} disabled={uploading}>
            {uploading ? <><IconLoader /> Subiendo…</> : <><IconUpload /> Subir imagen</>}
          </button>
          <button style={S.btnSecondary} onClick={onCancel}>Cancelar</button>
        </div>
      )}
    </div>
  );
}

/* ─── Main export ─────────────────────────────────────────── */
export function ImageManager({ producto, onClose, onRefresh, toast }: {
  producto: ProductoWithImagenes;
  onClose: () => void;
  onRefresh: (u: ProductoWithImagenes) => void;
  toast: ToastFn;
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

  // ── MODIFICADO: aplica marca de agua antes de subir ──────────────────────
  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      // Aplicar marca de agua (Fondo.svg + QR en esquina superior derecha)
      const watermarkedFile = await applyWatermark(file);

      const fd = new FormData();
      fd.append("imagen", watermarkedFile);          // ← archivo con marca de agua
      fd.append("producto_id", String(producto.id));
      const nueva = await apiService.createImagen(fd);
      const nxt   = [...images, nueva];
      setImages(nxt);
      setActiveIdx(nxt.length - 1);
      setPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      onRefresh({ ...producto, imagenes: nxt });
      toast("Imagen subida ✓");
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setUploading(false); }
  };
  // ─────────────────────────────────────────────────────────────────────────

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
      onRefresh(updated);
      toast("Imagen eliminada");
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

  const handleCancelUpload = () => {
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Modal onClose={onClose} maxWidth={580}>
      <ModalHeader
        title={String(producto.descripcion ?? "")}
        subtitle={
          producto.categoria && typeof producto.categoria === "object"
            ? String((producto.categoria as { nombre?: unknown }).nombre ?? "")
            : typeof producto.categoria === "string"
              ? producto.categoria
              : undefined
        }
        onClose={onClose}
      />

      <div style={{ flexShrink: 0, background: "rgba(0,0,0,0.3)" }}>
        <ImageViewer
          images={images}
          activeIdx={activeIdx}
          principalId={principalId}
          imgErr={imgErr}
          onPrev={prev}
          onNext={next}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onSetPrincipal={handleSetPrincipal}
          onDelete={handleDelete}
          deleting={deleting}
        />
      </div>

      <ThumbnailStrip
        images={images}
        activeIdx={activeIdx}
        principalId={principalId}
        imgErr={imgErr}
        onSelect={setActiveIdx}
      />

      <UploadZone
        preview={preview}
        uploading={uploading}
        fileRef={fileRef}
        onPreviewChange={setPreview}
        onUpload={handleUpload}
        onCancel={handleCancelUpload}
      />
    </Modal>
  );
}