// src/pages/admin/trabajos/TrabajosTab.tsx
import { useState, useEffect, useCallback, useRef } from "react";
import type {
  TrabajoWithRelaciones, ProductoWithImagenes,
  CreateTrabajoDTO, UpdateTrabajoDTO, CreatePagoDTO,
} from "../../../types/types";
import { apiService } from "../../../services/apiService";
import {
  useToast, ToastContainer, ConfirmDialog, EmptyState, Pagination, SearchBar,
} from "../../../components/ui";
import { descargarReciboPDF } from "./Reciboutils";

const PAGE_SIZE = 10;
type ToastFn = (msg: string, type?: "ok" | "err" | "info") => void;

function fmt(n: number) { return `Bs. ${(n ?? 0).toFixed(2)}`; }
function pct(pagado: number, total: number) {
  if (!total) return 0;
  return Math.min(100, Math.round((pagado / total) * 100));
}
function fmtDate(val: string | null | undefined): string {
  if (!val) return "—";
  const d = new Date(val.includes("T") ? val : val + "T00:00:00");
  return isNaN(d.getTime()) ? val : d.toLocaleDateString("es-BO");
}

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
const IconReceipt = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16l3-2 2 2 2-2 2 2 2-2 3 2V4a2 2 0 00-2-2z"/>
    <line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="16" y2="13"/>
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
const IconPlus = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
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
const IconCreditCard = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
    <line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
);
const IconUser = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);
const IconCalendar = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const IconSearch = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IconDot = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
    <circle cx="4" cy="4" r="4"/>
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

/* ─── Input / Select helpers ─────────────────────────────── */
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

/* ─── Modal shell ────────────────────────────────────────── */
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
        display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        background: "rgba(0,0,0,0.80)", backdropFilter: "blur(6px)",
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
        <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.1em", color: "var(--damage-cream)", margin: 0, lineHeight: 1 }}>
          {title}
        </h3>
        {subtitle && (
          <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.4)", marginTop: 4, letterSpacing: "0.03em" }}>
            {subtitle}
          </p>
        )}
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={S.label}>{label}</label>
      {children}
    </div>
  );
}

/* ─── Progress bar ───────────────────────────────────────── */
function ProgressBar({ pct: p }: { pct: number }) {
  return (
    <div style={{ height: 4, background: "var(--damage-border)", borderRadius: 2, overflow: "hidden" }}>
      <div style={{
        height: "100%", borderRadius: 2,
        width: `${p}%`,
        background: p >= 100
          ? "#4aa870"
          : p >= 50
            ? "linear-gradient(to right, var(--damage-sand), #dfc87a)"
            : "linear-gradient(to right, #c07830, var(--damage-sand))",
        transition: "width 0.5s ease",
      }} />
    </div>
  );
}

/* ─── Summary row ────────────────────────────────────────── */
function SummaryRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)" }}>{label}</span>
      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 13, fontWeight: 600, color: valueColor ?? "rgba(240,230,208,0.5)", fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
}

/* ─── Product selector ───────────────────────────────────── */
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
            zIndex: 80, overflow: "hidden", overflowY: "auto", maxHeight: 200,
            background: "var(--damage-carbon)",
            border: "1px solid var(--damage-border)",
            borderRadius: 2, boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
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
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(201,169,110,0.06)")}
                onMouseLeave={e => (e.currentTarget.style.background = "none")}
              >
                <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--damage-sand)", background: "rgba(201,169,110,0.10)", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 2, padding: "2px 6px", whiteSpace: "nowrap" }}>
                  {p.categoria}
                </span>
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

      {items.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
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
              borderRadius: 2, padding: 8,
            }}>
              <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.7)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.descripcion}
              </span>
              <input
                type="number" min={1} value={item.cantidad}
                style={{ ...S.input, padding: "5px 6px", textAlign: "center", fontSize: 12 }}
                onChange={e => update(item.producto_id, "cantidad", e.target.value)}
              />
              <input
                type="number" min={0} step={0.5} value={item.precio_unitario}
                style={{ ...S.input, padding: "5px 8px", textAlign: "right", fontSize: 12 }}
                onChange={e => update(item.producto_id, "precio_unitario", e.target.value)}
              />
              <button
                onClick={() => remove(item.producto_id)}
                style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(192,80,74,0.08)", border: "1px solid rgba(192,80,74,0.2)", borderRadius: 2, cursor: "pointer", color: "#c0504a" }}
              >
                <IconX />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Totals summary ─────────────────────────────────────── */
