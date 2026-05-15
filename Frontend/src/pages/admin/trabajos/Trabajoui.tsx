// TrabajoUI.tsx
import { useState, useRef, useEffect } from "react";
import type { ProductoWithImagenes, TipoPrecio } from "../../../types/types";
import { fmt, type LineItem } from "./Trabajosutils";
import { IconX, IconCheck, IconSearch, IconTrash } from "./Trabajosicons";

/* ─── Safe categoria name extractor ─────────────────────────
 * La API puede devolver prod.categoria como:
 *   - string (comportamiento esperado original)
 *   - objeto { id, nombre, created_at, updated_at } (cuando la relación viene populada)
 *   - undefined / null
 * Esta función normaliza los tres casos a string siempre.
 * ────────────────────────────────────────────────────────── */
function getCatNombre(prod: ProductoWithImagenes): string {
  const c = prod.categoria as unknown;
  if (typeof c === "string" && c.trim()) return c;
  if (c && typeof c === "object" && "nombre" in (c as object)) {
    const n = (c as { nombre: unknown }).nombre;
    if (typeof n === "string" && n.trim()) return n;
  }
  return prod.categoria_id != null ? `Cat #${prod.categoria_id}` : "";
}

/* ─── Helpers de precios ─────────────────────────────────── */
function getDefaultPrecio(producto: ProductoWithImagenes): { tipo: TipoPrecio; valor: number } | null {
  if (producto.precio_unidad !== null && producto.precio_unidad !== undefined)
    return { tipo: "unidad", valor: producto.precio_unidad };
  if (producto.precio_docena !== null && producto.precio_docena !== undefined)
    return { tipo: "docena", valor: producto.precio_docena };
  if (producto.precio_cien !== null && producto.precio_cien !== undefined)
    return { tipo: "cien", valor: producto.precio_cien };
  return null;
}

function getPrecioByType(producto: ProductoWithImagenes, tipo: TipoPrecio): number | null {
  const map: Record<TipoPrecio, number | null> = {
    unidad: producto.precio_unidad ?? null,
    docena: producto.precio_docena ?? null,
    cien:   producto.precio_cien   ?? null,
  };
  return map[tipo] ?? null;
}

/* ─── Input ──────────────────────────────────────────────── */
export function InputEl(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { style, onFocus, onBlur, ...rest } = props;
  return (
    <input
      {...rest}
      style={{
        width: "100%",
        background: "var(--input-bg)",
        border: "1px solid var(--damage-border-md)",
        borderRadius: 5,
        padding: "11px 14px",
        fontFamily: "'Barlow', sans-serif",
        fontSize: 14,
        color: "var(--text-main)",
        outline: "none",
        boxSizing: "border-box" as const,
        transition: "border-color 0.2s, background 0.2s",
        ...style,
      }}
      onFocus={e => {
        e.target.style.borderColor = "var(--damage-sand)";
        e.target.style.background  = "var(--input-bg-focus)";
        onFocus?.(e);
      }}
      onBlur={e => {
        e.target.style.borderColor = "var(--damage-border-md)";
        e.target.style.background  = "var(--input-bg)";
        onBlur?.(e);
      }}
    />
  );
}

/* ─── Field ──────────────────────────────────────────────── */
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <label style={{
        display: "block",
        fontFamily: "'Barlow', sans-serif",
        fontSize: 10, fontWeight: 700,
        letterSpacing: "0.14em", textTransform: "uppercase" as const,
        color: "var(--damage-sand-dk)",
      }}>
        {label}
      </label>
      {children}
    </div>
  );
}

/* ─── MetodoSelector ─────────────────────────────────────── */
const METODOS_PAGO = ["Efectivo", "Transferencia", "QR"];

export function MetodoSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
      {METODOS_PAGO.map(m => {
        const active = value === m;
        return (
          <button
            key={m} type="button"
            onClick={() => onChange(active ? "" : m)}
            style={{
              padding: "10px 8px", minHeight: 42,
              borderRadius: 5,
              fontFamily: "'Barlow', sans-serif", fontSize: 13, fontWeight: 700,
              letterSpacing: "0.04em", cursor: "pointer", transition: "all 0.15s",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const,
              ...(active
                ? { background: "var(--damage-sand)", border: "1px solid var(--damage-sand)", color: "var(--damage-black)" }
                : { background: "var(--input-bg)", border: "1px solid var(--damage-border-md)", color: "var(--text-muted)" }),
            }}
          >
            {m}
          </button>
        );
      })}
    </div>
  );
}

