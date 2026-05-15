// src/pages/admin/productos/ProductoFormPage.tsx
import { useState, useRef, useEffect } from "react";
import type {
  ProductoWithImagenes, Categoria, Subcategoria,
  CreateProductoDTO, UpdateProductoDTO,
} from "../../../types/types";
import { apiService } from "../../../services/apiService";
import { type ToastFn } from "./utils";
import { S } from "./index";
import {
  IconLoader, IconCheck, IconCamera, IconAlertTriangle, IconX,
} from "./IndexIcons";
import { Field, InputEl, SelectEl, TextareaEl } from "./Primitives";
import { applyWatermark } from "./Watermark";

function parseOptionalNumber(val: string): number | null {
  const t = val.trim();
  if (t === "") return null;
  const n = parseFloat(t);
  return isNaN(n) || n < 0 ? null : n;
}

function atLeastOnePrice(p: { u: string; d: string; c: string }): boolean {
  return [p.u, p.d, p.c].some(v => v.trim() !== "" && !isNaN(parseFloat(v)) && parseFloat(v) >= 0);
}

function StepIndicator({ step }: { step: 1 | 2 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", paddingBottom: 24 }}>
      {([{ n: 1, label: "Datos" }, { n: 2, label: "Imagen" }] as const).map(({ n, label }, i) => (
        <div key={n} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 26, height: 26, borderRadius: 4,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: step >= n ? "var(--damage-sand)" : "rgba(201,169,110,0.08)",
              border: `1px solid ${step >= n ? "var(--damage-sand)" : "var(--damage-border-md)"}`,
              fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, letterSpacing: "0.06em",
              color: step >= n ? "var(--damage-black)" : "var(--text-faint)",
              transition: "background 0.2s",
            }}>{n}</div>
            <span style={{
              fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 600,
              letterSpacing: "0.06em", textTransform: "uppercase",
              color: step >= n ? "var(--text-main)" : "var(--text-faint)",
            }}>{label}</span>
          </div>
          {i === 0 && <div style={{ width: 36, height: 1, margin: "0 12px", background: step >= 2 ? "var(--damage-sand)" : "var(--damage-border)", transition: "background 0.3s" }} />}
        </div>
      ))}
    </div>
  );
}

/* ─── Step 1: datos ──────────────────────────────────────── */
function StepDatos({
  form, categorias, subcategorias, subcatsFiltradas,
  onChange, onCatChange, onSubcatChange,
}: {
  form: {
    categoria_id: string;
    subcategoria_id: string;
    descripcion: string;
    precio_unidad: string;
    precio_docena: string;
    precio_cien: string;
  };
  categorias: Categoria[];
  subcategorias: Subcategoria[];
  subcatsFiltradas: Subcategoria[];
  onChange: (k: string, v: string) => void;
  onCatChange: (v: string) => void;
  onSubcatChange: (v: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Categoría */}
      <Field label="Categoría" required>
        <SelectEl value={form.categoria_id} onChange={e => onCatChange(e.target.value)}>
          <option value="">— Selecciona categoría —</option>
          {categorias.map(c => (
            <option key={c.id} value={String(c.id)}>{c.nombre}</option>
          ))}
        </SelectEl>
      </Field>

      {/* Subcategoría — solo si la cat tiene subs */}
      {form.categoria_id && subcatsFiltradas.length > 0 && (
        <Field label="Subcategoría">
          <SelectEl value={form.subcategoria_id} onChange={e => onSubcatChange(e.target.value)}>
            <option value="">— Sin subcategoría —</option>
            {subcatsFiltradas.map(s => (
              <option key={s.id} value={String(s.id)}>{s.nombre}</option>
            ))}
          </SelectEl>
        </Field>
      )}

      {/* Descripción */}
      <Field label="Descripción" required>
        <TextareaEl
          rows={3}
          placeholder="Describe el producto…"
          value={form.descripcion}
          onChange={e => onChange("descripcion", e.target.value)}
        />
      </Field>

      {/* Precios */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <p style={{
          fontFamily: "'Barlow', sans-serif", fontSize: 11, fontWeight: 600,
          letterSpacing: "0.06em", textTransform: "uppercase",
          color: "var(--text-muted)", margin: 0,
        }}>
          Precios <span style={{ color: "var(--damage-sand)", fontWeight: 700 }}>*</span>
          <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, marginLeft: 6 }}>
            (al menos uno)
          </span>
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12 }}>
          <Field label="Por unidad (Bs.)">
            <InputEl
              type="number" min={0} step={0.5} placeholder="0.00"
              value={form.precio_unidad}
              onChange={e => onChange("precio_unidad", e.target.value)}
            />
          </Field>
          <Field label="Por docena (Bs.)">
            <InputEl
              type="number" min={0} step={0.5} placeholder="0.00"
              value={form.precio_docena}
              onChange={e => onChange("precio_docena", e.target.value)}
            />
          </Field>
          <Field label="Por 100 u. (Bs.)">
            <InputEl
              type="number" min={0} step={0.5} placeholder="0.00"
              value={form.precio_cien}
              onChange={e => onChange("precio_cien", e.target.value)}
            />
          </Field>
        </div>
      </div>
    </div>
  );
}

