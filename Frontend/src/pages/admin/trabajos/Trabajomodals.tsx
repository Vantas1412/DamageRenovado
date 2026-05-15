// TrabajoModals.tsx
import { useState } from "react";
import type { TrabajoWithRelaciones, ProductoWithImagenes, CreateTrabajoDTO, UpdateTrabajoDTO, CreatePagoDTO } from "../../../types/types";
import { apiService } from "../../../services/apiService";
import { descargarReciboPDF } from "./Reciboutils";
import { fmt, pct, fmtDate, type ToastFn, type LineItem, formatTipoPrecio } from "./Trabajosutils";
import {
  ModalWrap, ModalHeader, ModalBody, ModalFooter,
  Field, InputEl, MetodoSelector, ProgressBar, SummaryRow, EstadoChip,
  ProductoSelector, TotalesResumen,
} from "./Trabajoui";
import {
  IconCheck, IconLoader, IconCreditCard, IconEdit,
  IconReceipt, IconTrash,
} from "./Trabajosicons";

/* ════ TRABAJO FORM MODAL ════════════════════════════════════ */
export function TrabajoFormModal({ trabajo, productos, onClose, onSaved, toast }: {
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
  // Ahora incluimos tipo_precio
  const [items, setItems] = useState<LineItem[]>(
    isEdit
      ? (trabajo!.productos ?? []).map(tp => ({
          producto_id:     tp.producto_id,
          descripcion:     tp.producto?.descripcion ?? `#${tp.producto_id}`,
          cantidad:        tp.cantidad,
          tipo_precio:     tp.tipo_precio,                // ← AÑADIDO
          precio_unitario: tp.precio_unitario,
        }))
      : []
  );
  const [saving, setSaving] = useState(false);
  const desc = parseFloat(form.descuento) || 0;
  const adic = parseFloat(form.adicional) || 0;
  const set  = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const fi = form.fecha_inicio || undefined;
      const fe = form.fecha_entrega || undefined;
      if (isEdit) {
        const dto: UpdateTrabajoDTO = { nombre_cliente: form.nombre_cliente.trim() || null, descripcion: form.descripcion.trim() || null, fecha_inicio: fi, fecha_entrega: fe, descuento: desc, adicional: adic };
        await apiService.updateTrabajo(trabajo!.id, dto);
        // Eliminar productos existentes y volver a agregar
        await Promise.all((trabajo!.productos ?? []).map(tp => apiService.removeProductoDeTrabajo(tp.id).catch(() => null)));
        await Promise.all(items.map(item => apiService.addProductoATrabajo({
          trabajo_id: trabajo!.id,
          producto_id: item.producto_id,
          cantidad: item.cantidad,
          tipo_precio: item.tipo_precio,        // ← AÑADIDO
          precio_unitario: item.precio_unitario,
        })));
        onSaved(await apiService.getTrabajo(trabajo!.id));
        toast("Trabajo actualizado ✓");
      } else {
        const dto: CreateTrabajoDTO = {
          nombre_cliente: form.nombre_cliente.trim() || undefined,
          descripcion: form.descripcion.trim() || undefined,
          fecha_inicio: fi,
          fecha_entrega: fe,
          descuento: desc,
          adicional: adic,
          productos: items.map(i => ({
            producto_id: i.producto_id,
            cantidad: i.cantidad,
            tipo_precio: i.tipo_precio,        // ← AÑADIDO
            precio_unitario: i.precio_unitario,
          })),
        };
        onSaved(await apiService.createTrabajo(dto));
        toast("Trabajo creado ✓");
      }
      onClose();
    } catch (err) { toast((err as Error).message, "err"); }
    finally { setSaving(false); }
  };

  return (
    <ModalWrap onClose={onClose} maxWidth={580}>
      <ModalHeader title={isEdit ? "Editar trabajo" : "Nuevo trabajo"} onClose={onClose} />
      <ModalBody>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <Field label="Nombre cliente">
              <InputEl placeholder="Ej: Juan Pérez / Empresa X" value={form.nombre_cliente} onChange={e => set("nombre_cliente", e.target.value)} />
            </Field>
          </div>
          <div className="sm:col-span-2">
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

        <div className="grid grid-cols-2 gap-3">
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
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="px-4 py-2 bg-transparent border border-[var(--damage-border-md)] rounded-sm font-['Barlow'] text-xs font-semibold uppercase tracking-[0.1em] text-[var(--damage-sand-dk)] hover:text-[var(--damage-sand)] hover:border-[var(--damage-sand)] disabled:opacity-50 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className={`inline-flex items-center gap-2 px-4 py-2 bg-[var(--damage-sand)] text-[var(--damage-black)] font-['Bebas_Neue'] text-base tracking-[0.1em] rounded-sm border-none cursor-pointer transition-colors hover:bg-[var(--damage-sand-lt)] disabled:opacity-50`}
        >
          {saving ? <><IconLoader /> Guardando…</> : <><IconCheck /> {isEdit ? "Guardar" : "Crear trabajo"}</>}
        </button>
      </ModalFooter>
    </ModalWrap>
  );
}