function TotalesResumen({ items, descuento, adicional }: {
  items: Pick<LineItem, "cantidad" | "precio_unitario">[]; descuento: number; adicional: number;
}) {
  const subtotal = items.reduce((s, i) => s + i.cantidad * i.precio_unitario, 0);
  const total    = subtotal - descuento + adicional;
  return (
    <div style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--damage-border)", borderRadius: 2, overflow: "hidden" }}>
      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        <SummaryRow label="Subtotal" value={fmt(subtotal)} />
        {descuento > 0 && <SummaryRow label="Descuento" value={`– ${fmt(descuento)}`} valueColor="#c0504a" />}
        {adicional > 0 && <SummaryRow label="Adicional" value={`+ ${fmt(adicional)}`} valueColor="#4aa870" />}
      </div>
      <div style={{ borderTop: "1px solid var(--damage-border)", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)" }}>TOTAL</span>
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.08em", color: "var(--damage-sand)" }}>{fmt(total)}</span>
      </div>
    </div>
  );
}

/* ─── Estado chip ────────────────────────────────────────── */
function EstadoChip({ isPaid }: { isPaid: boolean }) {
  const style: React.CSSProperties = isPaid
    ? { color: "#4aa870", background: "rgba(74,168,112,0.10)", border: "1px solid rgba(74,168,112,0.25)" }
    : { color: "var(--damage-sand)", background: "rgba(201,169,110,0.10)", border: "1px solid rgba(201,169,110,0.25)" };
  return (
    <span style={{
      ...style,
      display: "inline-flex", alignItems: "center", gap: 4,
      fontFamily: "'Barlow', sans-serif",
      fontSize: 9, fontWeight: 700,
      letterSpacing: "0.14em", textTransform: "uppercase",
      padding: "3px 8px", borderRadius: 2, whiteSpace: "nowrap",
    }}>
      {isPaid && <IconCheck />}
      {isPaid ? "Cancelado" : "Pendiente"}
    </span>
  );
}

