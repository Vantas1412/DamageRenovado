// cotizacionesUtils.ts
import type { CotizacionEstado, TipoPrecio } from "../../../types/types";

export const PAGE_SIZE = 10;
export const ESTADOS: CotizacionEstado[] = ["pendiente", "aprobada", "rechazada", "convertida"];

export type ToastFn = (msg: string, type?: "ok" | "err" | "info") => void;

export interface LineItem {
  producto_id: number;
  descripcion: string;
  cantidad: number;
  tipo_precio: TipoPrecio;
  precio_unitario: number;
}

export function fmt(n: number) {
  return `Bs. ${(n ?? 0).toFixed(2)}`;
}

export function fmtDate(val: string | null | undefined): string {
  if (!val) return "—";
  const d = new Date(val.includes("T") ? val : val + "T00:00:00");
  return isNaN(d.getTime()) ? val : d.toLocaleDateString("es-BO");
}

export function getDefaultDates() {
  const today = new Date();
  const inicio = today.toISOString().split("T")[0];
  const entrega = new Date(today);
  entrega.setDate(entrega.getDate() + 14);
  return { fecha_inicio: inicio, fecha_entrega: entrega.toISOString().split("T")[0] };
}

export const ESTADO_STYLES: Record<CotizacionEstado, React.CSSProperties> = {
  pendiente:  { color: "var(--damage-sand)",  background: "rgba(201,169,110,0.10)", border: "1px solid rgba(201,169,110,0.25)" },
  aprobada:   { color: "#4aa870",             background: "rgba(74,168,112,0.10)",  border: "1px solid rgba(74,168,112,0.25)"  },
  rechazada:  { color: "#c0504a",             background: "rgba(192,80,74,0.10)",   border: "1px solid rgba(192,80,74,0.25)"   },
  convertida: { color: "#60a5fa",             background: "rgba(96,165,250,0.10)",  border: "1px solid rgba(96,165,250,0.25)"  },
};

export const ESTADO_STRIP: Record<CotizacionEstado, string> = {
  pendiente:  "var(--damage-sand)",
  aprobada:   "#4aa870",
  rechazada:  "#c0504a",
  convertida: "#60a5fa",
};

export const S = {
  input: {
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
  } as React.CSSProperties,
  label: {
    display: "block",
    fontFamily: "'Barlow', sans-serif",
    fontSize: 10, fontWeight: 700,
    letterSpacing: "0.14em", textTransform: "uppercase" as const,
    color: "var(--damage-sand-dk)",
  } as React.CSSProperties,
  btnPrimary: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    padding: "11px 22px",
    background: "var(--damage-sand)",
    color: "var(--damage-black)",
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 15, letterSpacing: "0.1em",
    border: "none", borderRadius: 5, cursor: "pointer",
    transition: "background 0.2s",
    whiteSpace: "nowrap" as const,
  } as React.CSSProperties,
  btnSecondary: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    padding: "11px 22px",
    background: "none",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 5, cursor: "pointer",
    fontFamily: "'Barlow', sans-serif",
    fontSize: 12, fontWeight: 700,
    letterSpacing: "0.08em", textTransform: "uppercase" as const,
    color: "var(--text-muted)",
    transition: "color 0.15s, border-color 0.15s",
  } as React.CSSProperties,
  iconBtn: {
    width: 34, height: 34,
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    background: "var(--input-bg)",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 5, cursor: "pointer",
    color: "var(--damage-sand-dk)",
    transition: "background 0.15s, color 0.15s",
  } as React.CSSProperties,
};