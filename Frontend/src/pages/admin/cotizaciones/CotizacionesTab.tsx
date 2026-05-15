// CotizacionesTab.tsx
import { useState, useEffect, useCallback } from "react";
import type { CotizacionWithRelaciones, ProductoWithImagenes, CotizacionEstado } from "../../../types/types";
import { apiService } from "../../../services/apiService";
import { useToast, ToastContainer, ConfirmDialog, EmptyState, Pagination, SearchBar } from "../../../components/ui";
import { fmt, fmtDate, PAGE_SIZE, S, ESTADOS, ESTADO_STRIP } from "./Cotizacionesutils";
import { CotizacionFormPage, CotizacionDetallePage } from "./CotizacionFormPage";
import { EstadoChip, SelectEl } from "./Cotizacionui";
import { IconPlus, IconEdit, IconTrash, IconCalendar } from "./Cotizacionesicons";

/* ─── CotizacionCard ─────────────────────────────────────── */
function CotizacionCard({ c, onDetail, onEdit, onDelete }: {
  c: CotizacionWithRelaciones;
  onDetail: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const nProd = c.productos?.length ?? 0;
  const strip = ESTADO_STRIP[c.estado] ?? "var(--damage-sand)";

  return (
    <div
      onClick={onDetail}
      className="group flex cursor-pointer overflow-hidden rounded-sm border border-[var(--damage-border)] bg-[var(--damage-carbon)] transition-colors duration-150 hover:border-[var(--damage-border-md)] hover:bg-[var(--damage-charcoal,#1e1e18)]"
    >
      {/* Estado strip */}
      <div className="w-[3px] shrink-0" style={{ background: strip }} />

      {/* Body */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:flex-row sm:items-center sm:gap-4 sm:px-4 sm:py-3">

        {/* Top row mobile: ID + amount + actions */}
        <div className="flex items-center gap-2 sm:hidden">
          {/* ID badge */}
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-[var(--damage-border-md)] bg-[rgba(201,169,110,0.06)]">
            <span className="font-['Bebas_Neue'] text-[10px] tracking-[0.06em] text-[var(--text-faint)]">
              #{c.id}
            </span>
          </div>

          {/* Amount */}
          <span className="ml-auto font-['Bebas_Neue'] text-base tracking-[0.06em] text-[var(--damage-sand)]" style={{ fontVariantNumeric: "tabular-nums" }}>
            {fmt(c.total ?? 0)}
          </span>

          {/* Actions — mobile inline */}
          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
            <button title="Editar" onClick={onEdit} style={S.iconBtn}><IconEdit /></button>
            <button title="Eliminar" onClick={onDelete} style={{ ...S.iconBtn, background: "rgba(192,80,74,0.08)", borderColor: "rgba(192,80,74,0.2)", color: "#c0504a" }}><IconTrash /></button>
          </div>
        </div>

        {/* ID — desktop only */}
        <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[var(--damage-border-md)] bg-[rgba(201,169,110,0.06)] sm:flex">
          <span className="font-['Bebas_Neue'] text-[11px] tracking-[0.06em] text-[var(--text-faint)]">
            #{c.id}
          </span>
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-['Bebas_Neue'] text-base tracking-[0.06em] text-[var(--damage-cream)] sm:text-[16px]">
              {c.cliente}
            </span>
            {c.descripcion && (
              <span className="font-['Barlow'] text-[11px] text-[var(--text-faint)]">
                · {c.descripcion.slice(0, 30)}
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-['Barlow'] text-[11px] text-[var(--text-faint)]">
              {nProd} producto{nProd !== 1 ? "s" : ""}
            </span>
            <span className="text-[var(--text-faint)]">·</span>
            <span className="font-['Barlow'] text-[11px] text-[var(--text-faint)]">
              {new Date(c.created_at).toLocaleDateString("es-BO")}
            </span>
            {c.fecha_entrega && (
              <>
                <span className="text-[var(--text-faint)]">·</span>
                <span className="flex items-center gap-1 font-['Barlow'] text-[11px] text-[var(--text-faint)]">
                  <IconCalendar /> {fmtDate(c.fecha_entrega)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Amount + chip — desktop */}
        <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
          <span className="font-['Bebas_Neue'] text-lg tracking-[0.06em] text-[var(--damage-sand)]" style={{ fontVariantNumeric: "tabular-nums" }}>
            {fmt(c.total ?? 0)}
          </span>
          <EstadoChip estado={c.estado} />
        </div>

        {/* Chip — mobile (below info) */}
        <div className="sm:hidden">
          <EstadoChip estado={c.estado} />
        </div>
      </div>

      {/* Actions — desktop */}
      <div
        className="hidden shrink-0 items-center gap-1 px-2.5 sm:flex"
        onClick={e => e.stopPropagation()}
      >
        <button title="Editar" onClick={onEdit} style={S.iconBtn}><IconEdit /></button>
        <button title="Eliminar" onClick={onDelete} style={{ ...S.iconBtn, background: "rgba(192,80,74,0.08)", borderColor: "rgba(192,80,74,0.2)", color: "#c0504a" }}><IconTrash /></button>
      </div>
    </div>
  );
}

/* ════ MAIN TAB ══════════════════════════════════════════════ */
export default function CotizacionesTab({ productos, onStatsChange }: {
  productos: ProductoWithImagenes[]; onStatsChange?: (n: number) => void;
}) {
  const { toasts, push: toast } = useToast();
  const [cots,         setCots]         = useState<CotizacionWithRelaciones[]>([]);
  const [loading,      setLoading]      = useState(false);
  const [query,        setQuery]        = useState("");
  const [filterEstado, setFilterEstado] = useState<CotizacionEstado | "">("");
  const [page,         setPage]         = useState(1);
  const [showForm,     setShowForm]     = useState<"new" | CotizacionWithRelaciones | null>(null);
  const [detail,       setDetail]       = useState<CotizacionWithRelaciones | null>(null);
  const [confirmDel,   setConfirmDel]   = useState<{ id: number } | null>(null);
  const [deleting,     setDeleting]     = useState(false);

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
      const next   = exists ? prev.map(x => x.id === c.id ? c : x) : [c, ...prev];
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
      <style>{`
        @keyframes dmg-spin     { to { transform: rotate(360deg); } }
        @keyframes dmg-shimmer  { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        @keyframes dmg-fade-up  { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
      `}</style>
      <ToastContainer toasts={toasts} />

      {/* ── Página de formulario (reemplaza modal) ── */}
      {showForm !== null && (
        <CotizacionFormPage
          cotizacion={showForm === "new" ? undefined : showForm}
          productos={productos} toast={toast}
          onClose={() => setShowForm(null)}
          onSaved={c => { upsert(c); setShowForm(null); setPage(1); }}
        />
      )}

      {/* ── Página de detalle (reemplaza modal) ── */}
      {detail && !showForm && (
        <CotizacionDetallePage
          cot={detail} toast={toast}
          onClose={() => setDetail(null)}
          onUpdate={upsert} onConvertir={upsert}
          onEdit={() => { setShowForm(detail); setDetail(null); }}
        />
      )}

      {/* ── Confirm delete ── */}
      {confirmDel && !showForm && !detail && (
        <ConfirmDialog
          mensaje="¿Eliminar esta cotización y sus productos? Esta acción no se puede deshacer."
          onConfirm={handleDelete} onCancel={() => setConfirmDel(null)} loading={deleting}
        />
      )}

      {/* ── Listado principal (oculto cuando hay una página activa) ── */}
      {!showForm && !detail && (
        <>
          {/* ── Header ── */}
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.08em", color: "var(--text-main)", margin: 0, lineHeight: 1 }}>
            Cotizaciones
          </h2>
          <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "var(--text-faint)", marginTop: 6, letterSpacing: "0.04em" }}>
            {filtered.length} cotización{filtered.length !== 1 ? "es" : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
      <SearchBar value={query} onChange={v => { setQuery(v); setPage(1); }} placeholder="Buscar por cliente, descripción o #ID…" />

      {/* ── List ── */}
      {loading ? (
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ height: 72, borderRadius: 2, border: "1px solid var(--damage-border)", background: "linear-gradient(90deg,rgba(201,169,110,0.03) 25%,rgba(201,169,110,0.07) 50%,rgba(201,169,110,0.03) 75%)", backgroundSize: "800px 100%", animation: "dmg-shimmer 1.4s ease-in-out infinite" }} />
          ))}
        </div>
      ) : (
        <div className="mb-4 flex flex-col gap-1">
          {paginated.map(c => (
            <CotizacionCard
              key={c.id}
              c={c}
              onDetail={() => setDetail(c)}
              onEdit={() => setShowForm(c)}
              onDelete={() => setConfirmDel({ id: c.id })}
            />
          ))}
          {!loading && filtered.length === 0 && (
            <EmptyState title="No hay cotizaciones aún" action="Nueva cotización" onAction={() => setShowForm("new")} />
          )}
        </div>
      )}

      <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </>
      )}
    </div>
  );
}