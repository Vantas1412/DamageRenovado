// src/pages/admin/cotizaciones/CotizacionFormPage.tsx
import { useState, useEffect } from "react";
import type {
  CotizacionWithRelaciones, ProductoWithImagenes,
  CreateCotizacionDTO, UpdateCotizacionDTO, CotizacionEstado,
} from "../../../types/types";
import { apiService } from "../../../services/apiService";
import { ConfirmDialog } from "../../../components/ui";
import { descargarCotizacionPDF } from "./pdfUtils";
import {
  S, ESTADOS, fmt, fmtDate, getDefaultDates,
  type ToastFn, type LineItem,
} from "./Cotizacionesutils";
import {
  Field, InputEl, SelectEl, EstadoChip,
  ProductoSelector, TotalesResumen,
} from "./Cotizacionui";
import {
  IconCheck, IconLoader, IconFilePdf, IconEdit,
  IconZap, IconCalendar, IconX,
} from "./Cotizacionesicons";

function formatTipoPrecio(tipo: string): string {
  return tipo.charAt(0).toUpperCase() + tipo.slice(1);
}

/** Extrae "YYYY-MM-DD" de una fecha en formato ISO o similar */
function toInputDate(val: string | null | undefined): string {
  if (!val) return "";
  return val.substring(0, 10); // toma los primeros 10 caracteres
}

