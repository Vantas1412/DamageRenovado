// src/pages/admin/dashboard/Dashboard.tsx
import type { ProductoWithImagenes, TrabajoWithRelaciones, CotizacionWithRelaciones } from "../../../types/types";

interface Props {
  productos: ProductoWithImagenes[];
  trabajos: TrabajoWithRelaciones[];
  cotizaciones: CotizacionWithRelaciones[];
  onNavigate: (tab: "productos" | "cotizaciones" | "trabajos") => void;
}

function fmt(n: number) { return `Bs. ${n.toFixed(2)}`; }

export default function Dashboard({ productos, trabajos, cotizaciones, onNavigate }: Props) {
  const totalCobrado   = trabajos.reduce((s, t) => s + (t.pagado ?? 0), 0);
  const totalPendiente = trabajos.reduce((s, t) => s + ((t.total_final ?? 0) - (t.pagado ?? 0)), 0);
  const cotsPendientes = cotizaciones.filter(c => c.estado === "pendiente").length;
  const trabajosActivos = trabajos.filter(t => !t.pagado_completo).length;

  const kpis = [
    { icon: "📦", label: "Productos", value: productos.length, color: "orange", tab: "productos" as const },
    { icon: "◻",  label: "Cotizaciones", value: cotizaciones.length, color: "blue", tab: "cotizaciones" as const },
    { icon: "◇",  label: "Trabajos activos", value: trabajosActivos, color: "green", tab: "trabajos" as const },
    { icon: "💰", label: "Cobrado", value: fmt(totalCobrado), color: "yellow" },
  ];

  const recentTrabajos = [...trabajos]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const recentCots = [...cotizaciones]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpis.map((k, i) => {
          const colorClasses = {
            orange: "border-orange-500/10 bg-orange-50/5 text-orange-500",
            blue:   "border-blue-500/10 bg-blue-50/5 text-blue-500",
            green:  "border-green-500/10 bg-green-50/5 text-green-500",
            yellow: "border-yellow-500/10 bg-yellow-50/5 text-yellow-500",
          }[k.color];

          return (
            <div
              key={i}
              onClick={() => k.tab && onNavigate(k.tab)}
              className={`border rounded-xl p-4 flex flex-col gap-1 transition hover:shadow-md ${
                k.tab ? "cursor-pointer" : "cursor-default"
              } ${colorClasses}`}
            >
              <div className="text-2xl">{k.icon}</div>
              <div className="text-2xl font-hand font-bold text-white">{k.value}</div>
              <div className="text-xs font-semibold uppercase tracking-wide opacity-80">{k.label}</div>
            </div>
          );
        })}
      </div>

      {/* Alerts */}
      {(cotsPendientes > 0 || totalPendiente > 0) && (
        <div className="flex flex-col gap-2">
          {cotsPendientes > 0 && (
            <AlertBanner
              color="blue"
              icon="◻"
              message={`${cotsPendientes} cotización${cotsPendientes !== 1 ? "es" : ""} esperando respuesta`}
              action="Ver cotizaciones"
              onAction={() => onNavigate("cotizaciones")}
            />
          )}
          {totalPendiente > 0 && (
            <AlertBanner
              color="yellow"
              icon="💵"
              message={`${fmt(totalPendiente)} pendiente de cobro en trabajos activos`}
              action="Ver trabajos"
              onAction={() => onNavigate("trabajos")}
            />
          )}
        </div>
      )}

      {/* Two columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Últimos trabajos */}
        <div className="bg-gray-800/80 border border-gray-700 rounded-xl overflow-hidden">
          <div className="flex justify-between items-center px-5 py-3 border-b border-gray-700">
            <span className="text-lg font-hand font-bold">Últimos trabajos</span>
            <button
              onClick={() => onNavigate("trabajos")}
              className="text-xs text-gray-400 hover:text-white transition"
            >
              Ver todos →
            </button>
          </div>
          {recentTrabajos.length === 0 ? (
            <div className="py-8 text-center text-gray-500 text-sm">Sin trabajos aún</div>
          ) : (
            recentTrabajos.map(t => (
              <div
                key={t.id}
                className="flex items-center justify-between px-5 py-3 border-b border-gray-700 last:border-b-0 gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">
                    {t.descripcion || `Trabajo #${t.id}`}
                  </div>
                  <div className="text-xs text-gray-400">
                    {fmt(t.total_final ?? 0)} · {t.pagado_completo ? "✓ Pagado" : `Saldo ${fmt(t.saldo ?? 0)}`}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    t.pagado_completo
                      ? "bg-green-500/10 text-green-400"
                      : "bg-yellow-500/10 text-yellow-400"
                  }`}
                >
                  {t.pagado_completo ? "Pagado" : "Pendiente"}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Últimas cotizaciones */}
        <div className="bg-gray-800/80 border border-gray-700 rounded-xl overflow-hidden">
          <div className="flex justify-between items-center px-5 py-3 border-b border-gray-700">
            <span className="text-lg font-hand font-bold">Últimas cotizaciones</span>
            <button
              onClick={() => onNavigate("cotizaciones")}
              className="text-xs text-gray-400 hover:text-white transition"
            >
              Ver todas →
            </button>
          </div>
          {recentCots.length === 0 ? (
            <div className="py-8 text-center text-gray-500 text-sm">Sin cotizaciones aún</div>
          ) : (
            recentCots.map(c => (
              <div
                key={c.id}
                className="flex items-center justify-between px-5 py-3 border-b border-gray-700 last:border-b-0 gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">{c.cliente}</div>
                  <div className="text-xs text-gray-400">
                    {fmt(c.total ?? 0)} · #{c.id}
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

function EstadoChip({ estado }: { estado: "pendiente" | "aprobada" | "rechazada" | "convertida" }) {
  const colorMap = {
    pendiente: "bg-yellow-500/10 text-yellow-400",
    aprobada:  "bg-green-500/10 text-green-400",
    rechazada: "bg-red-500/10 text-red-400",
    convertida:"bg-blue-500/10 text-blue-400",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colorMap[estado]}`}>
      {estado}
    </span>
  );
}

function AlertBanner({ color, icon, message, action, onAction }: {
  color: "blue" | "yellow";
  icon: string;
  message: string;
  action: string;
  onAction: () => void;
}) {
  const styles = {
    blue:   { bg: "rgba(37,99,235,0.08)", border: "rgba(37,99,235,0.25)", text: "#2563eb" },
    yellow: { bg: "rgba(202,138,4,0.08)", border: "rgba(202,138,4,0.25)", text: "#ca8a04" },
  }[color];

  return (
    <div
      className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm"
      style={{ backgroundColor: styles.bg, border: `1.5px solid ${styles.border}` }}
    >
      <span className="text-lg">{icon}</span>
      <span className="flex-1 font-semibold text-white">{message}</span>
      <button
        onClick={onAction}
        className="px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition hover:opacity-80"
        style={{ border: `1.5px solid ${styles.text}`, color: styles.text }}
      >
        {action}
      </button>
    </div>
  );
}