/* ─── Modal primitives ───────────────────────────────────── */
export function ModalWrap({ onClose, maxWidth = 580, children }: {
  onClose: () => void; maxWidth?: number; children: React.ReactNode;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", display: "flex", alignItems: "flex-end", justifyContent: "center", padding: "0" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{ position: "relative", width: "100%", maxWidth, minWidth: 0, boxSizing: "border-box", display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--bg-carbon)", border: "1px solid var(--damage-border)", borderTop: "3px solid var(--damage-sand)", borderRadius: "6px 6px 0 0", maxHeight: "92dvh", boxShadow: "var(--shadow-modal)", animation: "fadeUp 0.25s ease both" }}
        onClick={e => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalHeader({ title, subtitle, onClose, actions }: {
  title: string; subtitle?: string; onClose: () => void; actions?: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, padding: "20px 24px", borderBottom: "1px solid var(--damage-border)", background: "rgba(0,0,0,0.18)", flexShrink: 0 }}>
      <div style={{ minWidth: 0 }}>
        <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: "0.1em", color: "var(--text-main)", margin: 0, lineHeight: 1 }}>
          {title}
        </h3>
        {subtitle && (
          <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", marginTop: 5, lineHeight: 1.5, overflowWrap: "break-word", wordBreak: "break-word" }}>
            {subtitle}
          </p>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        {actions}
        <button onClick={onClose} style={{ width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--input-bg)", border: "1px solid var(--damage-border-md)", borderRadius: 5, cursor: "pointer", color: "var(--damage-sand-dk)", transition: "background 0.15s, color 0.15s" }}>
          <IconX />
        </button>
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
    <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, padding: "16px 24px", paddingBottom: "max(16px, env(safe-area-inset-bottom, 16px))", borderTop: "1px solid var(--damage-border)", background: "rgba(0,0,0,0.18)", flexShrink: 0 }}>
      {children}
    </div>
  );
}

/* ─── ProgressBar ────────────────────────────────────────── */
export function ProgressBar({ pct: p }: { pct: number }) {
  return (
    <div style={{ height: 5, background: "var(--damage-border)", borderRadius: 99, overflow: "hidden" }}>
      <div style={{ height: "100%", borderRadius: 99, transition: "width 0.5s ease", width: `${p}%`, background: p >= 100 ? "#4aa870" : p >= 50 ? "linear-gradient(to right, var(--damage-sand), #dfc87a)" : "linear-gradient(to right, #c07830, var(--damage-sand))" }} />
    </div>
  );
}

/* ─── SummaryRow ─────────────────────────────────────────── */
export function SummaryRow({ label, value, valueColor }: {
  label: string; value: string; valueColor?: string;
}) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" as const, color: "var(--text-faint)" }}>
        {label}
      </span>
      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 14, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: valueColor || "var(--text-muted)" }}>
        {value}
      </span>
    </div>
  );
}

/* ─── EstadoChip ─────────────────────────────────────────── */
export function EstadoChip({ isPaid }: { isPaid: boolean }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700,
      letterSpacing: "0.12em", textTransform: "uppercase" as const,
      padding: "4px 10px", borderRadius: 4, whiteSpace: "nowrap" as const,
      ...(isPaid
        ? { color: "#4aa870", background: "rgba(74,168,112,0.10)", border: "1px solid rgba(74,168,112,0.25)" }
        : { color: "var(--damage-sand)", background: "rgba(201,169,110,0.10)", border: "1px solid rgba(201,169,110,0.25)" }),
    }}>
      {isPaid && <IconCheck />}
      {isPaid ? "Cancelado" : "Pendiente"}
    </span>
  );
}

