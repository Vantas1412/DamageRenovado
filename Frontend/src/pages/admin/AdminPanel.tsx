// src/pages/admin/AdminPanel.tsx
import { useState, useEffect, useCallback } from "react";
import AdminShell, { type AdminTab } from "./AdminShell";
import Dashboard from "./dashboard/Dashboard";
import ProductosTab from "./productos/ProductosTab";
import CotizacionesTab from "./cotizaciones/CotizacionesTab";
import TrabajosTab from "./trabajos/TrabajosTab";
import { apiService } from "../../services/apiService";
import type {
  ProductoWithImagenes,
  TrabajoWithRelaciones,
  CotizacionWithRelaciones,
} from "../../types/types";

export default function AdminPanel() {
  const [tab, setTab] = useState<AdminTab>("dashboard");

  // Shared data — loaded once at the panel level so all tabs share it
  const [productos,    setProductos]    = useState<ProductoWithImagenes[]>([]);
  const [trabajos,     setTrabajos]     = useState<TrabajoWithRelaciones[]>([]);
  const [cotizaciones, setCotizaciones] = useState<CotizacionWithRelaciones[]>([]);
  const [loadedOnce,   setLoadedOnce]   = useState(false);

  // Stats for sidebar
  const [nProductos,    setNProductos]    = useState(0);
  const [nCategorias,   setNCategorias]   = useState(0);
  const [nCotizaciones, setNCotizaciones] = useState(0);
  const [nTrabajos,     setNTrabajos]     = useState(0);
  const [badgeCots,     setBadgeCots]     = useState(0);

  const loadAll = useCallback(async () => {
    try {
      const [prods, trajs, cots] = await Promise.allSettled([
        apiService.getProductos(),
        apiService.getTrabajos(),
        apiService.getCotizaciones(),
      ]);
      if (prods.status === "fulfilled") {
        setProductos(prods.value);
        setNProductos(prods.value.length);
        setNCategorias([...new Set(prods.value.map(p => p.categoria))].length);
      }
      if (trajs.status === "fulfilled") {
        setTrabajos(trajs.value);
        setNTrabajos(trajs.value.length);
      }
      if (cots.status === "fulfilled") {
        setCotizaciones(cots.value);
        setNCotizaciones(cots.value.length);
        setBadgeCots(cots.value.filter(c => c.estado === "pendiente").length);
      }
    } catch {
      /* each tab shows its own error toast */
    } finally {
      setLoadedOnce(true);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Keyboard shortcut: Ctrl/Cmd + 1-4 to switch tabs
  useEffect(() => {
    const tabs: AdminTab[] = ["dashboard", "productos", "cotizaciones", "trabajos"];
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        const n = parseInt(e.key);
        if (n >= 1 && n <= 4) { e.preventDefault(); setTab(tabs[n - 1]); }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <AdminShell
      activeTab={tab}
      onTab={setTab}
      badge={badgeCots}
      stats={{
        productos:    nProductos,
        categorias:   nCategorias,
        cotizaciones: nCotizaciones,
        trabajos:     nTrabajos,
      }}
    >
      {tab === "dashboard" && loadedOnce && (
        <Dashboard
          productos={productos}
          trabajos={trabajos}
          cotizaciones={cotizaciones}
          onNavigate={setTab}
        />
      )}
      {tab === "productos" && (
        <ProductosTab
          onStatsChange={(n, cats) => { setNProductos(n); setNCategorias(cats); }}
        />
      )}
      {tab === "cotizaciones" && (
        <CotizacionesTab
          productos={productos}
          onStatsChange={n => { setNCotizaciones(n); setBadgeCots(n); }}
        />
      )}
      {tab === "trabajos" && (
        <TrabajosTab
          productos={productos}
          onStatsChange={setNTrabajos}
        />
      )}
    </AdminShell>
  );
}