/* ════ TRABAJO FORM MODAL ════════════════════════════════════ */
function TrabajoFormModal({ trabajo, productos, onClose, onSaved, toast }: {
  trabajo?: TrabajoWithRelaciones; productos: ProductoWithImagenes[];
  onClose: () => void; onSaved: (t: TrabajoWithRelaciones) => void; toast: ToastFn;
}) {
  const isEdit = !!trabajo;
  const [form, setForm] = useState({
    nombre_cliente: isEdit ? (trabajo!.nombre_cliente ?? "") : "",
    descripcion:    isEdit ? (trabajo!.descripcion    ?? "") : "",
    fecha_inicio:   isEdit ? (trabajo!.fecha_inicio   ?? "") : "",
    fecha_entrega:  isEdit ? (trabajo!.fecha_entrega  ?? "") : "",
    descuento:      isEdit ? String(trabajo!.descuento ?? 0) : "0",
    adicional:      isEdit ? String(trabajo!.adicional ?? 0) : "0",
  });
  const [items, setItems] = useState<LineItem[]>(
    isEdit ? (trabajo!.productos ?? []).map(tp => ({
      producto_id:     tp.producto_id,
      descripcion:     tp.producto?.descripcion ?? `#${tp.producto_id}`,
      cantidad:        tp.cantidad,
      precio_unitario: tp.precio_unitario,
    })) : []
  );
  const [saving, setSaving] = useState(false);
  const desc = parseFloat(form.descuento) || 0;
  const adic = parseFloat(form.adicional)  || 0;
  const set  = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const fecha_inicio  = form.fecha_inicio  || undefined;
      const fecha_entrega = form.fecha_entrega || undefined;
      if (isEdit) {
        const dto: UpdateTrabajoDTO = {
          nombre_cliente: form.nombre_cliente.trim() || null,
          descripcion:    form.descripcion.trim()    || null,
          fecha_inicio, fecha_entrega, descuento: desc, adicional: adic,
        };
        await apiService.updateTrabajo(trabajo!.id, dto);
        await Promise.all((trabajo!.productos ?? []).map(tp => apiService.removeProductoDeTrabajo(tp.id).catch(() => null)));
        await Promise.all(items.map(item => apiService.addProductoATrabajo({ trabajo_id: trabajo!.id, producto_id: item.producto_id, cantidad: item.cantidad, precio_unitario: item.precio_unitario })));
        const fresh = await apiService.getTrabajo(trabajo!.id);
        onSaved(fresh);
        toast("Trabajo actualizado ✓");
      } else {
        const dto: CreateTrabajoDTO = {
          nombre_cliente: form.nombre_cliente.trim() || undefined,
          descripcion:    form.descripcion.trim()    || undefined,
          fecha_inicio, fecha_entrega, descuento: desc, adicional: adic,
          productos: items.map(i => ({ producto_id: i.producto_id, cantidad: i.cantidad, precio_unitario: i.precio_unitario })),
        };
        const created = await apiService.createTrabajo(dto);
        onSaved(created);
        toast("Trabajo creado ✓");
      }
      onClose();
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setSaving(false); }
  };

  return (
    <Modal onClose={onClose} maxWidth={560}>
      <ModalHeader title={isEdit ? "Editar trabajo" : "Nuevo trabajo"} onClose={onClose} />
      <ModalBody>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Nombre cliente">
              <InputEl placeholder="Ej: Juan Pérez / Empresa X" value={form.nombre_cliente} onChange={e => set("nombre_cliente", e.target.value)} />
            </Field>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Descripción del trabajo">
              <InputEl placeholder="Ej: Camisetas personalizadas…" value={form.descripcion} onChange={e => set("descripcion", e.target.value)} />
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

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Descuento (Bs.)">
            <InputEl type="number" min={0} step={0.5} value={form.descuento} onChange={e => set("descuento", e.target.value)} />
          </Field>
          <Field label="Adicional (Bs.)">
            <InputEl type="number" min={0} step={0.5} value={form.adicional} onChange={e => set("adicional", e.target.value)} />
          </Field>
        </div>

        <TotalesResumen items={items} descuento={desc} adicional={adic} />
      </ModalBody>
      <ModalFooter>
        <button style={S.btnSecondary} onClick={onClose} disabled={saving}>Cancelar</button>
        <button style={{ ...S.btnPrimary, opacity: saving ? 0.5 : 1 }} onClick={handleSave} disabled={saving}>
          {saving ? <><IconLoader /> Guardando…</> : <><IconCheck /> {isEdit ? "Guardar" : "Crear trabajo"}</>}
        </button>
      </ModalFooter>
    </Modal>
  );
}