export function CotizacionFormPage({
  cotizacion,
  productos: productosProp = [],
  onClose,
  onSaved,
  toast,
}: {
  cotizacion?: CotizacionWithRelaciones;
  productos?: ProductoWithImagenes[];
  onClose: () => void;
  onSaved: (c: CotizacionWithRelaciones) => void;
  toast: ToastFn;
}) {
  const isEdit = !!cotizacion;
  const def    = getDefaultDates();

  const [productos, setProductos]       = useState<ProductoWithImagenes[]>(productosProp);
  const [loadingProds, setLoadingProds] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoadingProds(true);
    apiService.getProductos()
      .then(data => { if (!cancelled) setProductos(data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingProds(false); });
    return () => { cancelled = true; };
  }, []);

  const [form, setForm] = useState({
    cliente:       isEdit ? cotizacion!.cliente                 : "",
    descripcion:   isEdit ? (cotizacion!.descripcion  ?? "")   : "",
    fecha_inicio:  isEdit ? toInputDate(cotizacion!.fecha_inicio) : def.fecha_inicio,
    fecha_entrega: isEdit ? toInputDate(cotizacion!.fecha_entrega) : def.fecha_entrega,
    descuento:     isEdit ? String(cotizacion!.descuento ?? 0) : "0",
    adicional:     isEdit ? String(cotizacion!.adicional ?? 0) : "0",
    estado:        (isEdit ? cotizacion!.estado : "pendiente") as CotizacionEstado,
  });

  const [items, setItems] = useState<LineItem[]>(
    isEdit
      ? (cotizacion!.productos ?? []).map(cp => ({
          producto_id:     cp.producto_id,
          descripcion:     cp.producto?.descripcion ?? `#${cp.producto_id}`,
          cantidad:        cp.cantidad,
          tipo_precio:     cp.tipo_precio,
          precio_unitario: cp.precio_unitario,
        }))
      : []
  );

  const [saving, setSaving] = useState(false);
  const desc  = parseFloat(form.descuento) || 0;
  const adic  = parseFloat(form.adicional) || 0;
  const valid = form.cliente.trim().length > 0;
  const set   = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const handleSave = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
      const fecha_inicio  = form.fecha_inicio  || undefined;
      const fecha_entrega = form.fecha_entrega || undefined;

      if (isEdit) {
        const dto: UpdateCotizacionDTO = {
          cliente: form.cliente.trim(),
          descripcion: form.descripcion.trim() || null,
          fecha_inicio, fecha_entrega,
          descuento: desc, adicional: adic, estado: form.estado,
        };
        await apiService.updateCotizacion(cotizacion!.id, dto);
        await Promise.all(
          (cotizacion!.productos ?? []).map(cp =>
            apiService.removeProductoDeCotizacion(cp.id).catch(() => null)
          )
        );
        await Promise.all(
          items.map(item => apiService.addProductoACotizacion({
            cotizacion_id: cotizacion!.id,
            producto_id:   item.producto_id,
            cantidad:      item.cantidad,
            tipo_precio:   item.tipo_precio,
            precio_unitario: item.precio_unitario,
          }))
        );
        onSaved(await apiService.getCotizacion(cotizacion!.id));
        toast("Cotización actualizada ✓");
      } else {
        const dto: CreateCotizacionDTO = {
          cliente: form.cliente.trim(),
          descripcion: form.descripcion.trim() || undefined,
          fecha_inicio, fecha_entrega,
          descuento: desc, adicional: adic, estado: form.estado,
          productos: items.map(i => ({
            producto_id:     i.producto_id,
            cantidad:        i.cantidad,
            tipo_precio:     i.tipo_precio,
            precio_unitario: i.precio_unitario,
          })),
        };
        onSaved(await apiService.createCotizacion(dto));
        toast("Cotización creada ✓");
      }
      onClose();
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", paddingBottom: 40, animation: "dmg-fade-up 0.2s ease both" }}>
      <style>{`@keyframes dmg-fade-up { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }`}</style>

      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        paddingBottom: 20, borderBottom: "1px solid var(--damage-border)", marginBottom: 24,
      }}>
        <h2 style={{
          fontFamily: "'Bebas Neue', sans-serif", fontSize: 24,
          letterSpacing: "0.1em", color: "var(--text-main)", margin: 0,
        }}>
          {isEdit ? `Editar cotización #${cotizacion!.id}` : "Nueva cotización"}
        </h2>
        <button onClick={onClose} style={S.iconBtn as React.CSSProperties}><IconX /></button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Cliente *">
              <InputEl
                placeholder="Nombre del cliente…"
                value={form.cliente}
                onChange={e => set("cliente", e.target.value)}
              />
            </Field>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Descripción">
              <InputEl
                placeholder="Nota interna opcional…"
                value={form.descripcion}
                onChange={e => set("descripcion", e.target.value)}
              />
            </Field>
          </div>
          <Field label="Fecha de inicio">
            <InputEl
              type="date"
              value={form.fecha_inicio}
              onChange={e => set("fecha_inicio", e.target.value)}
            />
          </Field>
          <Field label="Fecha de entrega">
            <InputEl
              type="date"
              value={form.fecha_entrega}
              min={form.fecha_inicio || undefined}
              onChange={e => set("fecha_entrega", e.target.value)}
            />
          </Field>
        </div>

        <Field label={loadingProds ? "Productos (cargando…)" : "Productos"}>
          <ProductoSelector
            productos={productos}
            items={items}
            onChange={setItems}
            autoFocus
          />
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14 }}>
          <Field label="Descuento (Bs.)">
            <InputEl
              type="number" min={0} step={0.5}
              value={form.descuento}
              onChange={e => set("descuento", e.target.value)}
            />
          </Field>
          <Field label="Adicional (Bs.)">
            <InputEl
              type="number" min={0} step={0.5}
              value={form.adicional}
              onChange={e => set("adicional", e.target.value)}
            />
          </Field>
          <Field label="Estado">
            <SelectEl value={form.estado} onChange={e => set("estado", e.target.value)}>
              {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
            </SelectEl>
          </Field>
        </div>

        <TotalesResumen items={items} descuento={desc} adicional={adic} />

        <div style={{
          display: "flex", justifyContent: "flex-end", gap: 10,
          paddingTop: 20, borderTop: "1px solid var(--damage-border)",
        }}>
          <button
            style={S.btnSecondary as React.CSSProperties}
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>
          <button
            style={{ ...S.btnPrimary as React.CSSProperties, opacity: saving || !valid ? 0.5 : 1 }}
            onClick={handleSave}
            disabled={saving || !valid}
          >
            {saving
              ? <><IconLoader /> Guardando…</>
              : <><IconCheck /> {isEdit ? "Guardar cambios" : "Crear cotización"}</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════ DETALLE PAGE ══════════════════════════════════════════ */
export function CotizacionDetallePage({
  cot, onClose, onUpdate, onConvertir, onEdit, toast,
}: {
  cot: CotizacionWithRelaciones;
  onClose: () => void;
  onUpdate: (c: CotizacionWithRelaciones) => void;
  onConvertir: (c: CotizacionWithRelaciones) => void;
  onEdit: () => void;
  toast: ToastFn;
}) {
  const [changing,       setChanging]       = useState(false);
  const [converting,     setConverting]     = useState(false);
  const [confirmConvert, setConfirmConvert] = useState(false);
  const [descargandoPDF, setDescargandoPDF] = useState(false);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const handleEstado = async (estado: CotizacionEstado) => {
    if (changing) return;
    setChanging(true);
    try {
      const updated = await apiService.updateCotizacion(cot.id, { estado });
      onUpdate({ ...cot, estado: updated.estado });
      toast(`Estado → ${estado}`);
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setChanging(false);
    }
  };

  const handleDescargarPDF = async () => {
    setDescargandoPDF(true);
    try {
      await descargarCotizacionPDF(cot);
      toast("PDF descargado ✓");
    } catch (error) {
      toast((error as Error).message || "Error al generar PDF", "err");
    } finally {
      setDescargandoPDF(false);
    }
  };

  const handleConvertir = async () => {
    setConverting(true);
    try {
      const res = await apiService.convertirCotizacionATrabajo(cot.id);
      onConvertir({ ...cot, estado: "convertida" });
      toast(`Trabajo #${res.trabajo_id} creado`);
      onClose();
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setConverting(false);
      setConfirmConvert(false);
    }
  };

  return (
    <>
      <div style={{ maxWidth: 680, margin: "0 auto", paddingBottom: 40, animation: "dmg-fade-up 0.2s ease both" }}>
        <div style={{
          display: "flex", alignItems: "flex-start", justifyContent: "space-between",
          gap: 12, paddingBottom: 20, borderBottom: "1px solid var(--damage-border)",
          marginBottom: 24, flexWrap: "wrap",
        }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <h2 style={{
                fontFamily: "'Bebas Neue', sans-serif", fontSize: 22,
                letterSpacing: "0.08em", color: "var(--text-main)", margin: 0,
              }}>
                Cotización #{cot.id}
              </h2>
              <EstadoChip estado={cot.estado} />
            </div>
            <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", margin: "5px 0 0" }}>
              {cot.cliente}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <button
              onClick={handleDescargarPDF}
              disabled={descargandoPDF}
              style={S.iconBtn as React.CSSProperties}
              title="Descargar PDF"
            >
              {descargandoPDF ? <IconLoader /> : <IconFilePdf />}
            </button>
            <button onClick={onEdit} style={S.iconBtn as React.CSSProperties} title="Editar">
              <IconEdit />
            </button>
            <button onClick={onClose} style={S.iconBtn as React.CSSProperties}>
              <IconX />
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {(cot.fecha_inicio || cot.fecha_entrega) && (
            <div style={{
              display: "flex", gap: 20, flexWrap: "wrap",
              background: "rgba(201,169,110,0.04)",
              border: "1px solid var(--damage-border)",
              borderRadius: 6, padding: "12px 16px",
            }}>
              {cot.fecha_inicio && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ color: "var(--damage-sand-dk)" }}><IconCalendar /></span>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "var(--text-faint)" }}>Inicio:</span>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 600, color: "var(--text-main)" }}>
                    {fmtDate(cot.fecha_inicio)}
                  </span>
                </div>
              )}
              {cot.fecha_entrega && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ color: "var(--damage-sand-dk)" }}><IconCalendar /></span>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "var(--text-faint)" }}>Entrega:</span>
                  <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 600, color: "var(--text-main)" }}>
                    {fmtDate(cot.fecha_entrega)}
                  </span>
                </div>
              )}
            </div>
          )}

          {cot.descripcion && (
            <p style={{
              fontFamily: "'Barlow', sans-serif", fontSize: 13,
              color: "var(--text-muted)", lineHeight: 1.6, margin: 0,
            }}>
              {cot.descripcion}
            </p>
          )}

          {(cot.productos ?? []).length > 0 ? (
            <div style={{ border: "1px solid var(--damage-border)", borderRadius: 6, overflow: "hidden" }}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", minWidth: 380, borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: "rgba(0,0,0,0.3)" }}>
                      {["Producto", "Cant.", "Tipo", "Precio", "Subtotal"].map((h, i) => (
                        <th key={i} style={{
                          padding: "8px 12px",
                          fontFamily: "'Barlow', sans-serif", fontSize: 9,
                          fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase",
                          color: "var(--text-faint)",
                          textAlign: i === 0 ? "left" : "right",
                          borderBottom: "1px solid var(--damage-border)", whiteSpace: "nowrap",
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(cot.productos ?? []).map((cp, i) => (
                      <tr key={cp.id} style={{ background: i % 2 === 0 ? "rgba(201,169,110,0.02)" : "none" }}>
                        <td style={{ padding: "10px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-muted)" }}>
                          {cp.producto?.descripcion ?? `#${cp.producto_id}`}
                        </td>
                        <td style={{ padding: "10px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                          {cp.cantidad}
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "right" }}>
                          <span style={{
                            fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 600,
                            color: "var(--damage-sand)",
                            background: "rgba(201,169,110,0.10)",
                            border: "1px solid rgba(201,169,110,0.22)",
                            borderRadius: 3, padding: "2px 6px", whiteSpace: "nowrap",
                          }}>
                            {formatTipoPrecio(cp.tipo_precio)}
                          </span>
                        </td>
                        <td style={{ padding: "10px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                          {fmt(cp.precio_unitario)}
                        </td>
                        <td style={{ padding: "10px 12px", fontFamily: "'Barlow', sans-serif", fontSize: 12, fontWeight: 700, color: "var(--text-main)", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                          {fmt(cp.total_linea)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div style={{
              textAlign: "center", padding: 24,
              border: "1px dashed var(--damage-border-md)", borderRadius: 6,
              fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)",
            }}>
              Sin productos
            </div>
          )}

          <TotalesResumen
            items={(cot.productos ?? []).map(cp => ({
              cantidad: cp.cantidad,
              precio_unitario: cp.precio_unitario,
            }))}
            descuento={cot.descuento ?? 0}
            adicional={cot.adicional ?? 0}
          />

          {cot.estado !== "convertida" && (
            <div>
              <label style={{ ...S.label as React.CSSProperties, display: "block", marginBottom: 10 }}>
                Cambiar estado
              </label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {ESTADOS.filter(e => e !== "convertida").map(e => (
                  <button
                    key={e}
                    onClick={() => handleEstado(e)}
                    disabled={changing || cot.estado === e}
                    style={{
                      padding: "8px 16px", borderRadius: 5,
                      cursor: cot.estado === e ? "default" : "pointer",
                      fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700,
                      letterSpacing: "0.1em", textTransform: "uppercase",
                      background: cot.estado === e ? "var(--damage-sand)" : "none",
                      border: `1px solid ${cot.estado === e ? "var(--damage-sand)" : "var(--damage-border-md)"}`,
                      color: cot.estado === e ? "var(--damage-black)" : "var(--text-faint)",
                      opacity: changing ? 0.5 : 1,
                      transition: "background 0.15s, color 0.15s",
                    }}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
          )}

          {cot.estado === "aprobada" && (
            <button
              style={{ ...S.btnPrimary as React.CSSProperties, width: "100%", justifyContent: "center", opacity: converting ? 0.5 : 1 }}
              onClick={() => setConfirmConvert(true)}
              disabled={converting}
            >
              {converting ? <><IconLoader /> Convirtiendo…</> : <><IconZap /> Convertir en trabajo</>}
            </button>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 4 }}>
            <button style={S.btnSecondary as React.CSSProperties} onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>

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