// src/pages/admin/trabajos/TrabajoFormPage.tsx
import { useState, useEffect } from "react";
import type { TrabajoWithRelaciones, ProductoWithImagenes, CreateTrabajoDTO, UpdateTrabajoDTO, CreatePagoDTO } from "../../../types/types";
import { apiService } from "../../../services/apiService";
import { descargarReciboPDF } from "./Reciboutils";
import { fmt, pct, fmtDate, type ToastFn, type LineItem, formatTipoPrecio } from "./Trabajosutils";
import {
  Field, InputEl, MetodoSelector, ProgressBar, SummaryRow, EstadoChip,
  ProductoSelector, TotalesResumen,
} from "./Trabajoui";
import {
  IconCheck, IconLoader, IconCreditCard, IconEdit,
  IconReceipt, IconTrash, IconX,
} from "./Trabajosicons";

/* ─── shared btn styles ──────────────────────────────────── */
const btnPrimary: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  padding: "11px 22px",
  background: "var(--damage-sand)", color: "var(--damage-black)",
  fontFamily: "'Bebas Neue', sans-serif", fontSize: 15, letterSpacing: "0.1em",
  border: "none", borderRadius: 5, cursor: "pointer", whiteSpace: "nowrap",
};
const btnSecondary: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  padding: "11px 22px",
  background: "none", border: "1px solid var(--damage-border-md)", borderRadius: 5, cursor: "pointer",
  fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 700,
  letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)",
};
const iconBtn: React.CSSProperties = {
  width: 34, height: 34,
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  background: "var(--input-bg)", border: "1px solid var(--damage-border-md)",
  borderRadius: 5, cursor: "pointer", color: "var(--damage-sand-dk)",
};
const label: React.CSSProperties = {
  display: "block", fontFamily: "'Barlow', sans-serif",
  fontSize: 10, fontWeight: 700, letterSpacing: "0.14em",
  textTransform: "uppercase", color: "var(--damage-sand-dk)",
};

const hoy = new Date().toISOString().slice(0, 10);
const en14dias = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

/** Extrae los primeros 10 caracteres (YYYY-MM-DD) de una fecha ISO */
function toInputDate(val: string | null | undefined): string {
  if (!val) return "";
  return val.substring(0, 10);
}

