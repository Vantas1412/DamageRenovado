// src/pages/admin/dashboard/Dashboard.tsx
import type {
  ProductoWithImagenes,
  TrabajoWithRelaciones,
  CotizacionWithRelaciones,
} from "../../../types/types";

interface Props {
  productos: ProductoWithImagenes[];
  trabajos: TrabajoWithRelaciones[];
  cotizaciones: CotizacionWithRelaciones[];
  onNavigate: (tab: "productos" | "cotizaciones" | "trabajos") => void;
}

/* ─── Helpers ─────────────────────────────────────────────── */
function fmt(n: number) {
  return `Bs. ${n.toFixed(2)}`;
}

/* ─── Iconos SVG minimalistas ─────────────────────────────── */
const IconBox = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

const IconFileText = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);

const IconClipboard = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/>
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
  </svg>
);

const IconDollarSign = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="2" x2="12" y2="22"/>
    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
  </svg>
);

const IconAlertTriangle = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const IconInfo = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/>
    <line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
);

const IconArrowRight = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

/* ─── Dashboard ───────────────────────────────────────────── */
export default function Dashboard({
  productos,
  trabajos,
  cotizaciones,
  onNavigate,
}: Props) {
  const totalCobrado = trabajos.reduce((s, t) => s + (t.pagado ?? 0), 0);
  const totalPendiente = trabajos.reduce(
    (s, t) => s + ((t.total_final ?? 0) - (t.pagado ?? 0)),
    0
  );
  const cotsPendientes = cotizaciones.filter(
    (c) => c.estado === "pendiente"
  ).length;
  const trabajosActivos = trabajos.filter((t) => !t.pagado_completo).length;

  const kpis = [
    {
      icon: <IconBox />,
      label: "Productos",
      value: productos.length,
      tab: "productos" as const,
      color: "var(--damage-sand)",
    },
    {
      icon: <IconFileText />,
      label: "Cotizaciones",
      value: cotizaciones.length,
      tab: "cotizaciones" as const,
      color: "#60a5fa",
    },
    {
      icon: <IconClipboard />,
      label: "Trabajos activos",
      value: trabajosActivos,
      tab: "trabajos" as const,
      color: "#4aa870",
    },
    {
      icon: <IconDollarSign />,
      label: "Cobrado",
      value: fmt(totalCobrado),
      color: "#f59e0b",
    },
  ];

  const recentTrabajos = [...trabajos]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 5);

  const recentCots = [...cotizaciones]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <button
            key={i}
            onClick={() => kpi.tab && onNavigate(kpi.tab)}
            disabled={!kpi.tab}
            className={`flex flex-col gap-2 p-4 rounded-sm border border-[var(--damage-border)] bg-[var(--damage-carbon)] text-left transition-all hover:border-[var(--damage-border-md)] hover:bg-[#1e1e18] ${
              kpi.tab ? "cursor-pointer" : "cursor-default"
            }`}
          >
            <div className="text-2xl" style={{ color: kpi.color }}>
              {kpi.icon}
            </div>
            <div className="font-['Bebas_Neue'] text-2xl tracking-[0.06em] text-[var(--damage-cream)]">
              {kpi.value}
            </div>
            <div className="font-['Barlow'] text-[10px] font-bold tracking-[0.15em] uppercase text-[var(--text-muted)]">
              {kpi.label}
            </div>
          </button>
        ))}
      </div>

      {/* Alertas */}
      {(cotsPendientes > 0 || totalPendiente > 0) && (
        <div className="flex flex-col gap-2">
          {cotsPendientes > 0 && (
            <AlertBanner
              color="blue"
              icon={<IconInfo />}
              message={`${cotsPendientes} cotización${cotsPendientes !== 1 ? "es" : ""} esperando respuesta`}
              action="Ver cotizaciones"
              onAction={() => onNavigate("cotizaciones")}
            />
          )}
          {totalPendiente > 0 && (
            <AlertBanner
              color="yellow"
              icon={<IconAlertTriangle />}
              message={`${fmt(totalPendiente)} pendiente de cobro en trabajos activos`}
              action="Ver trabajos"
              onAction={() => onNavigate("trabajos")}
            />
          )}
        </div>
      )}

      {/* Columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Últimos trabajos */}
        <div className="border border-[var(--damage-border)] bg-[var(--damage-carbon)] rounded-sm overflow-hidden">
          <div className="flex justify-between items-center px-5 py-3 border-b border-[var(--damage-border)]">
            <h3 className="font-['Bebas_Neue'] text-lg tracking-[0.08em] text-[var(--damage-cream)]">
              Últimos trabajos
            </h3>
            <button
              onClick={() => onNavigate("trabajos")}
              className="inline-flex items-center gap-1 font-['Barlow'] text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-faint)] hover:text-[var(--damage-sand)] transition-colors"
            >
              Ver todos <IconArrowRight />
            </button>
          </div>
          {recentTrabajos.length === 0 ? (
            <div className="py-10 text-center font-['Barlow'] text-sm text-[var(--text-faint)]">
              Sin trabajos aún
            </div>
          ) : (
            recentTrabajos.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between px-5 py-3 border-b border-[var(--damage-border)] last:border-b-0 gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-['Barlow'] text-sm font-semibold text-[var(--damage-cream)] truncate">
                    {t.descripcion || `Trabajo #${t.id}`}
                  </div>
                  <div className="font-['Barlow'] text-xs text-[var(--text-faint)] mt-0.5">
                    {fmt(t.total_final ?? 0)} ·{" "}
                    {t.pagado_completo
                      ? "✓ Pagado"
                      : `Saldo ${fmt(t.saldo ?? 0)}`}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm font-['Barlow'] text-[9px] font-bold uppercase tracking-[0.12em] ${
                    t.pagado_completo
                      ? "text-[#4aa870] bg-[rgba(74,168,112,0.10)] border border-[rgba(74,168,112,0.25)]"
                      : "text-[var(--damage-sand)] bg-[rgba(201,169,110,0.10)] border border-[rgba(201,169,110,0.25)]"
                  }`}
                >
                  {t.pagado_completo ? "Cancelado" : "Pendiente"}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Últimas cotizaciones */}
        <div className="border border-[var(--damage-border)] bg-[var(--damage-carbon)] rounded-sm overflow-hidden">
          <div className="flex justify-between items-center px-5 py-3 border-b border-[var(--damage-border)]">
            <h3 className="font-['Bebas_Neue'] text-lg tracking-[0.08em] text-[var(--damage-cream)]">
              Últimas cotizaciones
            </h3>
            <button
              onClick={() => onNavigate("cotizaciones")}
              className="inline-flex items-center gap-1 font-['Barlow'] text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-faint)] hover:text-[var(--damage-sand)] transition-colors"
            >
              Ver todas <IconArrowRight />
            </button>
          </div>
          {recentCots.length === 0 ? (
            <div className="py-10 text-center font-['Barlow'] text-sm text-[var(--text-faint)]">
              Sin cotizaciones aún
            </div>
          ) : (
            recentCots.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between px-5 py-3 border-b border-[var(--damage-border)] last:border-b-0 gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-['Barlow'] text-sm font-semibold text-[var(--damage-cream)] truncate">
                    {c.cliente || `Cotización #${c.id}`}
                  </div>
                  <div className="font-['Barlow'] text-xs text-[var(--text-faint)] mt-0.5">
                    {fmt(c.total ?? 0)} · {new Date(c.created_at).toLocaleDateString("es-BO")}
                  </div>
                </div>
                <EstadoChip estado={c.estado} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── EstadoChip ─────────────────────────────────────────── */
function EstadoChip({
  estado,
}: {
  estado: "pendiente" | "aprobada" | "rechazada" | "convertida";
}) {
  const map: Record<string, string> = {
    pendiente:
      "text-[var(--damage-sand)] bg-[rgba(201,169,110,0.10)] border-[rgba(201,169,110,0.25)]",
    aprobada:
      "text-[#4aa870] bg-[rgba(74,168,112,0.10)] border-[rgba(74,168,112,0.25)]",
    rechazada:
      "text-[#c0504a] bg-[rgba(192,80,74,0.10)] border-[rgba(192,80,74,0.25)]",
    convertida:
      "text-[#60a5fa] bg-[rgba(96,165,250,0.10)] border-[rgba(96,165,250,0.25)]",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-sm font-['Barlow'] text-[9px] font-bold uppercase tracking-[0.12em] border ${map[estado]}`}
    >
      {estado}
    </span>
  );
}

/* ─── AlertBanner ────────────────────────────────────────── */
function AlertBanner({
  color,
  icon,
  message,
  action,
  onAction,
}: {
  color: "blue" | "yellow";
  icon: React.ReactNode;
  message: string;
  action: string;
  onAction: () => void;
}) {
  const styles = {
    blue: {
      bg: "rgba(37,99,235,0.08)",
      border: "rgba(37,99,235,0.25)",
      text: "#60a5fa",
    },
    yellow: {
      bg: "rgba(202,138,4,0.08)",
      border: "rgba(202,138,4,0.25)",
      text: "#f59e0b",
    },
  }[color];

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-sm border font-['Barlow'] text-sm"
      style={{
        backgroundColor: styles.bg,
        borderColor: styles.border,
      }}
    >
      <span className="text-lg shrink-0" style={{ color: styles.text }}>
        {icon}
      </span>
      <span className="flex-1 font-semibold text-[var(--damage-cream)]">
        {message}
      </span>
      <button
        onClick={onAction}
        className="px-3 py-1 rounded-sm font-['Barlow'] text-[10px] font-bold uppercase tracking-[0.1em] transition-colors hover:opacity-80 shrink-0"
        style={{
          border: `1.5px solid ${styles.text}`,
          color: styles.text,
        }}
      >
        {action}
      </button>
    </div>
  );
}