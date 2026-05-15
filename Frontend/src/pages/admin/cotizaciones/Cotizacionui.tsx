// CotizacionUI.tsx
import { useState, useRef, useEffect } from "react";
import type { ProductoWithImagenes } from "../../../types/types";
import type { CotizacionEstado, TipoPrecio } from "../../../types/types";
import { S, ESTADO_STYLES, fmt, type LineItem } from "./Cotizacionesutils";
import { IconX, IconSearch } from "./Cotizacionesicons";

/* ─── Helpers ────────────────────────────────────────────── */

/** Devuelve el primer precio disponible y su tipo, o null si no hay ninguno */
function getDefaultPrecio(producto: ProductoWithImagenes): { tipo: TipoPrecio; valor: number } | null {
  if (producto.precio_unidad !== null && producto.precio_unidad !== undefined)
    return { tipo: "unidad", valor: producto.precio_unidad };
  if (producto.precio_docena !== null && producto.precio_docena !== undefined)
    return { tipo: "docena", valor: producto.precio_docena };
  if (producto.precio_cien !== null && producto.precio_cien !== undefined)
    return { tipo: "cien", valor: producto.precio_cien };
  return null;
}

/** Obtiene el valor de un tipo de precio específico (null si no existe) */
function getPrecioByType(producto: ProductoWithImagenes, tipo: TipoPrecio): number | null {
  const map: Record<TipoPrecio, number | null> = {
    unidad: producto.precio_unidad ?? null,
    docena: producto.precio_docena ?? null,
    cien: producto.precio_cien ?? null,
  };
  return map[tipo] ?? null;
}

// FIX: extrae el nombre de un campo relacional que puede llegar como objeto o string
function resolveCategoriaNombre(campo: unknown, fallbackId?: number | null): string {
  if (campo && typeof campo === "object" && "nombre" in (campo as object)) {
    const n = (campo as { nombre: unknown }).nombre;
    if (typeof n === "string" && n.trim() !== "") return n;
  }
  if (typeof campo === "string" && campo.trim() !== "") return campo;
  if (fallbackId != null) return `Cat #${fallbackId}`;
  return "";
}

export function InputEl(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { onFocus, onBlur, ...rest } = props;

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = "var(--damage-sand)";
    e.target.style.background = "var(--input-bg-focus)";
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = "var(--damage-border-md)";
    e.target.style.background = "var(--input-bg)";
    if (onBlur) onBlur(e);
  };

  return (
    <input
      {...rest}
      style={{ ...S.input, ...rest.style }}
      onFocus={handleFocus}
      onBlur={handleBlur}
    />
  );
}

/* ─── SelectEl ───────────────────────────────────────────── */
export function SelectEl(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      style={{ ...S.input, appearance: "none", cursor: "pointer", ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; }}
    />
  );
}

/* ─── Field ──────────────────────────────────────────────── */
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <label style={S.label}>{label}</label>
      {children}
    </div>
  );
}

/* ─── EstadoChip ─────────────────────────────────────────── */
export function EstadoChip({ estado }: { estado: CotizacionEstado }) {
  return (
    <span style={{
      ...ESTADO_STYLES[estado],
      fontFamily: "'Barlow', sans-serif",
      fontSize: 10, fontWeight: 700,
      letterSpacing: "0.12em", textTransform: "uppercase",
      padding: "4px 10px", borderRadius: 4, whiteSpace: "nowrap",
    }}>
      {estado}
    </span>
  );
}

/* ─── SummaryRow ─────────────────────────────────────────── */
export function SummaryRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-faint)" }}>{label}</span>
      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 14, fontWeight: 600, color: valueColor ?? "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
}

/* ─── Modal primitives ───────────────────────────────────── */
export function Modal({ onClose, maxWidth = 540, children }: {
  onClose: () => void; maxWidth?: number; children: React.ReactNode;
}) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 16px", background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        position: "relative", width: "100%", maxWidth, maxHeight: "92vh",
        display: "flex", flexDirection: "column", overflow: "hidden",
        background: "var(--bg-carbon)",
        border: "1px solid var(--damage-border)",
        borderTop: "3px solid var(--damage-sand)",
        borderRadius: 6,
        boxShadow: "var(--shadow-modal)",
        animation: "dmg-fade-up 0.22s ease both",
      }}>
        {children}
      </div>
    </div>
  );
}

