// src/pages/admin/cotizaciones/CotizacionesTab.tsx
import { useState, useEffect, useCallback, useRef } from "react";
import type {
  CotizacionWithRelaciones,
  ProductoWithImagenes,
  CreateCotizacionDTO,
  UpdateCotizacionDTO,
  CotizacionEstado,
} from "../../../types/types";
import { apiService } from "../../../services/apiService";
import {
  useToast,
  ToastContainer,
  ConfirmDialog,
  EmptyState,
  Pagination,
  SearchBar,
} from "../../../components/ui";
import { descargarCotizacionPDF } from "./pdfUtils";

const PAGE_SIZE = 10;
type ToastFn = (msg: string, type?: "ok" | "err" | "info") => void;
const ESTADOS: CotizacionEstado[] = ["pendiente", "aprobada", "rechazada", "convertida"];

/* ─── SVG Icons ─────────────────────────────────────────────── */
const IconPlus = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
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
const IconFilePdf = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="9" y1="15" x2="15" y2="15"/>
  </svg>
);
const IconZap = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);
const IconCalendar = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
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
const IconSearch = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

/* ─── Helpers ────────────────────────────────────────────────── */
function fmt(n: number) {
  return `Bs. ${(n ?? 0).toFixed(2)}`;
}
function fmtDate(val: string | null | undefined): string {
  if (!val) return "—";
  const d = new Date(val.includes("T") ? val : val + "T00:00:00");
  return isNaN(d.getTime()) ? val : d.toLocaleDateString("es-BO");
}
function getDefaultDates() {
  const today = new Date();
  const inicio = today.toISOString().split("T")[0];
  const entrega = new Date(today);
  entrega.setDate(entrega.getDate() + 14);
  return { fecha_inicio: inicio, fecha_entrega: entrega.toISOString().split("T")[0] };
}

/* ─── Shared inline styles ───────────────────────────────────── */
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

/* ─── Estado chip ───────────────────────────────────────────── */
const ESTADO_STYLES: Record<CotizacionEstado, React.CSSProperties> = {
  pendiente:  { color: "var(--damage-sand)",   background: "rgba(201,169,110,0.10)", border: "1px solid rgba(201,169,110,0.25)" },
  aprobada:   { color: "#4aa870",              background: "rgba(74,168,112,0.10)",  border: "1px solid rgba(74,168,112,0.25)"  },
  rechazada:  { color: "#c0504a",              background: "rgba(192,80,74,0.10)",   border: "1px solid rgba(192,80,74,0.25)"   },
  convertida: { color: "#60a5fa",              background: "rgba(96,165,250,0.10)",  border: "1px solid rgba(96,165,250,0.25)"  },
};
const ESTADO_STRIP: Record<CotizacionEstado, string> = {
  pendiente:  "var(--damage-sand)",
  aprobada:   "#4aa870",
  rechazada:  "#c0504a",
  convertida: "#60a5fa",
};

function EstadoChip({ estado }: { estado: CotizacionEstado }) {
  return (
    <span style={{
      ...ESTADO_STYLES[estado],
      fontFamily: "'Barlow', sans-serif",
      fontSize: 9, fontWeight: 700,
      letterSpacing: "0.14em", textTransform: "uppercase",
      padding: "3px 8px",
      borderRadius: 2,
      whiteSpace: "nowrap",
    }}>
      {estado}
    </span>
  );
}

/* ─── Modal shell ────────────────────────────────────────────── */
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
        position: "relative",
        width: "100%", maxWidth,
        maxHeight: "90vh",
        display: "flex", flexDirection: "column",
        overflow: "hidden",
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
      background: "rgba(0,0,0,0.2)",
      flexShrink: 0,
    }}>
      <div style={{ minWidth: 0 }}>
        <h3 style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 18, letterSpacing: "0.1em",
          color: "var(--damage-cream)", margin: 0, lineHeight: 1,
        }}>{title}</h3>
        {subtitle && (
          <p style={{
            fontFamily: "'Barlow', sans-serif",
            fontSize: 11, color: "rgba(240,230,208,0.4)",
            marginTop: 4, letterSpacing: "0.04em",
          }}>{subtitle}</p>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
        {actions}
        <button onClick={onClose} style={{ ...S.iconBtn }}>
          <IconX />
        </button>
      </div>
    </div>
  );
}