/* ─── Step 2: imagen ─────────────────────────────────────── */
function StepImagen({
  preview, fileRef, onPreviewChange,
}: {
  preview: string | null;
  fileRef: React.RefObject<HTMLInputElement>;
  onPreviewChange: (url: string | null) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 14, color: "var(--text-muted)", lineHeight: 1.7, margin: 0 }}>
        Agrega una imagen principal para que el cliente lo vea mejor.
      </p>
      <div
        onClick={() => fileRef.current?.click()}
        style={{
          border: `2px dashed ${preview ? "var(--damage-sand)" : "var(--damage-border-md)"}`,
          borderRadius: 8, background: "rgba(201,169,110,0.02)", cursor: "pointer",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          gap: 12, minHeight: preview ? "auto" : 180, overflow: "hidden", transition: "border-color 0.2s",
        }}
      >
        {preview
          ? <img src={preview} alt="preview" style={{ width: "100%", maxHeight: 280, objectFit: "cover" }} />
          : <>
              <span style={{ color: "rgba(201,169,110,0.4)", fontSize: 28 }}><IconCamera /></span>
              <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 14, fontWeight: 700, color: "var(--text-muted)", margin: 0 }}>
                Clic para seleccionar imagen
              </p>
              <small style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(201,169,110,0.25)" }}>
                JPG · PNG · WEBP · Máx 5 MB
              </small>
            </>
        }
        <input
          ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
          onChange={e => { const f = e.target.files?.[0]; if (f) onPreviewChange(URL.createObjectURL(f)); }}
        />
      </div>
      {preview && (
        <button
          onClick={() => { onPreviewChange(null); if (fileRef.current) fileRef.current.value = ""; }}
          style={{ ...S.btnSecondary, alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, padding: "8px 14px" }}
        >
          <IconX /> Cambiar imagen
        </button>
      )}
      {!preview && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "12px 16px",
          background: "rgba(192,80,74,0.06)", border: "1px solid rgba(192,80,74,0.2)", borderRadius: 6,
          fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "#c0504a",
        }}>
          <IconAlertTriangle /> Sin imagen el producto no se mostrará al cliente.
        </div>
      )}
    </div>
  );
}

