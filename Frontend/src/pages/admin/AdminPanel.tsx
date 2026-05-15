// src/pages/admin/AdminPanel.tsx
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import AdminShell, { type AdminTab } from "./AdminShell";

const VALID_TABS: AdminTab[] = ["dashboard", "productos", "categorias", "cotizaciones", "trabajos"];
function isValidTab(s: string | null): s is AdminTab {
  return VALID_TABS.includes(s as AdminTab);
}

import Dashboard from "./dashboard/Dashboard";
import ProductosTab from "./productos/ProductosTab";
import CategoriasTab from "./categorias/CategoriasTab";
import CotizacionesTab from "./cotizaciones/CotizacionesTab";
import TrabajosTab from "./trabajos/TrabajosTab";
import { apiService } from "../../services/apiService";
import type {
  ProductoWithImagenes,
  TrabajoWithRelaciones,
  CotizacionWithRelaciones,
} from "../../types/types";

export default function AdminPanel() {
  const [searchParams, setSearchParams] = useSearchParams();

  const tabFromUrl = searchParams.get("tab");
  const [tab, setTab] = useState<AdminTab>(
    isValidTab(tabFromUrl) ? tabFromUrl : "dashboard"
  );

  const handleTab = useCallback((t: AdminTab) => {
    setTab(t);
    setSearchParams({ tab: t }, { replace: true });
  }, [setSearchParams]);

  // Sincroniza si la URL cambia externamente (botón atrás)
  useEffect(() => {
    const t = searchParams.get("tab");
    if (isValidTab(t) && t !== tab) setTab(t);
  }, [searchParams]);

  // Shared data
  const [productos,    setProductos]    = useState<ProductoWithImagenes[]>([]);
  const [trabajos,     setTrabajos]     = useState<TrabajoWithRelaciones[]>([]);
  const [cotizaciones, setCotizaciones] = useState<CotizacionWithRelaciones[]>([]);
  const [loadedOnce,   setLoadedOnce]   = useState(false);

  // Stats para sidebar
  const [nProductos,    setNProductos]    = useState(0);
  const [nCategorias,   setNCategorias]   = useState(0);
  const [nSubcategorias, setNSubcategorias] = useState(0);
  const [nCotizaciones, setNCotizaciones] = useState(0);
  const [nTrabajos,     setNTrabajos]     = useState(0);
  const [badgeCots,     setBadgeCots]     = useState(0);

  const loadAll = useCallback(async () => {
    try {
      const [prods, trajs, cots, cats, subs] = await Promise.allSettled([
        apiService.getProductos(),
        apiService.getTrabajos(),
        apiService.getCotizaciones(),
        apiService.getCategorias(),
        apiService.getSubcategorias(),
      ]);
      if (prods.status === "fulfilled") {
        setProductos(prods.value);
        setNProductos(prods.value.length);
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
      if (cats.status === "fulfilled") {
        setNCategorias(cats.value.length);
      }
      if (subs.status === "fulfilled") {
        setNSubcategorias(subs.value.length);
      }
    } catch {
      /* cada tab muestra su propio error */
    } finally {
      setLoadedOnce(true);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Atajos de teclado: Ctrl/Cmd + 1-5
  useEffect(() => {
    const tabs: AdminTab[] = ["dashboard", "productos", "categorias", "cotizaciones", "trabajos"];
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        const n = parseInt(e.key);
        if (n >= 1 && n <= 5) { e.preventDefault(); handleTab(tabs[n - 1]); }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <AdminShell
      activeTab={tab}
      onTab={handleTab}
      badge={badgeCots}
      stats={{
        productos:    nProductos,
        categorias:   nCategorias,
        subcategorias: nSubcategorias,
        cotizaciones: nCotizaciones,
        trabajos:     nTrabajos,
      }}
    >
      {tab === "dashboard" && loadedOnce && (
        <Dashboard
          productos={productos}
          trabajos={trabajos}
          cotizaciones={cotizaciones}
          onNavigate={handleTab}
        />
      )}

      {tab === "productos" && (
        <ProductosTab
          onStatsChange={(n, cats) => { setNProductos(n); setNCategorias(cats); }}
        />
      )}

      {tab === "categorias" && (
        <CategoriasTab
          onStatsChange={(cats, subs) => { setNCategorias(cats); setNSubcategorias(subs); }}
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