/* ─── ProductoSelector ───────────────────────────────────── */
export function ProductoSelector({ productos, items, onChange }: {
  productos: ProductoWithImagenes[]; items: LineItem[]; onChange: (i: LineItem[]) => void;
}) {
  const [search, setSearch]     = useState("");
  const [showList, setShowList] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Busca por descripción Y categoría, pero solo muestra el nombre en el dropdown
  const filtered = productos.filter(p => {
    if (!search.trim()) return true;
    const q    = search.toLowerCase();
    const desc = (p.descripcion ?? "").toLowerCase();
    const cat  = getCatNombre(p).toLowerCase();
    return desc.includes(q) || cat.includes(q);
  });

  const add = (prod: ProductoWithImagenes) => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    if (items.find(i => i.producto_id === prod.id)) { setSearch(""); setShowList(false); return; }
    const defaultPrecio = getDefaultPrecio(prod);
    if (!defaultPrecio) return;
    onChange([...items, {
      producto_id:     prod.id,
      descripcion:     prod.descripcion,
      cantidad:        1,
      tipo_precio:     defaultPrecio.tipo,
      precio_unitario: defaultPrecio.valor,
    }]);
    setSearch(""); setShowList(false);
  };

  const remove = (id: number) => onChange(items.filter(i => i.producto_id !== id));

  const update = (id: number, field: "cantidad" | "precio_unitario", raw: string) => {
    if (field === "cantidad") {
      const cantidad = Math.max(1, Math.round(parseFloat(raw) || 1));
      const prod = productos.find(p => p.id === id);
      if (prod) {
        // Tipo automático según cantidad
        const tipoAuto: TipoPrecio =
          cantidad >= 100 ? "cien" : cantidad >= 12 ? "docena" : "unidad";
        const tipoDisponible =
          (tipoAuto === "cien"   && prod.precio_cien   != null) ? "cien"   :
          (tipoAuto === "docena" && prod.precio_docena != null) ? "docena" :
          (prod.precio_unidad != null) ? "unidad" :
          (prod.precio_docena != null) ? "docena" : "cien";
        const nuevoPrecio = getPrecioByType(prod, tipoDisponible as TipoPrecio);
        onChange(items.map(i =>
          i.producto_id === id
            ? { ...i, cantidad, tipo_precio: tipoDisponible as TipoPrecio, precio_unitario: nuevoPrecio ?? i.precio_unitario }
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

  const labelStyle: React.CSSProperties = {
    fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700,
    letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-faint)",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Search input */}
      <div style={{ position: "relative" }}>
        <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--damage-sand-dk)", opacity: 0.5, pointerEvents: "none", display: "flex" }}>
          <IconSearch />
        </span>
        <input
          style={{
            width: "100%", background: "var(--input-bg)",
            border: "1px solid var(--damage-border-md)", borderRadius: 5,
            padding: "11px 14px 11px 40px",
            fontFamily: "'Barlow', sans-serif", fontSize: 14, color: "var(--text-main)",
            outline: "none", boxSizing: "border-box", transition: "border-color 0.2s, background 0.2s",
          }}
          placeholder="Agregar producto…"
          value={search}
          onChange={e => { setSearch(e.target.value); setShowList(true); }}
          onFocus={e => { setShowList(true); e.target.style.borderColor = "var(--damage-sand)"; e.target.style.background = "var(--input-bg-focus)"; }}
          onBlur={e => { blurTimer.current = setTimeout(() => setShowList(false), 220); e.target.style.borderColor = "var(--damage-border-md)"; e.target.style.background = "var(--input-bg)"; }}
        />

        {/* Dropdown — solo nombre del producto */}
        {showList && filtered.length > 0 && (
          <div style={{
            position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
            zIndex: 80, overflowY: "auto", overflowX: "hidden", maxHeight: 220,
            background: "var(--bg-charcoal)", border: "1px solid var(--damage-border-md)",
            borderRadius: 6, boxShadow: "var(--shadow-modal)", padding: "4px 0",
          }}>
            {filtered.slice(0, 10).map(p => (
              <button key={p.id}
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
                {/* Solo nombre — categoría usada en el filtro pero no visible */}
                <span style={{
                  flex: 1, fontFamily: "'Barlow', sans-serif", fontSize: 13,
                  color: "var(--text-main)", overflow: "hidden",
                  textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {p.descripcion}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Items — layout dos filas */}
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
                  {item.descripcion}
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
                {/* Cantidad */}
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={labelStyle}>Cant.</span>
                  <input
                    type="number" min={1} value={item.cantidad}
                    style={{
                      background: "var(--bg-charcoal)", border: "1px solid var(--damage-border-md)",
                      borderRadius: 4, padding: "5px 6px", textAlign: "center",
                      fontSize: 12, color: "var(--text-main)", outline: "none",
                      width: "100%", boxSizing: "border-box" as const, minWidth: 0,
                    }}
                    onChange={e => update(item.producto_id, "cantidad", e.target.value)}
                  />
                </div>

                {/* Tipo — solo texto, sin selector */}
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={labelStyle}>Tipo</span>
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

                {/* Precio */}
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={labelStyle}>Precio</span>
                  <input
                    type="number" min={0} step={0.5} value={item.precio_unitario}
                    style={{
                      background: "var(--bg-charcoal)", border: "1px solid var(--damage-border-md)",
                      borderRadius: 4, padding: "5px 6px", textAlign: "right",
                      fontSize: 12, color: "var(--text-main)", outline: "none",
                      width: "100%", boxSizing: "border-box" as const, minWidth: 0,
                    }}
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
        {adicional  > 0 && <SummaryRow label="Adicional" value={`+ ${fmt(adicional)}`} valueColor="#4aa870" />}
      </div>
      <div style={{ borderTop: "1px solid var(--damage-border)", padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" as const, color: "var(--text-faint)" }}>TOTAL</span>
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, letterSpacing: "0.08em", color: "var(--damage-sand)" }}>{fmt(total)}</span>
      </div>
    </div>
  );
}