/* ════ PAGO MODAL ════════════════════════════════════════════ */
function PagoModal({ trabajo, onClose, onPaid, toast }: {
  trabajo: TrabajoWithRelaciones; onClose: () => void;
  onPaid: (t: TrabajoWithRelaciones) => void; toast: ToastFn;
}) {
  // Use backend saldo field (from Trabajo type) with fallback
  const saldo = Number(trabajo.saldo ?? Math.max(0, (trabajo.total_final ?? 0) - (trabajo.pagado ?? 0)));
  const [form, setForm] = useState({ monto: saldo > 0 ? saldo.toFixed(2) : "", metodo: "", notas: "" });
  const [saving, setSaving] = useState(false);
  const progPct = pct(trabajo.pagado ?? 0, trabajo.total_final ?? 0);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handlePay = async () => {
    const monto = parseFloat(form.monto);
    if (!monto || monto <= 0) { toast("Monto inválido", "err"); return; }
    setSaving(true);
    try {
      const dto: CreatePagoDTO = {
        trabajo_id: trabajo.id, monto,
        metodo: form.metodo.trim() || null,
        notas:  form.notas.trim()  || null,
      };
      const res = await apiService.createPago(dto);
      const updated = await apiService.getTrabajo(trabajo.id);
      onPaid(updated);
      toast(`Pago de ${fmt(monto)} registrado`);
      if (res.pagado_completo) toast("¡Trabajo cancelado al 100%!", "info");
      onClose();
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setSaving(false); }
  };

  return (
    <Modal onClose={onClose} maxWidth={420}>
      <ModalHeader
        title="Registrar pago"
        subtitle={`${trabajo.descripcion ?? `Trabajo #${trabajo.id}`}${trabajo.nombre_cliente ? ` · ${trabajo.nombre_cliente}` : ""}`}
        onClose={onClose}
      />
      <ModalBody>
        <div style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--damage-border)", borderRadius: 2, overflow: "hidden" }}>
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            <SummaryRow label="Total" value={fmt(trabajo.total_final ?? 0)} />
            <SummaryRow label="Pagado" value={fmt(trabajo.pagado ?? 0)} valueColor="#4aa870" />
            <ProgressBar pct={progPct} />
          </div>
          <div style={{ borderTop: "1px solid var(--damage-border)", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)" }}>Saldo pendiente</span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: "0.08em", color: saldo > 0 ? "var(--damage-sand)" : "#4aa870" }}>{fmt(saldo)}</span>
          </div>
        </div>

        {saldo <= 0 ? (
          <div style={{ textAlign: "center", padding: "16px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <span style={{ color: "#4aa870" }}><IconCheck /></span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.1em", color: "#4aa870" }}>Ya está cancelado al 100%</span>
          </div>
        ) : (
          <>
            <Field label="Monto a pagar (Bs.) *">
              <InputEl type="number" min={0.01} step={0.5} max={saldo} value={form.monto} onChange={e => set("monto", e.target.value)} />
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                {[saldo, saldo / 2, saldo / 4].map((v, i) => (
                  <button key={i} onClick={() => set("monto", v.toFixed(2))} style={{
                    padding: "4px 10px",
                    background: "rgba(201,169,110,0.08)", border: "1px solid rgba(201,169,110,0.2)",
                    borderRadius: 2, cursor: "pointer",
                    fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700,
                    letterSpacing: "0.06em", textTransform: "uppercase",
                    color: "var(--damage-sand)", transition: "background 0.15s",
                  }}>
                    {i === 0 ? "Total" : i === 1 ? "50%" : "25%"} · {fmt(v)}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Método de pago">
              <SelectEl value={form.metodo} onChange={e => set("metodo", e.target.value)}>
                <option value="">— Seleccionar —</option>
                {["Efectivo", "Transferencia", "QR", "Depósito", "Otro"].map(m => <option key={m}>{m}</option>)}
              </SelectEl>
            </Field>
            <Field label="Notas">
              <InputEl placeholder="Observación opcional…" value={form.notas} onChange={e => set("notas", e.target.value)} />
            </Field>
          </>
        )}
      </ModalBody>
      <ModalFooter>
        <button style={S.btnSecondary} onClick={onClose}>Cancelar</button>
        {saldo > 0 && (
          <button style={{ ...S.btnPrimary, opacity: saving || !form.monto ? 0.5 : 1 }} onClick={handlePay} disabled={saving || !form.monto}>
            {saving ? <><IconLoader /> Registrando…</> : <><IconCreditCard /> Confirmar pago</>}
          </button>
        )}
      </ModalFooter>
    </Modal>
  );
}

/* ════ TRABAJO DETALLE ═══════════════════════════════════════ */
function TrabajoDetalle({ trabajo, onClose, onEdit, onPago, toast }: {
  trabajo: TrabajoWithRelaciones; onClose: () => void;
  onEdit: () => void; onPago: () => void; toast: ToastFn;
}) {
  const [descargando, setDescargando] = useState(false);

  // Use backend-computed fields from Trabajo type
  const total   = Number(trabajo.total_final ?? 0);
  const pagado  = Number(trabajo.pagado      ?? 0);
  const saldo   = Number(trabajo.saldo       ?? Math.max(0, total - pagado));
  const progPct = pct(pagado, total);
  const isPaid  = trabajo.pagado_completo; // boolean field from Trabajo type

  const handleRecibo = async () => {
    setDescargando(true);
    try {
      await descargarReciboPDF(trabajo);
      toast("Recibo descargado ✓");
    } catch (err) {
      toast((err as Error).message || "Error al generar recibo", "err");
    } finally {
      setDescargando(false);
    }
  };

  const subtitleParts = [
    trabajo.nombre_cliente,
    new Date(trabajo.created_at).toLocaleDateString("es-BO"),
    trabajo.fecha_inicio  && `Inicio: ${fmtDate(trabajo.fecha_inicio)}`,
    trabajo.fecha_entrega && `Entrega: ${fmtDate(trabajo.fecha_entrega)}`,
  ].filter(Boolean).join("  ·  ");

  return (
    <Modal onClose={onClose} maxWidth={520}>
      <ModalHeader
        title={trabajo.descripcion || `Trabajo #${trabajo.id}`}
        subtitle={subtitleParts}
        onClose={onClose}
        actions={
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <EstadoChip isPaid={isPaid} />
            {/* Recibo button */}
            <button
              title="Descargar recibo"
              onClick={handleRecibo}
              disabled={descargando}
              style={{ ...S.iconBtn, background: "rgba(96,165,250,0.08)", borderColor: "rgba(96,165,250,0.2)", color: "#60a5fa", opacity: descargando ? 0.5 : 1 }}
            >
              {descargando ? <IconLoader /> : <IconReceipt />}
            </button>
            <button onClick={onEdit} style={S.iconBtn} title="Editar">
              <IconEdit />
            </button>
          </div>
        }
      />

      <ModalBody>
        {/* Payment progress */}
        <div style={{
          background: "rgba(201,169,110,0.04)",
          border: "1px solid rgba(201,169,110,0.15)",
          borderRadius: 2, padding: "14px 16px",
          display: "flex", flexDirection: "column", gap: 10,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)" }}>Cobrado</span>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 13, fontWeight: 600, color: "rgba(240,230,208,0.7)", fontVariantNumeric: "tabular-nums" }}>
              {fmt(pagado)} <span style={{ color: "rgba(240,230,208,0.25)" }}>/ {fmt(total)}</span>
            </span>
          </div>
          <ProgressBar pct={progPct} />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.25)" }}>{progPct}% pagado</span>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, fontWeight: 700, color: saldo > 0 ? "var(--damage-sand)" : "#4aa870" }}>
              {saldo > 0 ? `Saldo: ${fmt(saldo)}` : "Cancelado"}
            </span>
          </div>
        </div>

        {/* Products table */}
        {(trabajo.productos ?? []).length > 0 && (
          <div style={{ border: "1px solid var(--damage-border)", borderRadius: 2, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "rgba(0,0,0,0.3)" }}>
                  {["Producto", "Cant.", "Precio", "Total"].map((h, i) => (
                    <th key={i} style={{ padding: "8px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)", textAlign: i === 0 ? "left" : "right", borderBottom: "1px solid var(--damage-border)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(trabajo.productos ?? []).map((tp, i) => (
                  <tr key={tp.id} style={{ background: i % 2 === 0 ? "rgba(201,169,110,0.02)" : "none" }}>
                    <td style={{ padding: "9px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.7)" }}>
                      {tp.producto?.descripcion ?? `#${tp.producto_id}`}
                    </td>
                    <td style={{ padding: "9px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.4)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{tp.cantidad}</td>
                    <td style={{ padding: "9px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "rgba(240,230,208,0.4)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmt(tp.precio_unitario)}</td>
                    <td style={{ padding: "9px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 700, color: "var(--damage-cream)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmt(tp.total_linea)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Totals */}
        <div style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--damage-border)", borderRadius: 2, overflow: "hidden" }}>
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
            <SummaryRow label="Subtotal" value={fmt(trabajo.subtotal ?? 0)} />
            {(trabajo.descuento ?? 0) > 0 && <SummaryRow label="Descuento" value={`– ${fmt(trabajo.descuento)}`} valueColor="#c0504a" />}
            {(trabajo.adicional ?? 0) > 0 && <SummaryRow label="Adicional" value={`+ ${fmt(trabajo.adicional)}`} valueColor="#4aa870" />}
          </div>
          <div style={{ borderTop: "1px solid var(--damage-border)", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)" }}>TOTAL FINAL</span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.08em", color: "var(--damage-sand)" }}>{fmt(total)}</span>
          </div>
        </div>

        {/* Payment history */}
        {(trabajo.pagos ?? []).length > 0 && (
          <div>
            <label style={{ ...S.label, display: "block", marginBottom: 10 }}>Historial de pagos</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {(trabajo.pagos ?? []).map(p => (
                <div key={p.id} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  background: "rgba(74,168,112,0.05)",
                  border: "1px solid rgba(74,168,112,0.15)",
                  borderRadius: 2, padding: "10px 14px",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: "0.08em", color: "#4aa870", fontVariantNumeric: "tabular-nums" }}>
                      {fmt(p.monto)}
                    </span>
                    {p.metodo && (
                      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(240,230,208,0.3)", padding: "2px 8px", background: "rgba(201,169,110,0.06)", border: "1px solid var(--damage-border)", borderRadius: 2 }}>
                        {p.metodo}
                      </span>
                    )}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.3)" }}>
                      {new Date(p.fecha).toLocaleDateString("es-BO")}
                    </div>
                    {p.notas && (
                      <div style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, color: "rgba(240,230,208,0.2)", marginTop: 2 }}>
                        {p.notas}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Register payment CTA (only if not fully paid) */}
        {!isPaid && (
          <button style={{ ...S.btnPrimary, width: "100%" }} onClick={onPago}>
            <IconCreditCard /> Registrar pago · Saldo {fmt(saldo)}
          </button>
        )}
      </ModalBody>
      <ModalFooter>
        <button style={S.btnSecondary} onClick={onClose}>Cerrar</button>
      </ModalFooter>
    </Modal>
  );
}

/* ════ TRABAJOS TAB ══════════════════════════════════════════ */
export default function TrabajosTab({ productos, onStatsChange }: {
  productos: ProductoWithImagenes[]; onStatsChange?: (n: number) => void;
}) {
  const { toasts, push: toast } = useToast();
  const [trabajos,   setTrabajos]   = useState<TrabajoWithRelaciones[]>([]);
  const [loading,    setLoading]    = useState(false);
  const [query,      setQuery]      = useState("");
  const [filterPagado, setFilterPagado] = useState<"" | "pendiente" | "pagado">("");
  const [page,       setPage]       = useState(1);
  const [showForm,   setShowForm]   = useState<"new" | TrabajoWithRelaciones | null>(null);
  const [detail,     setDetail]     = useState<TrabajoWithRelaciones | null>(null);
  const [pagoFor,    setPagoFor]    = useState<TrabajoWithRelaciones | null>(null);
  const [confirmDel, setConfirmDel] = useState<{ id: number } | null>(null);
  const [deleting,   setDeleting]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiService.getTrabajos();
      setTrabajos(data);
      onStatsChange?.(data.filter(t => !t.pagado_completo).length);
    } catch { toast("Error al cargar trabajos", "err"); }
    finally { setLoading(false); }
  }, [onStatsChange]);

  useEffect(() => { load(); }, [load]);

  const upsert = useCallback((t: TrabajoWithRelaciones) => {
    setTrabajos(prev => {
      const exists = prev.some(x => x.id === t.id);
      const next   = exists ? prev.map(x => x.id === t.id ? t : x) : [t, ...prev];
      onStatsChange?.(next.filter(x => !x.pagado_completo).length);
      return next;
    });
    setDetail(prev  => prev?.id  === t.id ? t : prev);
    setPagoFor(prev => prev?.id  === t.id ? t : prev);
  }, [onStatsChange]);

  const handleDelete = async () => {
    if (!confirmDel) return;
    setDeleting(true);
    try {
      await apiService.deleteTrabajo(confirmDel.id);
      setTrabajos(prev => {
        const next = prev.filter(t => t.id !== confirmDel.id);
        onStatsChange?.(next.filter(t => !t.pagado_completo).length);
        return next;
      });
      setDetail(prev  => prev?.id  === confirmDel.id ? null : prev);
      setPagoFor(prev => prev?.id  === confirmDel.id ? null : prev);
      toast("Trabajo eliminado");
      setConfirmDel(null);
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setDeleting(false); }
  };

  const filtered = trabajos.filter(t => {
    const q = query.toLowerCase();
    return (
      (!q || (t.descripcion ?? "").toLowerCase().includes(q) || (t.nombre_cliente ?? "").toLowerCase().includes(q) || String(t.id).includes(q)) &&
      (!filterPagado || (filterPagado === "pagado" ? t.pagado_completo : !t.pagado_completo))
    );
  });
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Total saldo pendiente usando campo saldo del tipo Trabajo
  const totalPend = trabajos
    .filter(t => !t.pagado_completo)
    .reduce((s, t) => s + Number(t.saldo ?? Math.max(0, (t.total_final ?? 0) - (t.pagado ?? 0))), 0);

  const STRIP_COLOR = (isPaid: boolean, p: number) =>
    isPaid ? "#4aa870" : p >= 50 ? "var(--damage-sand)" : "#c07830";

  return (
    <div>
      <style>{`@keyframes dmg-spin { to { transform: rotate(360deg); } }`}</style>
      <ToastContainer toasts={toasts} />

      {showForm !== null && (
        <TrabajoFormModal
          trabajo={showForm === "new" ? undefined : showForm}
          productos={productos} toast={toast}
          onClose={() => setShowForm(null)}
          onSaved={t => { upsert(t); setShowForm(null); setPage(1); }}
        />
      )}
      {detail && (
        <TrabajoDetalle
          trabajo={detail} toast={toast}
          onClose={() => setDetail(null)}
          onEdit={() => { setShowForm(detail); setDetail(null); }}
          onPago={() => { setPagoFor(detail); setDetail(null); }}
        />
      )}
      {pagoFor && (
        <PagoModal
          trabajo={pagoFor} toast={toast}
          onClose={() => setPagoFor(null)}
          onPaid={t => { upsert(t); setPagoFor(null); }}
        />
      )}
      {confirmDel && (
        <ConfirmDialog
          mensaje="¿Eliminar este trabajo, sus productos y pagos? Esta acción no se puede deshacer."
          onConfirm={handleDelete} onCancel={() => setConfirmDel(null)} loading={deleting}
        />
      )}

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.08em", color: "var(--damage-cream)", margin: 0, lineHeight: 1 }}>
            Trabajos · Pedidos
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.3)" }}>
              {filtered.length} trabajo{filtered.length !== 1 ? "s" : ""}
            </span>
            {totalPend > 0 && (
              <>
                <span style={{ color: "rgba(240,230,208,0.15)" }}>·</span>
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  fontFamily: "'Barlow', sans-serif", fontSize: 11, fontWeight: 600,
                  color: "var(--damage-sand)",
                  background: "rgba(201,169,110,0.08)", border: "1px solid rgba(201,169,110,0.2)",
                  borderRadius: 2, padding: "2px 8px",
                }}>
                  <IconDot />
                  {fmt(totalPend)} pendiente de cobro
                </span>
              </>
            )}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <SelectEl
            value={filterPagado}
            onChange={e => { setFilterPagado(e.target.value as "" | "pendiente" | "pagado"); setPage(1); }}
            style={{ padding: "8px 12px", fontSize: 11, width: "auto" }}
          >
            <option value="">Todos</option>
            <option value="pendiente">Pendientes</option>
            <option value="pagado">Cancelados</option>
          </SelectEl>
          <button style={S.btnPrimary} onClick={() => setShowForm("new")}>
            <IconPlus /> Nuevo
          </button>
        </div>
      </div>

      {/* ── Search ── */}
      <SearchBar
        value={query}
        onChange={v => { setQuery(v); setPage(1); }}
        placeholder="Buscar por descripción, cliente o #ID…"
      />

      {/* ── List ── */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{
              height: 80, borderRadius: 2,
              border: "1px solid var(--damage-border)",
              background: "linear-gradient(90deg, rgba(201,169,110,0.03) 25%, rgba(201,169,110,0.07) 50%, rgba(201,169,110,0.03) 75%)",
              backgroundSize: "800px 100%",
              animation: "dmg-shimmer 1.4s ease-in-out infinite",
            }} />
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 16 }}>
          {paginated.map(t => {
            const total   = Number(t.total_final ?? 0);
            const pagado  = Number(t.pagado      ?? 0);
            const saldo   = Number(t.saldo       ?? Math.max(0, total - pagado));
            const progPct = pct(pagado, total);
            const nProd   = t.productos?.length ?? 0;
            const isPaid  = t.pagado_completo; // Trabajo.pagado_completo boolean

            return (
              <div
                key={t.id}
                onClick={() => setDetail(t)}
                style={{
                  display: "flex", cursor: "pointer",
                  background: "var(--damage-carbon)",
                  border: "1px solid var(--damage-border)",
                  borderRadius: 2, overflow: "hidden",
                  transition: "border-color 0.15s, background 0.15s",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--damage-border-md)";
                  (e.currentTarget as HTMLElement).style.background  = "var(--damage-charcoal, #1e1e18)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--damage-border)";
                  (e.currentTarget as HTMLElement).style.background  = "var(--damage-carbon)";
                }}
              >
                {/* Estado strip — color based on pagado_completo + progress */}
                <div style={{ width: 3, flexShrink: 0, background: STRIP_COLOR(isPaid, progPct) }} />

                <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 14, padding: "13px 16px", minWidth: 0 }}>
                  {/* ID badge */}
                  <div style={{
                    flexShrink: 0, width: 36, height: 36,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: "rgba(201,169,110,0.06)", border: "1px solid var(--damage-border-md)", borderRadius: 2,
                  }}>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 11, letterSpacing: "0.06em", color: "rgba(240,230,208,0.3)" }}>#{t.id}</span>
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: "0.06em", color: "var(--damage-cream)" }}>
                        {t.descripcion || "Sin descripción"}
                      </span>
                      {t.nombre_cliente && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.3)" }}>
                          <IconUser /> {t.nombre_cliente}
                        </span>
                      )}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3, flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.25)" }}>
                        {nProd} producto{nProd !== 1 ? "s" : ""}
                      </span>
                      <span style={{ color: "rgba(240,230,208,0.15)" }}>·</span>
                      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.25)" }}>
                        {new Date(t.created_at).toLocaleDateString("es-BO")}
                      </span>
                      {t.fecha_entrega && (
                        <>
                          <span style={{ color: "rgba(240,230,208,0.15)" }}>·</span>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "rgba(240,230,208,0.25)" }}>
                            <IconCalendar /> {fmtDate(t.fecha_entrega)}
                          </span>
                        </>
                      )}
                    </div>
                    {/* Progress bar — only when not fully paid */}
                    {!isPaid && total > 0 && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                        <div style={{ flex: 1 }}><ProgressBar pct={progPct} /></div>
                        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 11, letterSpacing: "0.06em", color: "rgba(240,230,208,0.25)", flexShrink: 0 }}>
                          {progPct}%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Amount + estado chip */}
                  <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.06em", color: "var(--damage-sand)", fontVariantNumeric: "tabular-nums" }}>
                      {fmt(total)}
                    </span>
                    <EstadoChip isPaid={isPaid} />
                    {!isPaid && saldo > 0 && (
                      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, color: "rgba(240,230,208,0.25)", fontVariantNumeric: "tabular-nums" }}>
                        Saldo {fmt(saldo)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Row actions */}
                <div
                  style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 10px", flexShrink: 0 }}
                  onClick={e => e.stopPropagation()}
                >
                  {/* Pay button — only when pending */}
                  {!isPaid && (
                    <button
                      title="Registrar pago"
                      onClick={() => setPagoFor(t)}
                      style={{ ...S.iconBtn, background: "rgba(74,168,112,0.08)", borderColor: "rgba(74,168,112,0.2)", color: "#4aa870" }}
                    ><IconCreditCard /></button>
                  )}
                  <button title="Editar"   onClick={() => setShowForm(t)}            style={S.iconBtn}><IconEdit /></button>
                  <button
                    title="Eliminar"
                    onClick={() => setConfirmDel({ id: t.id })}
                    style={{ ...S.iconBtn, background: "rgba(192,80,74,0.08)", borderColor: "rgba(192,80,74,0.2)", color: "#c0504a" }}
                  ><IconTrash /></button>
                </div>
              </div>
            );
          })}

          {!loading && filtered.length === 0 && (
            <EmptyState
              title="No hay trabajos aún"
              action="Nuevo trabajo"
              onAction={() => setShowForm("new")}
            />
          )}
        </div>
      )}

      <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  );
}