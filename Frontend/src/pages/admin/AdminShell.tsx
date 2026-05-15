// src/pages/admin/AdminShell.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DamageLogo, { DamageWordmark } from "../../components/DamageLogo";
import { ThemeToggle } from "../../context/ThemeContext";

export type AdminTab = "dashboard" | "productos" | "categorias" | "cotizaciones" | "trabajos";

interface NavItem {
  id: AdminTab;
  icon: () => JSX.Element;
  label: string;
  badge?: number;
}

interface Props {
  activeTab: AdminTab;
  onTab: (t: AdminTab) => void;
  stats: {
    productos: number;
    categorias: number;
    subcategorias: number;
    cotizaciones: number;
    trabajos: number;
  };
  badge?: number;
  children: React.ReactNode;
}

/* ─── Iconos SVG ───────────────────────────────────────────── */
const IconGrid = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
  </svg>
);
const IconBox = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);
const IconTag = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
    <line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);
const IconFileText = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
);
const IconClipboard = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/>
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
  </svg>
);
const IconExternalLink = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);
const IconLogOut = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const IconMenu = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);
const IconFilePdf = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="9" y1="15" x2="15" y2="15"/>
  </svg>
);

/* ─── Componente ───────────────────────────────────────────── */
export default function AdminShell({ activeTab, onTab, stats, badge, children }: Props) {
  const { logout } = useAuth();
  const navigate   = useNavigate();
  const [open, setOpen] = useState(false);

  const navItems: NavItem[] = [
    { id: "dashboard",    icon: IconGrid,      label: "Dashboard" },
    { id: "productos",    icon: IconBox,       label: "Productos" },
    { id: "categorias",   icon: IconTag,       label: "Categorías" },
    { id: "cotizaciones", icon: IconFileText,  label: "Cotizaciones", badge },
    { id: "trabajos",     icon: IconClipboard, label: "Trabajos · Pedidos" },
  ];

  const go = (tab: AdminTab) => { onTab(tab); setOpen(false); };

  const tabTitles: Record<AdminTab, string> = {
    dashboard:    "Panel general",
    productos:    "Catálogo de productos",
    categorias:   "Categorías y subcategorías",
    cotizaciones: "Cotizaciones",
    trabajos:     "Trabajos · Pedidos",
  };

  return (
    <div className="flex h-screen bg-[var(--damage-black)] text-[var(--damage-cream)] overflow-hidden">
      {/* Overlay móvil */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ─── Sidebar ─────────────────────────────────────── */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-[240px] flex flex-col
          bg-[var(--damage-carbon)] border-r border-[var(--damage-border)]
          transition-transform duration-300 ease-in-out
          -translate-x-full
          ${open ? "translate-x-0" : ""}
          lg:relative lg:z-auto lg:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-[18px] border-b border-[var(--damage-border)] shrink-0">
          <DamageLogo size={38} />
          <div className="flex-1 min-w-0 flex flex-col gap-0.5">
            <DamageWordmark height={18} />
            <div className="font-['Barlow'] text-[9px] font-semibold tracking-[0.16em] uppercase text-[var(--damage-sand-dk)]">
              Sublimación · Bolivia
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* Navegación */}
        <nav className="flex-1 overflow-y-auto p-3 flex flex-col gap-0.5">
          <span className="font-['Barlow'] text-[9px] font-bold tracking-[0.22em] uppercase text-[var(--damage-sand-dk)] opacity-50 px-2 mb-2 mt-1">
            Principal
          </span>

          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`
                  flex items-center gap-2.5 w-full px-3 py-2.5 rounded-none
                  font-['Barlow'] text-xs font-semibold tracking-[0.05em]
                  border-l-2 transition-colors
                  ${isActive
                    ? "text-[var(--damage-sand)] border-l-[var(--damage-sand)] bg-[rgba(201,169,110,0.08)]"
                    : "text-[var(--text-faint)] border-l-transparent hover:text-[var(--damage-cream)] hover:bg-[var(--damage-border)]"
                  }
                `}
              >
                <span className={`shrink-0 flex items-center ${isActive ? "text-[var(--damage-sand)]" : "text-[rgba(201,169,110,0.3)]"}`}>
                  <item.icon />
                </span>
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge != null && item.badge > 0 && (
                  <span className="min-w-[18px] h-[18px] inline-flex items-center justify-center bg-[var(--damage-sand)] text-[var(--damage-black)] font-['Bebas_Neue'] text-[11px] tracking-[0.06em] rounded-sm px-1">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <span className="font-['Barlow'] text-[9px] font-bold tracking-[0.22em] uppercase text-[var(--damage-sand-dk)] opacity-50 px-2 mt-4 mb-2">
            Herramientas
          </span>

          <button
            onClick={() => { navigate("/"); setOpen(false); }}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 font-['Barlow'] text-xs font-semibold tracking-[0.05em] text-[var(--text-faint)] border-l-2 border-transparent hover:text-[var(--damage-cream)] hover:bg-[var(--damage-border)] transition-colors"
          >
            <span className="shrink-0 flex items-center text-[rgba(201,169,110,0.3)]">
              <IconExternalLink />
            </span>
            <span className="flex-1 text-left">Ver sitio</span>
          </button>
        </nav>

        {/* Stats */}
        <div className="flex border-t border-[var(--damage-border)] bg-[rgba(0,0,0,0.2)] shrink-0">
          {[
            { n: stats.productos,    l: "Prods."  },
            { n: stats.categorias,   l: "Cats."   },
            { n: stats.cotizaciones, l: "Cots."   },
            { n: stats.trabajos,     l: "Trab."   },
          ].map(({ n, l }) => (
            <div key={l} className="flex-1 flex flex-col items-center py-2.5 px-1 border-r border-[var(--damage-border)] last:border-r-0">
              <span className="font-['Bebas_Neue'] text-xl tracking-[0.06em] text-[var(--damage-sand)] leading-none">
                {n}
              </span>
              <span className="font-['Barlow'] text-[8px] font-bold tracking-[0.16em] uppercase text-[var(--damage-sand-dk)] opacity-50 mt-0.5">
                {l}
              </span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-2.5 border-t border-[var(--damage-border)] shrink-0">
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="flex items-center gap-2 w-full px-3 py-2 font-['Barlow'] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-faint)] hover:text-[#c0504a] hover:bg-[rgba(192,80,74,0.08)] rounded-sm transition-colors"
          >
            <IconLogOut />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* ─── Main ────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <div className="flex items-center gap-3 h-[52px] px-5 bg-[var(--damage-carbon)] border-b border-[var(--damage-border)] shrink-0">
          <button
            className="lg:hidden flex items-center p-1 text-[var(--damage-sand-dk)] hover:text-[var(--damage-sand)] transition-colors"
            onClick={() => setOpen(v => !v)}
            aria-label="Menú"
          >
            <IconMenu />
          </button>

          <span className="flex-1 font-['Bebas_Neue'] text-[17px] tracking-[0.1em] text-[var(--damage-cream)]">
            {tabTitles[activeTab]}
          </span>

        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto p-6 lg:px-8 lg:py-7 bg-[var(--damage-black)]">
          {children}
        </div>
      </main>
    </div>
  );
}