export function ModalHeader({ title, subtitle, onClose, actions }: {
  title: string; subtitle?: string; onClose: () => void; actions?: React.ReactNode;
}) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", justifyContent: "space-between",
      gap: 12, padding: "20px 24px",
      borderBottom: "1px solid var(--damage-border)",
      background: "rgba(0,0,0,0.18)", flexShrink: 0,
    }}>
      <div style={{ minWidth: 0 }}>
        <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: "0.1em", color: "var(--text-main)", margin: 0, lineHeight: 1 }}>{title}</h3>
        {subtitle && <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", marginTop: 5, letterSpacing: "0.03em" }}>{subtitle}</p>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        {actions}
        <button onClick={onClose} style={S.iconBtn}><IconX /></button>
      </div>
    </div>
  );
}

export function ModalBody({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>
      {children}
    </div>
  );
}

export function ModalFooter({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10,
      padding: "16px 24px",
      borderTop: "1px solid var(--damage-border)",
      background: "rgba(0,0,0,0.18)", flexShrink: 0,
    }}>
      {children}
    </div>
  );
}

/* ─── ProductoSelector ───────────────────────────────────── */
export function ProductoSelector({ productos, items, onChange, autoFocus = false }: {
  productos: ProductoWithImagenes[]; items: LineItem[]; onChange: (i: LineItem[]) => void; autoFocus?: boolean;
}) {
  const [search, setSearch]     = useState("");
  const [showList, setShowList] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Busca por descripción Y por categoría, pero solo muestra el nombre del producto
  const filtered = productos.filter(p =>
    !search.trim() ||
    String(p.descripcion ?? "").toLowerCase().includes(search.toLowerCase()) ||
    resolveCategoriaNombre(p.categoria, p.categoria_id).toLowerCase().includes(search.toLowerCase())
  );

  const add = (prod: ProductoWithImagenes) => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    if (items.find(i => i.producto_id === prod.id)) { setSearch(""); setShowList(false); return; }

    const defaultPrecio = getDefaultPrecio(prod);
    if (!defaultPrecio) return;

    onChange([
      ...items,
      {
        producto_id: prod.id,
        descripcion: String(prod.descripcion ?? ""),
        cantidad: 1,
        tipo_precio: defaultPrecio.tipo,
        precio_unitario: defaultPrecio.valor,
      }
    ]);
    setSearch(""); setShowList(false);
  };

  const remove = (id: number) => onChange(items.filter(i => i.producto_id !== id));

  const update = (id: number, field: "cantidad" | "precio_unitario", raw: string) => {
    if (field === "cantidad") {
      const cantidad = Math.max(1, Math.round(parseFloat(raw) || 1));
      const prod = productos.find(p => p.id === id);
      if (prod) {
        const tipoAuto: TipoPrecio =
          cantidad >= 100 ? "cien" :
          cantidad >= 12  ? "docena" :
                            "unidad";
        const tipoDisponible =
          (tipoAuto === "cien"   && prod.precio_cien   != null) ? "cien"   :
          (tipoAuto === "docena" && prod.precio_docena != null) ? "docena" :
          (prod.precio_unidad != null) ? "unidad" :
          (prod.precio_docena != null) ? "docena" : "cien";
        const nuevoPrecio = getPrecioByType(prod, tipoDisponible as TipoPrecio);
        onChange(items.map(i =>
          i.producto_id === id
            ? {
                ...i,
                cantidad,
                tipo_precio: tipoDisponible as TipoPrecio,
                precio_unitario: nuevoPrecio ?? i.precio_unitario,
              }
            : i
        ));
        return;
      }
    }

    const val = parseFloat(raw) || 0;
    onChange(items.map(i =>
      i.producto_id === id
        ? { ...i, [field]: field === "cantidad" ? Math.max(1, Math.round(val)) : Math.max(0, val) }
        : i
    ));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ position: "relative" }}>
        <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--damage-sand-dk)", opacity: 0.5, pointerEvents: "none", display: "flex" }}>
          <IconSearch />
        </span>
        <InputEl
          placeholder="Agregar producto…"
          value={search}
          autoFocus={autoFocus}
          style={{ paddingLeft: 38 }}
          onChange={e => { setSearch(e.target.value); setShowList(true); }}
          onFocus={() => setShowList(true)}
          onBlur={() => { blurTimer.current = setTimeout(() => setShowList(false), 220); }}
        />

        {/* ── Dropdown: solo muestra nombre del producto ── */}
        {showList && filtered.length > 0 && (
          <div style={{
            position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 80,
            overflowY: "auto", overflowX: "hidden", maxHeight: 220,
            background: "var(--bg-charcoal)",
            border: "1px solid var(--damage-border-md)",
            borderRadius: 6, boxShadow: "var(--shadow-modal)", padding: "4px 0",
          }}>
            {filtered.slice(0, 10).map(p => (
              <button
                key={p.id}
                onMouseDown={e => { e.preventDefault(); add(p); }}
                style={{
                  display: "flex", alignItems: "center", width: "100%", minWidth: 0,
                  padding: "10px 14px", boxSizing: "border-box",
                  background: "none", border: "none",
                  borderBottom: "1px solid var(--damage-border)",
                  cursor: "pointer", textAlign: "left", transition: "background 0.1s",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--input-bg)")}
                onMouseLeave={e => (e.currentTarget.style.background = "none")}
              >
                {/* Solo nombre — categoría omitida visualmente pero usada en el filtro */}
                <span style={{
                  flex: 1, fontFamily: "'Barlow', sans-serif", fontSize: 13,
                  color: "var(--text-main)",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {String(p.descripcion ?? "")}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {items.map(item => (
              <div key={item.producto_id} style={{
                display: "flex", flexDirection: "column", gap: 6,
                background: "var(--input-bg)", border: "1px solid var(--damage-border)",
                borderRadius: 5, padding: "8px 10px",
              }}>
                {/* Fila 1: nombre + botón eliminar */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <span style={{
                    flex: 1, fontFamily: "'Barlow', sans-serif", fontSize: 13,
                    color: "var(--text-muted)", overflow: "hidden",
                    textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>
                    {String(item.descripcion ?? "")}
                  </span>
                  <button
                    onClick={() => remove(item.producto_id)}
                    style={{
                      width: 28, height: 28, flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: "rgba(224,90,84,0.08)", border: "1px solid rgba(224,90,84,0.22)",
                      borderRadius: 4, cursor: "pointer", color: "#e05a54",
                    }}
                  >
                    <IconX />
                  </button>
                </div>

                {/* Fila 2: cant. | tipo (texto) | precio */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-faint)" }}>Cant.</span>
                    <input
                      type="number" min={1} value={item.cantidad}
                      style={{ ...S.input, padding: "5px 6px", textAlign: "center", fontSize: 12, minWidth: 0 }}
                      onChange={e => update(item.producto_id, "cantidad", e.target.value)}
                    />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-faint)" }}>Tipo</span>
                    <span style={{
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: "rgba(201,169,110,0.08)", border: "1px solid rgba(201,169,110,0.2)",
                      borderRadius: 4, padding: "5px 6px",
                      fontFamily: "'Barlow', sans-serif", fontSize: 11, fontWeight: 700,
                      letterSpacing: "0.06em", textTransform: "uppercase" as const,
                      color: "var(--damage-sand)", whiteSpace: "nowrap" as const,
                    }}>
                      {item.tipo_precio.charAt(0).toUpperCase() + item.tipo_precio.slice(1)}
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-faint)" }}>Precio</span>
                    <input
                      type="number" min={0} step={0.5} value={item.precio_unitario}
                      style={{ ...S.input, padding: "5px 6px", textAlign: "right", fontSize: 12, minWidth: 0 }}
                      onChange={e => update(item.producto_id, "precio_unitario", e.target.value)}
                    />
                  </div>
                </div>
              </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── TotalesResumen ─────────────────────────────────────── */
export function TotalesResumen({ items, descuento, adicional }: {
  items: Pick<LineItem, "cantidad" | "precio_unitario">[]; descuento: number; adicional: number;
}) {
  const subtotal = items.reduce((s, i) => s + i.cantidad * i.precio_unitario, 0);
  const total    = subtotal - descuento + adicional;
  return (
    <div style={{ background: "var(--input-bg)", border: "1px solid var(--damage-border)", borderRadius: 6, overflow: "hidden" }}>
      <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
        <SummaryRow label="Subtotal" value={fmt(subtotal)} />
        {descuento > 0 && <SummaryRow label="Descuento" value={`– ${fmt(descuento)}`} valueColor="#e05a54" />}
        {adicional > 0 && <SummaryRow label="Adicional" value={`+ ${fmt(adicional)}`} valueColor="#4aa870" />}
      </div>
      <div style={{ borderTop: "1px solid var(--damage-border)", padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-faint)" }}>TOTAL</span>
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, letterSpacing: "0.08em", color: "var(--damage-sand)" }}>{fmt(total)}</span>
      </div>
    </div>
  );
}