/* ════ FORM PAGE ═════════════════════════════════════════════ */
export function TrabajoFormPage({ trabajo, productos: productosProp = [], onClose, onSaved, toast }: {
  trabajo?: TrabajoWithRelaciones;
  productos?: ProductoWithImagenes[];   // ahora opcional — solo valor inicial
  onClose: () => void; onSaved: (t: TrabajoWithRelaciones) => void; toast: ToastFn;
}) {
  const isEdit = !!trabajo;

  // FIX: fetch propio al montar — garantiza lista actualizada aunque se hayan
  // creado productos nuevos desde otra pestaña sin recargar la página.
  const [productos, setProductos] = useState<ProductoWithImagenes[]>(productosProp);
  useEffect(() => {
    let cancelled = false;
    apiService.getProductos()
      .then(data => { if (!cancelled) setProductos(data); })
      .catch(() => {}); // silencioso — el prop inicial actúa de fallback
    return () => { cancelled = true; };
  }, []);

  const [form, setForm] = useState({
    nombre_cliente: isEdit ? (trabajo!.nombre_cliente ?? "") : "",
    descripcion:    isEdit ? (trabajo!.descripcion    ?? "") : "",
    fecha_inicio:   isEdit ? toInputDate(trabajo!.fecha_inicio) : hoy,
    fecha_entrega:  isEdit ? toInputDate(trabajo!.fecha_entrega) : en14dias,
    descuento:      isEdit ? String(trabajo!.descuento ?? 0) : "0",
    adicional:      isEdit ? String(trabajo!.adicional ?? 0) : "0",
  });
  const [items, setItems] = useState<LineItem[]>(
    isEdit
      ? (trabajo!.productos ?? []).map(tp => ({
          producto_id:     tp.producto_id,
          descripcion:     tp.producto?.descripcion ?? `#${tp.producto_id}`,
          cantidad:        tp.cantidad,
          tipo_precio:     tp.tipo_precio,
          precio_unitario: tp.precio_unitario,
        }))
      : []
  );
  const [saving, setSaving] = useState(false);
  const desc = parseFloat(form.descuento) || 0;
  const adic = parseFloat(form.adicional) || 0;
  const set  = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const fi = form.fecha_inicio || undefined;
      const fe = form.fecha_entrega || undefined;
      if (isEdit) {
        const dto: UpdateTrabajoDTO = { nombre_cliente: form.nombre_cliente.trim() || null, descripcion: form.descripcion.trim() || null, fecha_inicio: fi, fecha_entrega: fe, descuento: desc, adicional: adic };
        await apiService.updateTrabajo(trabajo!.id, dto);
        await Promise.all((trabajo!.productos ?? []).map(tp => apiService.removeProductoDeTrabajo(tp.id).catch(() => null)));
        await Promise.all(items.map(item => apiService.addProductoATrabajo({
          trabajo_id: trabajo!.id, producto_id: item.producto_id,
          cantidad: item.cantidad, tipo_precio: item.tipo_precio,
          precio_unitario: item.precio_unitario,
        })));
        onSaved(await apiService.getTrabajo(trabajo!.id));
        toast("Trabajo actualizado ✓");
      } else {
        const dto: CreateTrabajoDTO = {
          nombre_cliente: form.nombre_cliente.trim() || undefined,
          descripcion: form.descripcion.trim() || undefined,
          fecha_inicio: fi, fecha_entrega: fe, descuento: desc, adicional: adic,
          productos: items.map(i => ({ producto_id: i.producto_id, cantidad: i.cantidad, tipo_precio: i.tipo_precio, precio_unitario: i.precio_unitario })),
        };
        onSaved(await apiService.createTrabajo(dto));
        toast("Trabajo creado ✓");
      }
      onClose();
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", paddingBottom: 40, animation: "dmg-fade-up 0.2s ease both" }}>
      <style>{`@keyframes dmg-fade-up { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }`}</style>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 20, borderBottom: "1px solid var(--damage-border)", marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.1em", color: "var(--text-main)", margin: 0 }}>
          {isEdit ? `Editar trabajo #${trabajo!.id}` : "Nuevo trabajo"}
        </h2>
        <button onClick={onClose} style={iconBtn}><IconX /></button>
      </div>

      {/* Form */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Nombre del cliente">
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

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label="Descuento (Bs.)">
            <InputEl type="number" min={0} step={0.5} value={form.descuento} onChange={e => set("descuento", e.target.value)} />
          </Field>
          <Field label="Adicional (Bs.)">
            <InputEl type="number" min={0} step={0.5} value={form.adicional} onChange={e => set("adicional", e.target.value)} />
          </Field>
        </div>

        <TotalesResumen items={items} descuento={desc} adicional={adic} />

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 20, borderTop: "1px solid var(--damage-border)" }}>
          <button style={btnSecondary} onClick={onClose} disabled={saving}>Cancelar</button>
          <button style={{ ...btnPrimary, opacity: saving ? 0.5 : 1 }} onClick={handleSave} disabled={saving}>
            {saving ? <><IconLoader /> Guardando…</> : <><IconCheck /> {isEdit ? "Guardar cambios" : "Crear trabajo"}</>}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════ PAGO PAGE ═════════════════════════════════════════════ */