function ModalBody({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      flex: 1, overflowY: "auto",
      padding: "20px", display: "flex", flexDirection: "column", gap: 16,
    }}>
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
      background: "rgba(0,0,0,0.2)",
      flexShrink: 0,
    }}>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={S.label}>{label}</label>
      {children}
    </div>
  );
}

function InputEl(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{ ...S.input, ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; e.target.style.background = "rgba(201,169,110,0.07)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; e.target.style.background = "rgba(201,169,110,0.04)"; }}
    />
  );
}

function SelectEl(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      style={{ ...S.input, appearance: "none", cursor: "pointer", ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; }}
    />
  );
}

/* ─── Row helper ─────────────────────────────────────────────── */
function SummaryRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)" }}>{label}</span>
      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 13, fontWeight: 600, color: valueColor ?? "rgba(240,230,208,0.5)", fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
}

/* ─── Product selector ───────────────────────────────────────── */
interface LineItem { producto_id: number; descripcion: string; cantidad: number; precio_unitario: number; }

function ProductoSelector({ productos, items, onChange }: {
  productos: ProductoWithImagenes[]; items: LineItem[]; onChange: (i: LineItem[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [showList, setShowList] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filtered = productos.filter(p =>
    !search.trim() ||
    p.descripcion.toLowerCase().includes(search.toLowerCase()) ||
    p.categoria.toLowerCase().includes(search.toLowerCase())
  );

  const add = (prod: ProductoWithImagenes) => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    if (items.find(i => i.producto_id === prod.id)) { setSearch(""); setShowList(false); return; }
    onChange([...items, { producto_id: prod.id, descripcion: prod.descripcion, cantidad: 1, precio_unitario: prod.precio ?? 0 }]);
    setSearch(""); setShowList(false);
  };
  const remove = (id: number) => onChange(items.filter(i => i.producto_id !== id));
  const update = (id: number, field: "cantidad" | "precio_unitario", raw: string) => {
    const val = parseFloat(raw) || 0;
    onChange(items.map(i => i.producto_id === id ? { ...i, [field]: field === "cantidad" ? Math.max(1, Math.round(val)) : Math.max(0, val) } : i));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {/* Search input */}
      <div style={{ position: "relative" }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(201,169,110,0.3)", pointerEvents: "none", display: "flex" }}>
          <IconSearch />
        </span>
        <InputEl
          placeholder="Agregar producto…"
          value={search}
          style={{ paddingLeft: 36 }}
          onChange={e => { setSearch(e.target.value); setShowList(true); }}
          onFocus={() => setShowList(true)}
          onBlur={() => { blurTimer.current = setTimeout(() => setShowList(false), 220); }}
        />
        {showList && filtered.length > 0 && (
          <div style={{
            position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
            zIndex: 80, overflow: "hidden", overflowY: "auto",
            maxHeight: 200,
            background: "var(--damage-carbon)",
            border: "1px solid var(--damage-border)",
            borderRadius: 2,
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          }}>
            {filtered.slice(0, 10).map(p => (
              <button
                key={p.id}
                onMouseDown={e => { e.preventDefault(); add(p); }}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  width: "100%", padding: "10px 14px",
                  background: "none", border: "none",
                  borderBottom: "1px solid var(--damage-border)",
                  cursor: "pointer", textAlign: "left",
                  transition: "background 0.1s",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(201,169,110,0.06)")}
                onMouseLeave={e => (e.currentTarget.style.background = "none")}
              >
                <span style={{
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: 9, fontWeight: 700,
                  letterSpacing: "0.1em", textTransform: "uppercase",
                  color: "var(--damage-sand)",
                  background: "rgba(201,169,110,0.10)",
                  border: "1px solid rgba(201,169,110,0.2)",
                  borderRadius: 2, padding: "2px 6px",
                  whiteSpace: "nowrap",
                }}>{p.categoria}</span>
                <span style={{ flex: 1, fontFamily: "'Barlow', sans-serif", fontSize: 13, color: "var(--damage-cream)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {p.descripcion}
                </span>
                <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.3)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                  {fmt(p.precio ?? 0)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Items table */}
      {items.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {/* Header */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 60px 88px 30px", gap: 6, padding: "0 8px" }}>
            {["Producto", "Cant.", "Precio", ""].map((l, i) => (
              <span key={i} style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(240,230,208,0.25)", textAlign: i >= 1 ? "right" : "left" }}>{l}</span>
            ))}
          </div>
          {items.map(item => (
            <div key={item.producto_id} style={{
              display: "grid", gridTemplateColumns: "1fr 60px 88px 30px",
              gap: 6, alignItems: "center",
              background: "rgba(201,169,110,0.03)",
              border: "1px solid var(--damage-border)",
              borderRadius: 2, padding: "8px",
            }}>
              <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.7)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.descripcion}
              </span>
              <input type="number" min={1} value={item.cantidad}
                style={{ ...S.input, padding: "5px 6px", textAlign: "center", fontSize: 12 }}
                onChange={e => update(item.producto_id, "cantidad", e.target.value)}
              />
              <input type="number" min={0} step={0.5} value={item.precio_unitario}
                style={{ ...S.input, padding: "5px 8px", textAlign: "right", fontSize: 12 }}
                onChange={e => update(item.producto_id, "precio_unitario", e.target.value)}
              />
              <button onClick={() => remove(item.producto_id)} style={{
                width: 28, height: 28,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "rgba(192,80,74,0.08)", border: "1px solid rgba(192,80,74,0.2)",
                borderRadius: 2, cursor: "pointer", color: "#c0504a",
                transition: "background 0.15s",
              }}>
                <IconX />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Totals summary ─────────────────────────────────────────── */
function TotalesResumen({ items, descuento, adicional }: {
  items: Pick<LineItem, "cantidad" | "precio_unitario">[]; descuento: number; adicional: number;
}) {
  const subtotal = items.reduce((s, i) => s + i.cantidad * i.precio_unitario, 0);
  const total = subtotal - descuento + adicional;
  return (
    <div style={{
      background: "rgba(0,0,0,0.2)",
      border: "1px solid var(--damage-border)",
      borderRadius: 2, overflow: "hidden",
    }}>
      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        <SummaryRow label="Subtotal" value={fmt(subtotal)} />
        {descuento > 0 && <SummaryRow label="Descuento" value={`– ${fmt(descuento)}`} valueColor="#c0504a" />}
        {adicional > 0 && <SummaryRow label="Adicional" value={`+ ${fmt(adicional)}`} valueColor="#4aa870" />}
      </div>
      <div style={{
        borderTop: "1px solid var(--damage-border)",
        padding: "12px 16px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)" }}>TOTAL</span>
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.08em", color: "var(--damage-sand)" }}>{fmt(total)}</span>
      </div>
    </div>
  );
}

/* ════ FORM MODAL ════════════════════════════════════════════ */
function CotizacionFormModal({ cotizacion, productos, onClose, onSaved, toast }: {
  cotizacion?: CotizacionWithRelaciones; productos: ProductoWithImagenes[];
  onClose: () => void; onSaved: (c: CotizacionWithRelaciones) => void; toast: ToastFn;
}) {
  const isEdit = !!cotizacion;
  const def = getDefaultDates();
  const [form, setForm] = useState({
    cliente:       isEdit ? cotizacion!.cliente : "",
    descripcion:   isEdit ? (cotizacion!.descripcion ?? "") : "",
    fecha_inicio:  isEdit ? (cotizacion!.fecha_inicio ?? "") : def.fecha_inicio,
    fecha_entrega: isEdit ? (cotizacion!.fecha_entrega ?? "") : def.fecha_entrega,
    descuento:     isEdit ? String(cotizacion!.descuento ?? 0) : "0",
    adicional:     isEdit ? String(cotizacion!.adicional ?? 0) : "0",
    estado:        (isEdit ? cotizacion!.estado : "pendiente") as CotizacionEstado,
  });
  const [items, setItems] = useState<LineItem[]>(
    isEdit ? (cotizacion!.productos ?? []).map(cp => ({
      producto_id: cp.producto_id,
      descripcion: cp.producto?.descripcion ?? `#${cp.producto_id}`,
      cantidad: cp.cantidad,
      precio_unitario: cp.precio_unitario,
    })) : []
  );
  const [saving, setSaving] = useState(false);
  const desc = parseFloat(form.descuento) || 0;
  const adic = parseFloat(form.adicional) || 0;
  const valid = form.cliente.trim().length > 0;

  const handleSave = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
      const fecha_inicio  = form.fecha_inicio  || undefined;
      const fecha_entrega = form.fecha_entrega || undefined;
      if (isEdit) {
        const dto: UpdateCotizacionDTO = { cliente: form.cliente.trim(), descripcion: form.descripcion.trim() || null, fecha_inicio, fecha_entrega, descuento: desc, adicional: adic, estado: form.estado };
        await apiService.updateCotizacion(cotizacion!.id, dto);
        const existing = cotizacion!.productos ?? [];
        await Promise.all(existing.map(cp => apiService.removeProductoDeCotizacion(cp.id).catch(() => null)));
        await Promise.all(items.map(item => apiService.addProductoACotizacion({ cotizacion_id: cotizacion!.id, producto_id: item.producto_id, cantidad: item.cantidad, precio_unitario: item.precio_unitario })));
        const fresh = await apiService.getCotizacion(cotizacion!.id);
        onSaved(fresh);
        toast("Cotización actualizada ✓");
      } else {
        const dto: CreateCotizacionDTO = { cliente: form.cliente.trim(), descripcion: form.descripcion.trim() || undefined, fecha_inicio, fecha_entrega, descuento: desc, adicional: adic, estado: form.estado, productos: items.map(i => ({ producto_id: i.producto_id, cantidad: i.cantidad, precio_unitario: i.precio_unitario })) };
        const created = await apiService.createCotizacion(dto);
        onSaved(created);
        toast("Cotización creada ✓");
      }
      onClose();
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setSaving(false);
    }
  };

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  return (
    <Modal onClose={onClose} maxWidth={560}>
      <ModalHeader title={isEdit ? "Editar cotización" : "Nueva cotización"} onClose={onClose} />
      <ModalBody>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Cliente *">
              <InputEl placeholder="Nombre del cliente…" value={form.cliente} onChange={e => set("cliente", e.target.value)} />
            </Field>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Descripción">
              <InputEl placeholder="Nota interna opcional…" value={form.descripcion} onChange={e => set("descripcion", e.target.value)} />
            </Field>
          </div>
          <Field label="Fecha de inicio">
            <InputEl type="date" value={form.fecha_inicio} onChange={e => set("fecha_inicio", e.target.value)} />
          </Field>
          <Field label="Fecha de entrega">
            <InputEl type="date" value={form.fecha_entrega} min={form.fecha_inicio || undefined} onChange={e => set("fecha_entrega", e.target.value)} />
          </Field>
        </div>

        <Field label="Productos">
          <ProductoSelector productos={productos} items={items} onChange={setItems} />
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <Field label="Descuento (Bs.)">
            <InputEl type="number" min={0} step={0.5} value={form.descuento} onChange={e => set("descuento", e.target.value)} />
          </Field>
          <Field label="Adicional (Bs.)">
            <InputEl type="number" min={0} step={0.5} value={form.adicional} onChange={e => set("adicional", e.target.value)} />
          </Field>
          <Field label="Estado">
            <SelectEl value={form.estado} onChange={e => set("estado", e.target.value)}>
              {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
            </SelectEl>
          </Field>
        </div>

        <TotalesResumen items={items} descuento={desc} adicional={adic} />
      </ModalBody>
      <ModalFooter>
        <button style={S.btnSecondary} onClick={onClose} disabled={saving}>Cancelar</button>
        <button style={{ ...S.btnPrimary, opacity: saving || !valid ? 0.5 : 1 }} onClick={handleSave} disabled={saving || !valid}>
          {saving ? <><IconLoader /> Guardando…</> : <><IconCheck /> {isEdit ? "Guardar" : "Crear cotización"}</>}
        </button>
      </ModalFooter>
    </Modal>
  );
}

/* ════ DETALLE MODAL ═════════════════════════════════════════ */
function CotizacionDetalle({ cot, onClose, onUpdate, onConvertir, onEdit, toast }: {
  cot: CotizacionWithRelaciones; onClose: () => void;
  onUpdate: (c: CotizacionWithRelaciones) => void;
  onConvertir: (c: CotizacionWithRelaciones) => void;
  onEdit: () => void; toast: ToastFn;
}) {
  const [changing, setChanging] = useState(false);
  const [converting, setConverting] = useState(false);
  const [confirmConvert, setConfirmConvert] = useState(false);
  const [descargandoPDF, setDescargandoPDF] = useState(false);

  const handleEstado = async (estado: CotizacionEstado) => {
    if (changing) return;
    setChanging(true);
    try {
      const updated = await apiService.updateCotizacion(cot.id, { estado });
      onUpdate({ ...cot, estado: updated.estado });
      toast(`Estado → ${estado}`);
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setChanging(false); }
  };

  const handleDescargarPDF = async () => {
    setDescargandoPDF(true);
    try { await descargarCotizacionPDF(cot); toast("PDF descargado ✓"); }
    catch (error) { toast((error as Error).message || "Error al generar PDF", "err"); }
    finally { setDescargandoPDF(false); }
  };

  const handleConvertir = async () => {
    setConverting(true);
    try {
      const res = await apiService.convertirCotizacionATrabajo(cot.id);
      onConvertir({ ...cot, estado: "convertida" });
      toast(`Trabajo #${res.trabajo_id} creado`);
      onClose();
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setConverting(false); setConfirmConvert(false); }
  };

  return (
    <>
      <Modal onClose={onClose} maxWidth={520}>
        <ModalHeader
          title={`Cotización #${cot.id}`}
          subtitle={cot.cliente}
          onClose={onClose}
          actions={
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <EstadoChip estado={cot.estado} />
              <button onClick={handleDescargarPDF} disabled={descargandoPDF} style={S.iconBtn} title="Descargar PDF">
                {descargandoPDF ? <IconLoader /> : <IconFilePdf />}
              </button>
              <button onClick={onEdit} style={S.iconBtn} title="Editar">
                <IconEdit />
              </button>
            </div>
          }
        />

        <ModalBody>
          {/* Fechas */}
          {(cot.fecha_inicio || cot.fecha_entrega) && (
            <div style={{
              display: "flex", gap: 20,
              background: "rgba(201,169,110,0.04)",
              border: "1px solid var(--damage-border)",
              borderRadius: 2, padding: "10px 14px",
            }}>
              {cot.fecha_inicio && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ color: "var(--damage-sand-dk)" }}><IconCalendar /></span>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.4)" }}>Inicio:</span>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 600, color: "var(--damage-cream)" }}>{fmtDate(cot.fecha_inicio)}</span>
                </div>
              )}
              {cot.fecha_entrega && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ color: "var(--damage-sand-dk)" }}><IconCalendar /></span>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.4)" }}>Entrega:</span>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 600, color: "var(--damage-cream)" }}>{fmtDate(cot.fecha_entrega)}</span>
                </div>
              )}
            </div>
          )}

          {cot.descripcion && (
            <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 13, color: "rgba(240,230,208,0.45)", lineHeight: 1.6 }}>{cot.descripcion}</p>
          )}

          {/* Products table */}
          {(cot.productos ?? []).length > 0 ? (
            <div style={{ border: "1px solid var(--damage-border)", borderRadius: 2, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: "rgba(0,0,0,0.3)" }}>
                    {["Producto", "Cant.", "Precio", "Subtotal"].map((h, i) => (
                      <th key={i} style={{
                        padding: "8px 12px",
                        fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700,
                        letterSpacing: "0.12em", textTransform: "uppercase",
                        color: "rgba(240,230,208,0.3)",
                        textAlign: i === 0 ? "left" : "right",
                        borderBottom: "1px solid var(--damage-border)",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(cot.productos ?? []).map((cp, i) => (
                    <tr key={cp.id} style={{ background: i % 2 === 0 ? "rgba(201,169,110,0.02)" : "none" }}>
                      <td style={{ padding: "9px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.7)" }}>
                        {cp.producto?.descripcion ?? `#${cp.producto_id}`}
                      </td>
                      <td style={{ padding: "9px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.4)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{cp.cantidad}</td>
                      <td style={{ padding: "9px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.4)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmt(cp.precio_unitario)}</td>
                      <td style={{ padding: "9px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 700, color: "var(--damage-cream)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmt(cp.total_linea)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{
              textAlign: "center", padding: "24px",
              border: "1px dashed var(--damage-border-md)",
              borderRadius: 2,
              fontFamily: "'Barlow', sans-serif", fontSize: 12,
              color: "rgba(240,230,208,0.25)",
            }}>Sin productos</div>
          )}

          <TotalesResumen
            items={(cot.productos ?? []).map(cp => ({ cantidad: cp.cantidad, precio_unitario: cp.precio_unitario }))}
            descuento={cot.descuento ?? 0}
            adicional={cot.adicional ?? 0}
          />

          {/* Estado change */}
          {cot.estado !== "convertida" && (
            <div>
              <label style={{ ...S.label, display: "block", marginBottom: 8 }}>Cambiar estado</label>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {ESTADOS.filter(e => e !== "convertida").map(e => (
                  <button
                    key={e}
                    onClick={() => handleEstado(e)}
                    disabled={changing || cot.estado === e}
                    style={{
                      padding: "5px 12px",
                      background: cot.estado === e ? "var(--damage-sand)" : "none",
                      border: cot.estado === e ? "1px solid var(--damage-sand)" : "1px solid var(--damage-border-md)",
                      borderRadius: 2, cursor: cot.estado === e ? "default" : "pointer",
                      fontFamily: "'Barlow', sans-serif",
                      fontSize: 9, fontWeight: 700,
                      letterSpacing: "0.1em", textTransform: "uppercase",
                      color: cot.estado === e ? "var(--damage-black)" : "rgba(240,230,208,0.4)",
                      opacity: changing ? 0.5 : 1,
                      transition: "background 0.15s, color 0.15s",
                    }}
                  >{e}</button>
                ))}
              </div>
            </div>
          )}

          {/* Convertir */}
          {cot.estado === "aprobada" && (
            <button
              style={{ ...S.btnPrimary, width: "100%", opacity: converting ? 0.5 : 1 }}
              onClick={() => setConfirmConvert(true)}
              disabled={converting}
            >
              {converting ? <><IconLoader /> Convirtiendo…</> : <><IconZap /> Convertir en trabajo</>}
            </button>
          )}
        </ModalBody>

        <ModalFooter>
          <button style={S.btnSecondary} onClick={onClose}>Cerrar</button>
        </ModalFooter>
      </Modal>

      {confirmConvert && (
        <ConfirmDialog
          mensaje="¿Convertir esta cotización en un trabajo? Esta acción no se puede deshacer."
          onConfirm={handleConvertir}
          onCancel={() => setConfirmConvert(false)}
          loading={converting}
        />
      )}
    </>
  );
}

/* ════ MAIN TAB ══════════════════════════════════════════════ */
export default function CotizacionesTab({ productos, onStatsChange }: {
  productos: ProductoWithImagenes[]; onStatsChange?: (n: number) => void;
}) {
  const { toasts, push: toast } = useToast();
  const [cots, setCots] = useState<CotizacionWithRelaciones[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [filterEstado, setFilterEstado] = useState<CotizacionEstado | "">("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState<"new" | CotizacionWithRelaciones | null>(null);
  const [detail, setDetail] = useState<CotizacionWithRelaciones | null>(null);
  const [confirmDel, setConfirmDel] = useState<{ id: number } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiService.getCotizaciones();
      setCots(data);
      onStatsChange?.(data.filter(c => c.estado === "pendiente").length);
    } catch { toast("Error al cargar cotizaciones", "err"); }
    finally { setLoading(false); }
  }, [onStatsChange]);

  useEffect(() => { load(); }, [load]);

  const upsert = useCallback((c: CotizacionWithRelaciones) => {
    setCots(prev => {
      const exists = prev.some(x => x.id === c.id);
      const next = exists ? prev.map(x => x.id === c.id ? c : x) : [c, ...prev];
      onStatsChange?.(next.filter(x => x.estado === "pendiente").length);
      return next;
    });
    setDetail(prev => prev?.id === c.id ? c : prev);
  }, [onStatsChange]);

  const handleDelete = async () => {
    if (!confirmDel) return;
    setDeleting(true);
    try {
      await apiService.deleteCotizacion(confirmDel.id);
      setCots(prev => {
        const next = prev.filter(c => c.id !== confirmDel.id);
        onStatsChange?.(next.filter(c => c.estado === "pendiente").length);
        return next;
      });
      setDetail(prev => prev?.id === confirmDel.id ? null : prev);
      toast("Cotización eliminada");
      setConfirmDel(null);
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setDeleting(false); }
  };

  const filtered = cots.filter(c => {
    const q = query.toLowerCase();
    return (
      (!q || c.cliente.toLowerCase().includes(q) || String(c.id).includes(q) || (c.descripcion ?? "").toLowerCase().includes(q)) &&
      (!filterEstado || c.estado === filterEstado)
    );
  });
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <style>{`@keyframes dmg-spin { to { transform: rotate(360deg); } }`}</style>
      <ToastContainer toasts={toasts} />

      {showForm !== null && (
        <CotizacionFormModal
          cotizacion={showForm === "new" ? undefined : showForm}
          productos={productos} toast={toast}
          onClose={() => setShowForm(null)}
          onSaved={c => { upsert(c); setShowForm(null); setPage(1); }}
        />
      )}

      {detail && (
        <CotizacionDetalle
          cot={detail} toast={toast}
          onClose={() => setDetail(null)}
          onUpdate={upsert} onConvertir={upsert}
          onEdit={() => { setShowForm(detail); setDetail(null); }}
        />
      )}

      {confirmDel && (
        <ConfirmDialog
          mensaje="¿Eliminar esta cotización y sus productos? Esta acción no se puede deshacer."
          onConfirm={handleDelete} onCancel={() => setConfirmDel(null)} loading={deleting}
        />
      )}

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.08em", color: "var(--damage-cream)", margin: 0, lineHeight: 1 }}>
            Cotizaciones
          </h2>
          <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.3)", marginTop: 6, letterSpacing: "0.04em" }}>
            {filtered.length} cotización{filtered.length !== 1 ? "es" : ""}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <SelectEl
            value={filterEstado}
            onChange={e => { setFilterEstado(e.target.value as CotizacionEstado | ""); setPage(1); }}
            style={{ padding: "8px 12px", fontSize: 11, width: "auto" }}
          >
            <option value="">Todos los estados</option>
            {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
          </SelectEl>
          <button style={S.btnPrimary} onClick={() => setShowForm("new")}>
            <IconPlus /> Nueva
          </button>
        </div>
      </div>

      {/* ── Search ── */}
      <SearchBar
        value={query}
        onChange={v => { setQuery(v); setPage(1); }}
        placeholder="Buscar por cliente, descripción o #ID…"
      />

      {/* ── List ── */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{
              height: 72, borderRadius: 2,
              border: "1px solid var(--damage-border)",
              background: "linear-gradient(90deg, rgba(201,169,110,0.03) 25%, rgba(201,169,110,0.07) 50%, rgba(201,169,110,0.03) 75%)",
              backgroundSize: "800px 100%",
              animation: "dmg-shimmer 1.4s ease-in-out infinite",
            }} />
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 16 }}>
          {paginated.map(c => {
            const nProd = c.productos?.length ?? 0;
            return (
              <div
                key={c.id}
                onClick={() => setDetail(c)}
                style={{
                  display: "flex",
                  cursor: "pointer",
                  background: "var(--damage-carbon)",
                  border: "1px solid var(--damage-border)",
                  borderRadius: 2,
                  overflow: "hidden",
                  transition: "border-color 0.15s, background 0.15s",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "var(--damage-border-md)";
                  (e.currentTarget as HTMLDivElement).style.background = "var(--damage-charcoal, #1e1e18)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "var(--damage-border)";
                  (e.currentTarget as HTMLDivElement).style.background = "var(--damage-carbon)";
                }}
              >
                {/* Estado strip */}
                <div style={{ width: 3, flexShrink: 0, background: ESTADO_STRIP[c.estado] ?? "var(--damage-sand)" }} />

                <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", minWidth: 0 }}>
                  {/* ID */}
                  <div style={{
                    flexShrink: 0, width: 36, height: 36,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: "rgba(201,169,110,0.06)",
                    border: "1px solid var(--damage-border-md)",
                    borderRadius: 2,
                  }}>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 11, letterSpacing: "0.06em", color: "rgba(240,230,208,0.3)" }}>#{c.id}</span>
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: "0.06em", color: "var(--damage-cream)" }}>{c.cliente}</span>
                      {c.descripcion && (
                        <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.3)" }}>· {c.descripcion.slice(0, 30)}</span>
                      )}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3, flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.25)" }}>
                        {nProd} producto{nProd !== 1 ? "s" : ""}
                      </span>
                      <span style={{ color: "rgba(240,230,208,0.15)" }}>·</span>
                      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.25)" }}>
                        {new Date(c.created_at).toLocaleDateString("es-BO")}
                      </span>
                      {c.fecha_entrega && (
                        <>
                          <span style={{ color: "rgba(240,230,208,0.15)" }}>·</span>
                          <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.25)", display: "flex", alignItems: "center", gap: 4 }}>
                            <IconCalendar /> {fmtDate(c.fecha_entrega)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Amount + chip */}
                  <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.06em", color: "var(--damage-sand)", fontVariantNumeric: "tabular-nums" }}>
                      {fmt(c.total ?? 0)}
                    </span>
                    <EstadoChip estado={c.estado} />
                  </div>
                </div>

                {/* Actions */}
                <div
                  style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 10px", flexShrink: 0 }}
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    title="Editar"
                    onClick={() => setShowForm(c)}
                    style={{ ...S.iconBtn }}
                  ><IconEdit /></button>
                  <button
                    title="Eliminar"
                    onClick={() => setConfirmDel({ id: c.id })}
                    style={{
                      ...S.iconBtn,
                      background: "rgba(192,80,74,0.08)",
                      borderColor: "rgba(192,80,74,0.2)",
                      color: "#c0504a",
                    }}
                  ><IconTrash /></button>
                </div>
              </div>
            );
          })}

          {!loading && filtered.length === 0 && (
            <EmptyState
              title="No hay cotizaciones aún"
              action="Nueva cotización"
              onAction={() => setShowForm("new")}
            />
          )}
        </div>
      )}

      <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  );
}