/* ════ PAGO MODAL ════════════════════════════════════════════ */
export function PagoModal({ trabajo, onClose, onPaid, toast }: {
  trabajo: TrabajoWithRelaciones; onClose: () => void;
  onPaid: (t: TrabajoWithRelaciones) => void; toast: ToastFn;
}) {
  const saldo   = Number(trabajo.saldo ?? Math.max(0, (trabajo.total_final ?? 0) - (trabajo.pagado ?? 0)));
  const progPct = pct(trabajo.pagado ?? 0, trabajo.total_final ?? 0);
  const [form, setForm] = useState({ monto: saldo > 0 ? saldo.toFixed(2) : "", metodo: "", notas: "" });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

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
    <ModalWrap onClose={onClose} maxWidth={440}>
      <ModalHeader
        title="Registrar pago"
        subtitle={`${trabajo.descripcion ?? `Trabajo #${trabajo.id}`}${trabajo.nombre_cliente ? ` · ${trabajo.nombre_cliente}` : ""}`}
        onClose={onClose}
      />
      <ModalBody>
        <div className="bg-[rgba(0,0,0,0.25)] border border-[var(--damage-border)] rounded-sm overflow-hidden">
          <div className="p-4 flex flex-col gap-2.5">
            <SummaryRow label="Total"  value={fmt(trabajo.total_final ?? 0)} />
            <SummaryRow label="Pagado" value={fmt(trabajo.pagado ?? 0)} valueColor="#4aa870" />
            <ProgressBar pct={progPct} />
          </div>
          <div className="border-t border-[var(--damage-border)] px-4 py-3 flex justify-between items-center">
            <span className="font-['Barlow'] text-[9px] font-bold tracking-[0.12em] uppercase text-[var(--text-faint)]">Saldo pendiente</span>
            <span className={`font-['Bebas_Neue'] text-2xl tracking-[0.08em] ${saldo > 0 ? "text-[var(--damage-sand)]" : "text-[#4aa870]"}`}>{fmt(saldo)}</span>
          </div>
        </div>

        {saldo <= 0 ? (
          <div className="text-center py-4 flex items-center justify-center gap-2">
            <span className="text-[#4aa870]"><IconCheck /></span>
            <span className="font-['Bebas_Neue'] text-lg tracking-[0.1em] text-[#4aa870]">Ya está cancelado al 100%</span>
          </div>
        ) : (
          <>
            <Field label="Monto a pagar (Bs.) *">
              <InputEl
                type="number"
                min={0.01}
                step={0.5}
                max={saldo}
                value={form.monto}
                className="text-lg font-bold text-center"
                onChange={e => set("monto", e.target.value)}
              />
              <div className="flex gap-1.5 mt-2">
                {[saldo, saldo / 2, saldo / 4].map((v, i) => {
                  const active = Math.abs(parseFloat(form.monto) - v) < 0.01;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => set("monto", v.toFixed(2))}
                      className={`flex-1 py-2 px-1.5 min-h-[40px] rounded-sm font-['Barlow'] text-xs font-bold tracking-[0.04em] text-center transition-all leading-tight ${
                        active
                          ? "bg-[var(--damage-sand)] border border-[var(--damage-sand)] text-[var(--damage-black)]"
                          : "bg-[rgba(201,169,110,0.08)] border border-[rgba(201,169,110,0.22)] text-[var(--damage-cream)]"
                      }`}
                    >
                      <span className="block text-[11px] uppercase tracking-[0.06em]">
                        {i === 0 ? "Total" : i === 1 ? "50%" : "25%"}
                      </span>
                      <span className="tabular-nums text-[10px] opacity-70">{fmt(v)}</span>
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
      </ModalBody>
      <ModalFooter>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-transparent border border-[var(--damage-border-md)] rounded-sm font-['Barlow'] text-xs font-semibold uppercase tracking-[0.1em] text-[var(--damage-sand-dk)] hover:text-[var(--damage-sand)] hover:border-[var(--damage-sand)] transition-colors"
        >
          Cancelar
        </button>
        {saldo > 0 && (
          <button
            type="button"
            onClick={handlePay}
            disabled={saving || !form.monto}
            className={`inline-flex items-center gap-2 px-4 py-2 bg-[var(--damage-sand)] text-[var(--damage-black)] font-['Bebas_Neue'] text-base tracking-[0.1em] rounded-sm border-none cursor-pointer transition-colors hover:bg-[var(--damage-sand-lt)] disabled:opacity-50`}
          >
            {saving ? <><IconLoader /> Registrando…</> : <><IconCreditCard /> Confirmar pago</>}
          </button>
        )}
      </ModalFooter>
    </ModalWrap>
  );
}

/* ════ TRABAJO DETALLE ═══════════════════════════════════════ */
export function TrabajoDetalle({ trabajo, onClose, onEdit, onPago, toast }: {
  trabajo: TrabajoWithRelaciones; onClose: () => void;
  onEdit: () => void; onPago: () => void; toast: ToastFn;
}) {
  const [descargando, setDescargando] = useState(false);
  const total   = Number(trabajo.total_final ?? 0);
  const pagado  = Number(trabajo.pagado      ?? 0);
  const saldo   = Number(trabajo.saldo       ?? Math.max(0, total - pagado));
  const progPct = pct(pagado, total);
  const isPaid  = trabajo.pagado_completo;

  const handleRecibo = async () => {
    setDescargando(true);
    try { await descargarReciboPDF(trabajo); toast("Recibo descargado ✓"); }
    catch (err) { toast((err as Error).message || "Error al generar recibo", "err"); }
    finally { setDescargando(false); }
  };

  return (
    <ModalWrap onClose={onClose} maxWidth={560}>
      <ModalHeader
        title={trabajo.descripcion || `Trabajo #${trabajo.id}`}
        subtitle={[
          trabajo.nombre_cliente,
          new Date(trabajo.created_at).toLocaleDateString("es-BO"),
          trabajo.fecha_inicio  && `Inicio: ${fmtDate(trabajo.fecha_inicio)}`,
          trabajo.fecha_entrega && `Entrega: ${fmtDate(trabajo.fecha_entrega)}`,
        ].filter(Boolean).join("  ·  ")}
        onClose={onClose}
        actions={
          <div className="flex items-center gap-1.5">
            <EstadoChip isPaid={isPaid} />
            <button
              title="Recibo"
              onClick={handleRecibo}
              disabled={descargando}
              className="p-2 bg-[rgba(96,165,250,0.08)] border border-[rgba(96,165,250,0.2)] text-[#60a5fa] rounded-sm disabled:opacity-50 transition-colors"
            >
              {descargando ? <IconLoader /> : <IconReceipt />}
            </button>
            <button onClick={onEdit} className="p-2 bg-transparent border border-transparent hover:border-[var(--damage-border-md)] text-[var(--damage-sand-dk)] hover:text-[var(--damage-sand)] rounded-sm transition-colors" title="Editar">
              <IconEdit />
            </button>
          </div>
        }
      />

      <ModalBody>
        {/* Progress */}
        <div className="bg-[rgba(201,169,110,0.05)] border border-[rgba(201,169,110,0.15)] rounded-sm p-4 flex flex-col gap-2.5">
          <div className="flex justify-between items-center">
            <span className="font-['Barlow'] text-[9px] font-bold tracking-[0.14em] uppercase text-[var(--text-faint)]">Cobrado</span>
            <span className="font-['Barlow'] text-sm font-bold text-[var(--damage-cream)] tabular-nums">
              {fmt(pagado)} <span className="font-normal text-[var(--text-faint)]">/ {fmt(total)}</span>
            </span>
          </div>
          <ProgressBar pct={progPct} />
          <div className="flex justify-between">
            <span className="font-['Barlow'] text-xs text-[var(--text-faint)]">{progPct}% pagado</span>
            <span className={`font-['Barlow'] text-xs font-bold ${saldo > 0 ? "text-[var(--damage-sand)]" : "text-[#4aa870]"}`}>
              {saldo > 0 ? `Saldo: ${fmt(saldo)}` : "Cancelado"}
            </span>
          </div>
        </div>

        {/* Products table - AHORA CON TIPO */}
        {(trabajo.productos ?? []).length > 0 && (
          <div className="border border-[var(--damage-border)] rounded-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[400px] text-sm border-collapse">
                <thead>
                  <tr className="bg-[rgba(0,0,0,0.3)]">
                    {["Producto", "Cant.", "Tipo", "Precio", "Total"].map((h, i) => (
                      <th key={i} className={`px-3 py-2 font-['Barlow'] text-[9px] font-bold tracking-[0.12em] uppercase text-[var(--text-faint)] border-b border-[var(--damage-border)] whitespace-nowrap ${i === 0 ? "text-left" : "text-right"}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(trabajo.productos ?? []).map((tp, i) => (
                    <tr key={tp.id} className={i % 2 === 0 ? "bg-[rgba(201,169,110,0.02)]" : ""}>
                      <td className="px-3 py-2.5 font-['Barlow'] text-[13px] text-[var(--text-muted)]">{tp.producto?.descripcion ?? `#${tp.producto_id}`}</td>
                      <td className="px-3 py-2.5 font-['Barlow'] text-[13px] text-[var(--text-muted)] text-right tabular-nums whitespace-nowrap">{tp.cantidad}</td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="inline-block px-2 py-1 font-['Barlow'] text-[10px] font-semibold text-[var(--damage-sand)] bg-[rgba(201,169,110,0.10)] border border-[rgba(201,169,110,0.22)] rounded-sm whitespace-nowrap">
                          {formatTipoPrecio(tp.tipo_precio)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-['Barlow'] text-[13px] text-[var(--text-muted)] text-right tabular-nums whitespace-nowrap">{fmt(tp.precio_unitario)}</td>
                      <td className="px-3 py-2.5 font-['Barlow'] text-[13px] font-bold text-[var(--damage-cream)] text-right tabular-nums whitespace-nowrap">{fmt(tp.total_linea)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Totals */}
        <div className="bg-[rgba(0,0,0,0.2)] border border-[var(--damage-border)] rounded-sm overflow-hidden">
          <div className="px-4 py-3 flex flex-col gap-2.5">
            <SummaryRow label="Subtotal" value={fmt(trabajo.subtotal ?? 0)} />
            {(trabajo.descuento ?? 0) > 0 && <SummaryRow label="Descuento" value={`– ${fmt(trabajo.descuento)}`} valueColor="#c0504a" />}
            {(trabajo.adicional ?? 0) > 0 && <SummaryRow label="Adicional" value={`+ ${fmt(trabajo.adicional)}`} valueColor="#4aa870" />}
          </div>
          <div className="border-t border-[var(--damage-border)] px-4 py-3 flex justify-between items-center">
            <span className="font-['Barlow'] text-[9px] font-bold tracking-[0.18em] uppercase text-[var(--text-faint)]">TOTAL FINAL</span>
            <span className="font-['Bebas_Neue'] text-2xl tracking-[0.08em] text-[var(--damage-sand)]">{fmt(total)}</span>
          </div>
        </div>

        {/* Payment history */}
        {(trabajo.pagos ?? []).length > 0 && (
          <div>
            <label className="block font-['Barlow'] text-[9px] font-bold tracking-[0.18em] uppercase text-[var(--damage-sand-dk)] mb-2.5">Historial de pagos</label>
            <div className="flex flex-col gap-1">
              {(trabajo.pagos ?? []).map(p => (
                <div key={p.id} className="flex flex-wrap justify-between items-center gap-2 bg-[rgba(74,168,112,0.05)] border border-[rgba(74,168,112,0.15)] rounded-sm p-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-['Bebas_Neue'] text-lg tracking-[0.08em] text-[#4aa870] tabular-nums">{fmt(p.monto)}</span>
                    {p.metodo && (
                      <span className="font-['Barlow'] text-[10px] font-bold tracking-[0.08em] uppercase text-[var(--damage-cream)] px-2 py-0.5 bg-[rgba(201,169,110,0.10)] border border-[rgba(201,169,110,0.2)] rounded-sm">{p.metodo}</span>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-['Barlow'] text-xs text-[var(--text-faint)]">{new Date(p.fecha).toLocaleDateString("es-BO")}</div>
                    {p.notas && <div className="font-['Barlow'] text-[10px] text-[var(--text-faint)] mt-0.5">{p.notas}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isPaid && (
          <button
            type="button"
            onClick={onPago}
            className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-[var(--damage-sand)] text-[var(--damage-black)] font-['Bebas_Neue'] text-base tracking-[0.1em] rounded-sm border-none cursor-pointer transition-colors hover:bg-[var(--damage-sand-lt)]"
          >
            <IconCreditCard /> Registrar pago · Saldo {fmt(saldo)}
          </button>
        )}
      </ModalBody>

      <ModalFooter>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-transparent border border-[var(--damage-border-md)] rounded-sm font-['Barlow'] text-xs font-semibold uppercase tracking-[0.1em] text-[var(--damage-sand-dk)] hover:text-[var(--damage-sand)] hover:border-[var(--damage-sand)] transition-colors"
        >
          Cerrar
        </button>
      </ModalFooter>
    </ModalWrap>
  );
}