export function PagoPage({ trabajo, onClose, onPaid, toast }: {
  trabajo: TrabajoWithRelaciones; onClose: () => void;
  onPaid: (t: TrabajoWithRelaciones) => void; toast: ToastFn;
}) {
  const saldo   = Number(trabajo.saldo ?? Math.max(0, (trabajo.total_final ?? 0) - (trabajo.pagado ?? 0)));
  const progPct = pct(trabajo.pagado ?? 0, trabajo.total_final ?? 0);
  const [form, setForm] = useState({ monto: saldo > 0 ? saldo.toFixed(2) : "", metodo: "", notas: "" });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const handlePay = async () => {
    const monto = parseFloat(form.monto);
    if (!monto || monto <= 0) { toast("Monto inválido", "err"); return; }
    setSaving(true);
    try {
      const dto: CreatePagoDTO = { trabajo_id: trabajo.id, monto, metodo: form.metodo.trim() || null, notas: form.notas.trim() || null };
      const res = await apiService.createPago(dto);
      onPaid(await apiService.getTrabajo(trabajo.id));
      toast(`Pago de ${fmt(monto)} registrado`);
      if (res.pagado_completo) toast("¡Trabajo cancelado al 100%!", "info");
      onClose();
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", paddingBottom: 40, animation: "dmg-fade-up 0.2s ease both" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", paddingBottom: 20, borderBottom: "1px solid var(--damage-border)", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.1em", color: "var(--text-main)", margin: 0 }}>
            Registrar pago
          </h2>
          <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", margin: "5px 0 0" }}>
            {trabajo.descripcion ?? `Trabajo #${trabajo.id}`}{trabajo.nombre_cliente ? ` · ${trabajo.nombre_cliente}` : ""}
          </p>
        </div>
        <button onClick={onClose} style={iconBtn}><IconX /></button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {/* Balance card */}
        <div style={{ background: "rgba(0,0,0,0.25)", border: "1px solid var(--damage-border)", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: 10 }}>
            <SummaryRow label="Total"  value={fmt(trabajo.total_final ?? 0)} />
            <SummaryRow label="Pagado" value={fmt(trabajo.pagado ?? 0)} valueColor="#4aa870" />
            <ProgressBar pct={progPct} />
          </div>
          <div style={{ borderTop: "1px solid var(--damage-border)", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-faint)" }}>Saldo pendiente</span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, letterSpacing: "0.08em", color: saldo > 0 ? "var(--damage-sand)" : "#4aa870" }}>{fmt(saldo)}</span>
          </div>
        </div>

        {saldo <= 0 ? (
          <div style={{ textAlign: "center", padding: "20px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <span style={{ color: "#4aa870" }}><IconCheck /></span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.1em", color: "#4aa870" }}>Ya está cancelado al 100%</span>
          </div>
        ) : (
          <>
            <Field label="Monto a pagar (Bs.) *">
              <InputEl
                type="number" min={0.01} step={0.5} max={saldo}
                value={form.monto}
                style={{ textAlign: "center", fontSize: 18, fontWeight: 700 }}
                onChange={e => set("monto", e.target.value)}
              />
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                {[saldo, saldo / 2, saldo / 4].map((v, i) => {
                  const active = Math.abs(parseFloat(form.monto) - v) < 0.01;
                  return (
                    <button
                      key={i} type="button" onClick={() => set("monto", v.toFixed(2))}
                      style={{
                        flex: 1, padding: "8px 6px", minHeight: 44, borderRadius: 5,
                        fontFamily: "'Barlow', sans-serif", fontSize: 11, fontWeight: 700,
                        letterSpacing: "0.04em", textAlign: "center", cursor: "pointer",
                        lineHeight: 1.3, border: "1px solid",
                        background: active ? "var(--damage-sand)" : "rgba(201,169,110,0.08)",
                        borderColor: active ? "var(--damage-sand)" : "rgba(201,169,110,0.22)",
                        color: active ? "var(--damage-black)" : "var(--damage-cream)",
                      }}
                    >
                      <span style={{ display: "block", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {i === 0 ? "Total" : i === 1 ? "50%" : "25%"}
                      </span>
                      <span style={{ fontVariantNumeric: "tabular-nums", fontSize: 10, opacity: 0.7 }}>{fmt(v)}</span>
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label="Método de pago">
              <MetodoSelector value={form.metodo} onChange={v => set("metodo", v)} />
            </Field>

            <Field label="Notas (opcional)">
              <InputEl placeholder="Ej: Pago parcial, efectivo en mano…" value={form.notas} onChange={e => set("notas", e.target.value)} />
            </Field>
          </>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 16, borderTop: "1px solid var(--damage-border)" }}>
          <button style={btnSecondary} onClick={onClose}>Cancelar</button>
          {saldo > 0 && (
            <button style={{ ...btnPrimary, opacity: saving || !form.monto ? 0.5 : 1 }} onClick={handlePay} disabled={saving || !form.monto}>
              {saving ? <><IconLoader /> Registrando…</> : <><IconCreditCard /> Confirmar pago</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ════ DETALLE PAGE ══════════════════════════════════════════ */
export function TrabajoDetallePage({ trabajo, onClose, onEdit, onPago, toast }: {
  trabajo: TrabajoWithRelaciones; onClose: () => void;
  onEdit: () => void; onPago: () => void; toast: ToastFn;
}) {
  const [descargando, setDescargando] = useState(false);
  const total   = Number(trabajo.total_final ?? 0);
  const pagado  = Number(trabajo.pagado      ?? 0);
  const saldo   = Number(trabajo.saldo       ?? Math.max(0, total - pagado));
  const progPct = pct(pagado, total);
  const isPaid  = trabajo.pagado_completo;

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const handleRecibo = async () => {
    setDescargando(true);
    try { await descargarReciboPDF(trabajo); toast("Recibo descargado ✓"); }
    catch (err) { toast((err as Error).message || "Error al generar recibo", "err"); }
    finally { setDescargando(false); }
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", paddingBottom: 40, animation: "dmg-fade-up 0.2s ease both" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, paddingBottom: 20, borderBottom: "1px solid var(--damage-border)", marginBottom: 24, flexWrap: "wrap" }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: "0.08em", color: "var(--text-main)", margin: 0 }}>
              {trabajo.descripcion || `Trabajo #${trabajo.id}`}
            </h2>
            <EstadoChip isPaid={isPaid} />
          </div>
          <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", margin: "5px 0 0" }}>
            {[trabajo.nombre_cliente, trabajo.fecha_inicio && `Inicio: ${fmtDate(trabajo.fecha_inicio)}`, trabajo.fecha_entrega && `Entrega: ${fmtDate(trabajo.fecha_entrega)}`].filter(Boolean).join("  ·  ")}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <button title="Recibo" onClick={handleRecibo} disabled={descargando}
            style={{ ...iconBtn, background: "rgba(96,165,250,0.08)", borderColor: "rgba(96,165,250,0.2)", color: "#60a5fa" }}>
            {descargando ? <IconLoader /> : <IconReceipt />}
          </button>
          <button onClick={onEdit} style={iconBtn} title="Editar"><IconEdit /></button>
          <button onClick={onClose} style={iconBtn}><IconX /></button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {/* Progress */}
        <div style={{ background: "rgba(201,169,110,0.05)", border: "1px solid rgba(201,169,110,0.15)", borderRadius: 6, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-faint)" }}>Cobrado</span>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 14, fontWeight: 700, color: "var(--damage-cream)", fontVariantNumeric: "tabular-nums" }}>
              {fmt(pagado)} <span style={{ fontWeight: 400, color: "var(--text-faint)" }}>/ {fmt(total)}</span>
            </span>
          </div>
          <ProgressBar pct={progPct} />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)" }}>{progPct}% pagado</span>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 700, color: saldo > 0 ? "var(--damage-sand)" : "#4aa870" }}>
              {saldo > 0 ? `Saldo: ${fmt(saldo)}` : "Cancelado"}
            </span>
          </div>
        </div>

        {/* Products table */}
        {(trabajo.productos ?? []).length > 0 && (
          <div style={{ border: "1px solid var(--damage-border)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", minWidth: 380, borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: "rgba(0,0,0,0.3)" }}>
                    {["Producto", "Cant.", "Tipo", "Precio", "Total"].map((h, i) => (
                      <th key={i} style={{ padding: "8px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-faint)", textAlign: i === 0 ? "left" : "right", borderBottom: "1px solid var(--damage-border)", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(trabajo.productos ?? []).map((tp, i) => (
                    <tr key={tp.id} style={{ background: i % 2 === 0 ? "rgba(201,169,110,0.02)" : "none" }}>
                      <td style={{ padding: "10px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 13, color: "var(--text-muted)" }}>{tp.producto?.descripcion ?? `#${tp.producto_id}`}</td>
                      <td style={{ padding: "10px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 13, color: "var(--text-muted)", textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{tp.cantidad}</td>
                      <td style={{ padding: "10px 12px", textAlign: "right" }}>
                        <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 600, color: "var(--damage-sand)", background: "rgba(201,169,110,0.10)", border: "1px solid rgba(201,169,110,0.22)", borderRadius: 3, padding: "2px 6px", whiteSpace: "nowrap" }}>
                          {formatTipoPrecio(tp.tipo_precio)}
                        </span>
                      </td>
                      <td style={{ padding: "10px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 13, color: "var(--text-muted)", textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{fmt(tp.precio_unitario)}</td>
                      <td style={{ padding: "10px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 13, fontWeight: 700, color: "var(--damage-cream)", textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{fmt(tp.total_linea)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Totals */}
        <div style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--damage-border)", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            <SummaryRow label="Subtotal" value={fmt(trabajo.subtotal ?? 0)} />
            {(trabajo.descuento ?? 0) > 0 && <SummaryRow label="Descuento" value={`– ${fmt(trabajo.descuento)}`} valueColor="#c0504a" />}
            {(trabajo.adicional ?? 0) > 0 && <SummaryRow label="Adicional" value={`+ ${fmt(trabajo.adicional)}`} valueColor="#4aa870" />}
          </div>
          <div style={{ borderTop: "1px solid var(--damage-border)", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-faint)" }}>TOTAL FINAL</span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, letterSpacing: "0.08em", color: "var(--damage-sand)", fontVariantNumeric: "tabular-nums" }}>{fmt(total)}</span>
          </div>
        </div>

        {/* Payment history */}
        {(trabajo.pagos ?? []).length > 0 && (
          <div>
            <label style={{ ...label, display: "block", marginBottom: 10 }}>Historial de pagos</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {(trabajo.pagos ?? []).map(p => (
                <div key={p.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, background: "rgba(74,168,112,0.05)", border: "1px solid rgba(74,168,112,0.15)", borderRadius: 6, padding: "10px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.08em", color: "#4aa870", fontVariantNumeric: "tabular-nums" }}>{fmt(p.monto)}</span>
                    {p.metodo && (
                      <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--damage-cream)", padding: "2px 8px", background: "rgba(201,169,110,0.10)", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 4 }}>{p.metodo}</span>
                    )}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)" }}>{new Date(p.fecha).toLocaleDateString("es-BO")}</div>
                    {p.notas && <div style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "var(--text-faint)", marginTop: 2 }}>{p.notas}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isPaid && (
          <button type="button" onClick={onPago}
            style={{ ...btnPrimary, width: "100%", justifyContent: "center" }}>
            <IconCreditCard /> Registrar pago · Saldo {fmt(saldo)}
          </button>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 4 }}>
          <button style={btnSecondary} onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}