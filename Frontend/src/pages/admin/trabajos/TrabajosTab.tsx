// TrabajosTab.tsx
import { useState, useEffect, useCallback } from "react";
import type { TrabajoWithRelaciones, ProductoWithImagenes } from "../../../types/types";
import { apiService } from "../../../services/apiService";
import { useToast, ToastContainer, ConfirmDialog, EmptyState, Pagination, SearchBar } from "../../../components/ui";
import { fmt, pct, fmtDate, strip, PAGE_SIZE, type ToastFn } from "./Trabajosutils";
import { TrabajoFormPage, PagoPage, TrabajoDetallePage } from "./TrabajoFormPage";
import { EstadoChip, ProgressBar } from "./Trabajoui";
import {
  IconPlus, IconEdit, IconTrash, IconCreditCard, IconUser, IconCalendar,
  IconDot, IconChevDown,
} from "./Trabajosicons";

/* ─── TrabajoCard (Tailwind) ──────────────────────────────── */
function TrabajoCard({ t, onDetail, onEdit, onPago, onDelete }: {
  t: TrabajoWithRelaciones;
  onDetail: () => void;
  onEdit: () => void;
  onPago: () => void;
  onDelete: () => void;
}) {
  const total  = Number(t.total_final ?? 0);
  const pagado = Number(t.pagado ?? 0);
  const saldo  = Number(t.saldo ?? Math.max(0, total - pagado));
  const p      = pct(pagado, total);
  const nProd  = t.productos?.length ?? 0;
  const isPaid = t.pagado_completo;
  const stripColor = strip(isPaid, p);

  return (
    <div
      className="group flex cursor-pointer overflow-hidden rounded-sm border border-[var(--damage-border)] bg-[var(--damage-carbon)] transition-colors duration-150 hover:border-[var(--damage-border-md)] hover:bg-[#1e1e18]"
      onClick={onDetail}
    >
      {/* Color strip */}
      <div className="w-[3px] shrink-0" style={{ background: stripColor }} />

      {/* Body */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:px-3.5 sm:py-3">

        {/* ── Mobile top row: ID + total + actions ── */}
        <div className="flex items-center gap-2 sm:hidden">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-[var(--damage-border-md)] bg-[rgba(201,169,110,0.06)]">
            <span className="font-['Bebas_Neue'] text-[10px] tracking-[0.06em] text-[var(--text-faint)]">
              #{t.id}
            </span>
          </div>

          <span className="ml-auto font-['Bebas_Neue'] text-base tracking-[0.06em] text-[var(--damage-sand)] tabular-nums">
            {fmt(total)}
          </span>

          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
            {!isPaid && (
              <button
                title="Pago"
                onClick={onPago}
                className="p-1.5 rounded-sm bg-[rgba(74,168,112,0.08)] border border-[rgba(74,168,112,0.2)] text-[#4aa870] hover:bg-[rgba(74,168,112,0.15)] transition"
              >
                <IconCreditCard />
              </button>
            )}
            <button
              title="Editar"
              onClick={onEdit}
              className="p-1.5 rounded-sm bg-transparent border border-transparent text-[var(--damage-sand-dk)] hover:text-[var(--damage-sand)] hover:border-[var(--damage-border-md)] transition"
            >
              <IconEdit />
            </button>
            <button
              title="Eliminar"
              onClick={onDelete}
              className="p-1.5 rounded-sm bg-[rgba(192,80,74,0.08)] border border-[rgba(192,80,74,0.2)] text-[#c0504a] hover:bg-[rgba(192,80,74,0.15)] transition"
            >
              <IconTrash />
            </button>
          </div>
        </div>

        {/* ── ID badge — desktop only ── */}
        <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[var(--damage-border-md)] bg-[rgba(201,169,110,0.06)] sm:flex">
          <span className="font-['Bebas_Neue'] text-[10px] tracking-[0.06em] text-[var(--text-faint)]">
            #{t.id}
          </span>
        </div>

        {/* ── Info (shared) ── */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-['Bebas_Neue'] text-[15px] tracking-[0.05em] text-[var(--damage-cream)]">
              {t.descripcion || "Sin descripción"}
            </span>
            {t.nombre_cliente && (
              <span className="inline-flex shrink-0 items-center gap-1 font-['Barlow'] text-[11px] text-[var(--text-faint)]">
                <IconUser /> {t.nombre_cliente}
              </span>
            )}
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className="font-['Barlow'] text-[10px] text-[var(--text-faint)]">{nProd} prod.</span>
            <span className="text-[var(--text-faint)]">·</span>
            <span className="font-['Barlow'] text-[10px] text-[var(--text-faint)]">
              {new Date(t.created_at).toLocaleDateString("es-BO")}
            </span>
            {t.fecha_entrega && (
              <>
                <span className="text-[var(--text-faint)]">·</span>
                <span className="inline-flex items-center gap-1 font-['Barlow'] text-[10px] text-[var(--text-faint)]">
                  <IconCalendar /> {fmtDate(t.fecha_entrega)}
                </span>
              </>
            )}
          </div>

          {!isPaid && total > 0 && (
            <div className="mt-1.5 flex items-center gap-1.5">
              <div className="flex-1"><ProgressBar pct={p} /></div>
              <span className="shrink-0 font-['Bebas_Neue'] text-[10px] text-[var(--text-faint)]">{p}%</span>
            </div>
          )}
        </div>

        {/* ── Right column: total + chip + saldo — desktop ── */}
        <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
          <span className="font-['Bebas_Neue'] text-[17px] tracking-[0.06em] text-[var(--damage-sand)] tabular-nums whitespace-nowrap">
            {fmt(total)}
          </span>
          <EstadoChip isPaid={isPaid} />
          {!isPaid && saldo > 0 && (
            <span className="font-['Barlow'] text-[9px] tracking-[0.03em] text-[var(--text-faint)] tabular-nums">
              Saldo {fmt(saldo)}
            </span>
          )}
        </div>

        {/* ── Chip + saldo — mobile ── */}
        <div className="flex items-center justify-between sm:hidden">
          <EstadoChip isPaid={isPaid} />
          {!isPaid && saldo > 0 && (
            <span className="font-['Barlow'] text-[10px] text-[var(--text-faint)] tabular-nums">
              Saldo {fmt(saldo)}
            </span>
          )}
        </div>
      </div>

      {/* ── Actions — desktop (hover reveal) ── */}
      <div
        className="hidden shrink-0 items-center gap-1 px-2 opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:flex"
        onClick={e => e.stopPropagation()}
      >
        {!isPaid && (
          <button
            title="Pago"
            onClick={onPago}
            className="p-1.5 rounded-sm bg-[rgba(74,168,112,0.08)] border border-[rgba(74,168,112,0.2)] text-[#4aa870] hover:bg-[rgba(74,168,112,0.15)] transition"
          >
            <IconCreditCard />
          </button>
        )}
        <button
          title="Editar"
          onClick={onEdit}
          className="p-1.5 rounded-sm bg-transparent border border-transparent text-[var(--damage-sand-dk)] hover:text-[var(--damage-sand)] hover:border-[var(--damage-border-md)] transition"
        >
          <IconEdit />
        </button>
        <button
          title="Eliminar"
          onClick={onDelete}
          className="p-1.5 rounded-sm bg-[rgba(192,80,74,0.08)] border border-[rgba(192,80,74,0.2)] text-[#c0504a] hover:bg-[rgba(192,80,74,0.15)] transition"
        >
          <IconTrash />
        </button>
      </div>
    </div>
  );
}

/* ════ TRABAJOS TAB ══════════════════════════════════════════ */
export default function TrabajosTab({ productos, onStatsChange }: {
  productos: ProductoWithImagenes[]; onStatsChange?: (n: number) => void;
}) {
  const { toasts, push: toast } = useToast();
  const [trabajos,     setTrabajos]     = useState<TrabajoWithRelaciones[]>([]);
  const [loading,      setLoading]      = useState(false);
  const [query,        setQuery]        = useState("");
  const [filterPagado, setFilterPagado] = useState<"" | "pendiente" | "pagado">("");
  const [page,         setPage]         = useState(1);
  const [showForm,     setShowForm]     = useState<"new" | TrabajoWithRelaciones | null>(null);
  const [detail,       setDetail]       = useState<TrabajoWithRelaciones | null>(null);
  const [pagoFor,      setPagoFor]      = useState<TrabajoWithRelaciones | null>(null);
  const [confirmDel,   setConfirmDel]   = useState<{ id: number } | null>(null);
  const [deleting,     setDeleting]     = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiService.getTrabajos();
      setTrabajos(data);
      onStatsChange?.(data.filter(t => !t.pagado_completo).length);
    } catch { (toast as ToastFn)("Error al cargar trabajos", "err"); }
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
    setDetail(prev  => prev?.id === t.id ? t : prev);
    setPagoFor(prev => prev?.id === t.id ? t : prev);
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
      setDetail(prev  => prev?.id === confirmDel.id ? null : prev);
      setPagoFor(prev => prev?.id === confirmDel.id ? null : prev);
      (toast as ToastFn)("Trabajo eliminado");
      setConfirmDel(null);
    } catch (err) { (toast as ToastFn)((err as Error).message, "err"); }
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
  const totalPend = trabajos
    .filter(t => !t.pagado_completo)
    .reduce((s, t) => s + Number(t.saldo ?? Math.max(0, (t.total_final ?? 0) - (t.pagado ?? 0))), 0);

  return (
    <div>
      <ToastContainer toasts={toasts} />

      {/* ── Página de formulario (reemplaza modal) ── */}
      {showForm !== null && (
        <TrabajoFormPage
          trabajo={showForm === "new" ? undefined : showForm}
          productos={productos}
          toast={toast as ToastFn}
          onClose={() => setShowForm(null)}
          onSaved={t => { upsert(t); setShowForm(null); setPage(1); }}
        />
      )}

      {/* ── Página de pago (reemplaza modal) ── */}
      {pagoFor && !showForm && (
        <PagoPage
          trabajo={pagoFor}
          toast={toast as ToastFn}
          onClose={() => setPagoFor(null)}
          onPaid={t => { upsert(t); setPagoFor(null); }}
        />
      )}

      {/* ── Página de detalle (reemplaza modal) ── */}
      {detail && !showForm && !pagoFor && (
        <TrabajoDetallePage
          trabajo={detail}
          toast={toast as ToastFn}
          onClose={() => setDetail(null)}
          onEdit={() => { setShowForm(detail); setDetail(null); }}
          onPago={() => { setPagoFor(detail); setDetail(null); }}
        />
      )}

      {/* ── Confirm dialog ── */}
      {confirmDel && !showForm && !pagoFor && !detail && (
        <ConfirmDialog
          mensaje="¿Eliminar este trabajo, sus productos y pagos? Esta acción no se puede deshacer."
          onConfirm={handleDelete}
          onCancel={() => setConfirmDel(null)}
          loading={deleting}
        />
      )}

      {/* ── Listado principal (oculto cuando hay una página activa) ── */}
      {!showForm && !pagoFor && !detail && (
        <>
          {/* ── Header ── */}
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1" style={{ flexBasis: 180 }}>
          <h2 className="font-['Bebas_Neue'] text-2xl tracking-[0.08em] text-[var(--damage-cream)] leading-none m-0">
            Trabajos · Pedidos
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="font-['Barlow'] text-xs text-[var(--text-faint)]">
              {filtered.length} trabajo{filtered.length !== 1 ? "s" : ""}
            </span>
            {totalPend > 0 && (
              <>
                <span className="text-[var(--text-faint)]">·</span>
                <span className="inline-flex items-center gap-1.5 font-['Barlow'] text-xs font-semibold text-[var(--damage-sand)] bg-[rgba(201,169,110,0.08)] border border-[rgba(201,169,110,0.2)] rounded-sm px-2 py-0.5">
                  <IconDot /> {fmt(totalPend)} pendiente
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {/* Filter select */}
          <div className="relative flex-1 sm:flex-none">
            <select
              value={filterPagado}
              onChange={e => { setFilterPagado(e.target.value as "" | "pendiente" | "pagado"); setPage(1); }}
              className="w-full sm:w-auto appearance-none border border-[var(--damage-border-md)] rounded-sm py-2 pl-3 pr-8 text-xs font-semibold focus:border-[var(--damage-sand)] outline-none transition-colors"
              style={{ background: "var(--bg-carbon)", color: "var(--text-main)" }}
            >
              <option value="">Todos</option>
              <option value="pendiente">Pendientes</option>
              <option value="pagado">Cancelados</option>
            </select>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--damage-sand-dk)] pointer-events-none">
              <IconChevDown />
            </span>
          </div>

          {/* New button */}
          <button
            onClick={() => setShowForm("new")}
            className="flex flex-1 sm:flex-none items-center justify-center gap-1.5 px-4 py-2 bg-[var(--damage-sand)] text-[var(--damage-black)] font-['Bebas_Neue'] text-base tracking-[0.1em] rounded-sm border-none cursor-pointer transition-colors hover:bg-[var(--damage-sand-lt)]"
          >
            <IconPlus /> Nuevo
          </button>
        </div>
      </div>

      {/* ── Search ── */}
      <SearchBar value={query} onChange={v => { setQuery(v); setPage(1); }} placeholder="Buscar por descripción, cliente o #ID…" />

      {/* ── List ── */}
      {loading ? (
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-[76px] rounded-sm border border-[var(--damage-border)] bg-gradient-to-r from-[rgba(201,169,110,0.03)] via-[rgba(201,169,110,0.08)] to-[rgba(201,169,110,0.03)] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="mb-4 flex flex-col gap-1">
          {paginated.map(t => (
            <TrabajoCard
              key={t.id}
              t={t}
              onDetail={() => setDetail(t)}
              onEdit={() => setShowForm(t)}
              onPago={() => setPagoFor(t)}
              onDelete={() => setConfirmDel({ id: t.id })}
            />
          ))}
          {!loading && filtered.length === 0 && (
            <EmptyState title="No hay trabajos aún" action="Nuevo trabajo" onAction={() => setShowForm("new")} />
          )}
        </div>
      )}

      <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </>
      )}
    </div>
  );
}