/* ════ FORM PAGE ═════════════════════════════════════════════ */
export function ProductoFormPage({
  producto, categorias, subcategorias, onClose, onSaved, toast,
}: {
  producto?: ProductoWithImagenes;
  categorias: Categoria[];
  subcategorias: Subcategoria[];
  onClose: () => void;
  onSaved: (p: ProductoWithImagenes) => void;
  toast: ToastFn;
}) {
  const isEdit = !!producto;

  const [form, setForm] = useState({
    categoria_id:    isEdit ? String(producto!.categoria_id ?? "") : "",
    subcategoria_id: isEdit ? String(producto!.subcategoria_id ?? "") : "",
    descripcion:     isEdit ? String(producto!.descripcion ?? "") : "",
    precio_unidad:   isEdit ? (producto!.precio_unidad  != null ? String(producto!.precio_unidad)  : "") : "",
    precio_docena:   isEdit ? (producto!.precio_docena  != null ? String(producto!.precio_docena)  : "") : "",
    precio_cien:     isEdit ? (producto!.precio_cien    != null ? String(producto!.precio_cien)    : "") : "",
  });

  const [step, setStep]         = useState<1 | 2>(1);
  const [saving, setSaving]     = useState(false);
  const [newProd, setNewProd]   = useState<ProductoWithImagenes | null>(null);
  const [preview, setPreview]   = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleCatChange = (v: string) => {
    setForm(f => ({ ...f, categoria_id: v, subcategoria_id: "" }));
  };

  const subcatsFiltradas = form.categoria_id
    ? subcategorias.filter(s => s.categoria_id === Number(form.categoria_id))
    : [];

  const valid =
    !!form.categoria_id &&
    !!form.descripcion.trim() &&
    atLeastOnePrice({ u: form.precio_unidad, d: form.precio_docena, c: form.precio_cien });

  const catLabel = String(categorias.find(c => c.id === Number(form.categoria_id))?.nombre ?? "");
  const subcatLabel = String(subcategorias.find(s => s.id === Number(form.subcategoria_id))?.nombre ?? "");

  const handleSave = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      const payload = {
        categoria_id:    Number(form.categoria_id),
        subcategoria_id: form.subcategoria_id ? Number(form.subcategoria_id) : null,
        descripcion:     form.descripcion.trim(),
        precio_unidad:   parseOptionalNumber(form.precio_unidad),
        precio_docena:   parseOptionalNumber(form.precio_docena),
        precio_cien:     parseOptionalNumber(form.precio_cien),
      };

      if (isEdit) {
        const updated = await apiService.updateProducto(producto!.id, payload as UpdateProductoDTO);
        onSaved({ ...producto!, ...updated });
        toast("Producto actualizado ✓");
        onClose();
      } else {
        const created = await apiService.createProducto(payload as CreateProductoDTO);
        setNewProd({ ...created, imagenes: [] });
        toast("Producto creado ✓");
        setStep(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async () => {
    if (!newProd) return;
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const wf = await applyWatermark(file);
      const fd = new FormData();
      fd.append("imagen", wf);
      fd.append("producto_id", String(newProd.id));
      const img = await apiService.createImagen(fd);
      let final: ProductoWithImagenes = { ...newProd, imagenes: [img] };
      try {
        const u = await apiService.setImagenPrincipal(newProd.id, img.id);
        final = { ...u, imagenes: [img] };
      } catch { /**/ }
      onSaved(final);
      toast("Producto listo con imagen ✓");
      onClose();
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: 620, margin: "0 auto", paddingBottom: 40, animation: "dmg-fade-up 0.2s ease both" }}>
      <style>{`@keyframes dmg-fade-up { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }`}</style>

      {/* Header */}
      <div style={{
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        paddingBottom: 20, borderBottom: "1px solid var(--damage-border)", marginBottom: 24,
      }}>
        <div>
          <h2 style={{
            fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.1em",
            color: "var(--text-main)", margin: 0,
          }}>
            {isEdit ? `Editar producto #${producto!.id}` : step === 1 ? "Nuevo producto" : "Agregar imagen"}
          </h2>
          {isEdit && (
            <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", marginTop: 5 }}>
              {catLabel}{subcatLabel ? ` › ${subcatLabel}` : ""} · {String(producto!.descripcion ?? "")}
            </p>
          )}
        </div>
        <button onClick={onClose} style={S.iconBtn}><IconX /></button>
      </div>

      {!isEdit && <StepIndicator step={step} />}

      {(isEdit || step === 1) && (
        <StepDatos
          form={form}
          categorias={categorias}
          subcategorias={subcategorias}
          subcatsFiltradas={subcatsFiltradas}
          onChange={set}
          onCatChange={handleCatChange}
          onSubcatChange={v => set("subcategoria_id", v)}
        />
      )}

      {!isEdit && step === 2 && (
        <StepImagen preview={preview} fileRef={fileRef} onPreviewChange={setPreview} />
      )}

      {/* Footer buttons */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10,
        marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--damage-border)",
      }}>
        {isEdit || step === 1 ? (
          <>
            <button style={S.btnSecondary} onClick={onClose}>Cancelar</button>
            <button
              style={{ ...S.btnPrimary, opacity: saving || !valid ? 0.5 : 1 }}
              onClick={handleSave}
              disabled={saving || !valid}
            >
              {saving
                ? <><IconLoader /> Guardando…</>
                : isEdit
                  ? <><IconCheck /> Guardar cambios</>
                  : <>Continuar →</>
              }
            </button>
          </>
        ) : (
          <>
            <button
              style={S.btnSecondary}
              onClick={() => { if (newProd) { onSaved(newProd); onClose(); } }}
            >
              Omitir imagen
            </button>
            {preview
              ? (
                <button
                  style={{ ...S.btnPrimary, opacity: uploading ? 0.5 : 1 }}
                  onClick={handleUpload}
                  disabled={uploading}
                >
                  {uploading ? <><IconLoader /> Subiendo…</> : <><IconCheck /> Subir y finalizar</>}
                </button>
              )
              : (
                <button style={{ ...S.btnPrimary, opacity: 0.4 }} disabled>
                  Selecciona imagen
                </button>
              )
            }
          </>
        )}
      </div>
    </div>
  );
}
