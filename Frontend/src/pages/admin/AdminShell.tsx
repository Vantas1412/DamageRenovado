// src/pages/admin/AdminShell.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export type AdminTab = "dashboard" | "productos" | "cotizaciones" | "trabajos";

interface NavItem {
  id: AdminTab;
  icon: () => JSX.Element;
  label: string;
  badge?: number;
}

interface Props {
  activeTab: AdminTab;
  onTab: (t: AdminTab) => void;
  stats: { productos: number; categorias: number; cotizaciones: number; trabajos: number };
  badge?: number;
}

/* ─── SVG Icons ─────────────────────────────────────────────── */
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

/* ─── Component ─────────────────────────────────────────────── */
export default function AdminShell({
  activeTab, onTab, stats, badge, children,
}: Props & { children: React.ReactNode }) {
  const { logout } = useAuth();
  const navigate   = useNavigate();
  const [open, setOpen] = useState(false);

  const navItems: NavItem[] = [
    { id: "dashboard",    icon: IconGrid,      label: "Dashboard" },
    { id: "productos",    icon: IconBox,       label: "Productos" },
    { id: "cotizaciones", icon: IconFileText,  label: "Cotizaciones", badge },
    { id: "trabajos",     icon: IconClipboard, label: "Trabajos · Pedidos" },
  ];

  const go = (tab: AdminTab) => { onTab(tab); setOpen(false); };

  const tabTitles: Record<AdminTab, string> = {
    dashboard:    "Panel general",
    productos:    "Catálogo de productos",
    cotizaciones: "Cotizaciones",
    trabajos:     "Trabajos · Pedidos",
  };

  return (
    <>
      <style>{`
        /* ── Shell base ── */
        .shell {
          display: flex;
          height: 100vh;
          background: var(--damage-black);
          color: var(--damage-cream);
          overflow: hidden;
        }

        /* ── Mobile overlay ── */
        .shell-overlay {
          position: fixed; inset: 0; z-index: 40;
          background: rgba(0,0,0,0.6);
          display: none;
        }
        @media (max-width: 1023px) {
          .shell-overlay { display: block; }
        }

        /* ── Sidebar ── */
        .sidebar {
          position: fixed; inset-y: 0; left: 0; z-index: 50;
          width: 240px;
          display: flex; flex-direction: column;
          background: var(--damage-carbon);
          border-right: 1px solid var(--damage-border);
          transition: transform 0.28s ease;
        }
        @media (max-width: 1023px) {
          .sidebar { transform: translateX(-100%); }
          .sidebar--open { transform: translateX(0); }
        }
        @media (min-width: 1024px) {
          .sidebar { position: static; z-index: auto; }
        }

        /* Logo area */
        .sidebar-logo {
          display: flex; align-items: center; gap: 12px;
          padding: 18px 20px 16px;
          border-bottom: 1px solid var(--damage-border);
          flex-shrink: 0;
        }
        .logo-img {
          width: 38px; height: 38px;
          object-fit: cover;
          border-radius: 2px;
          border: 1px solid var(--damage-border-md);
          flex-shrink: 0;
        }
        .logo-text {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 20px; letter-spacing: 0.12em;
          color: var(--damage-cream);
          line-height: 1;
        }
        .logo-text em { font-style: italic; color: var(--damage-sand); }
        .logo-sub {
          font-family: 'Barlow', sans-serif;
          font-size: 9px; font-weight: 600;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-top: 2px;
        }

        /* Nav */
        .sidebar-nav {
          flex: 1;
          padding: 16px 12px;
          overflow-y: auto;
          display: flex; flex-direction: column; gap: 2px;
        }
        .nav-section-label {
          font-family: 'Barlow', sans-serif;
          font-size: 9px; font-weight: 700;
          letter-spacing: 0.22em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          opacity: 0.5;
          padding: 0 8px;
          margin: 4px 0 8px;
          display: block;
        }
        .nav-section-label + .nav-section-label,
        .nav-item + .nav-section-label { margin-top: 16px; }

        .nav-item {
          display: flex; align-items: center; gap: 10px;
          width: 100%; padding: 9px 12px;
          background: none; border: none; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.05em;
          color: rgba(240,230,208,0.4);
          border-left: 2px solid transparent;
          text-align: left;
          transition: color 0.15s, border-color 0.15s, background 0.15s;
        }
        .nav-item:hover {
          color: var(--damage-cream);
          background: rgba(201,169,110,0.05);
        }
        .nav-item--active {
          color: var(--damage-sand) !important;
          border-left-color: var(--damage-sand) !important;
          background: rgba(201,169,110,0.08) !important;
        }
        .nav-item-icon {
          color: rgba(201,169,110,0.3);
          flex-shrink: 0;
          display: flex; align-items: center;
        }
        .nav-item--active .nav-item-icon { color: var(--damage-sand); }
        .nav-item:hover .nav-item-icon { color: var(--damage-sand-dk); }
        .nav-item-label { flex: 1; }
        .nav-badge {
          min-width: 18px; height: 18px;
          padding: 0 5px;
          display: inline-flex; align-items: center; justify-content: center;
          background: var(--damage-sand);
          color: var(--damage-black);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 11px; letter-spacing: 0.06em;
          border-radius: 2px;
        }

        /* Stats strip */
        .sidebar-stats {
          display: flex;
          border-top: 1px solid var(--damage-border);
          background: rgba(0,0,0,0.2);
          flex-shrink: 0;
        }
        .stat-item {
          flex: 1;
          display: flex; flex-direction: column; align-items: center;
          padding: 10px 8px;
          border-right: 1px solid var(--damage-border);
        }
        .stat-item:last-child { border-right: none; }
        .stat-n {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 20px; letter-spacing: 0.06em;
          color: var(--damage-sand);
          line-height: 1;
        }
        .stat-l {
          font-family: 'Barlow', sans-serif;
          font-size: 8px; font-weight: 700;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          opacity: 0.5;
          margin-top: 2px;
        }

        /* Footer */
        .sidebar-footer {
          padding: 10px 12px;
          border-top: 1px solid var(--damage-border);
          flex-shrink: 0;
        }
        .logout-btn {
          display: flex; align-items: center; gap: 8px;
          width: 100%; padding: 8px 12px;
          background: none; border: none; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: rgba(240,230,208,0.25);
          transition: color 0.15s, background 0.15s;
          border-radius: 2px;
        }
        .logout-btn:hover {
          color: #c0504a;
          background: rgba(192,80,74,0.08);
        }

        /* ── Main ── */
        .shell-main {
          flex: 1;
          display: flex; flex-direction: column;
          min-width: 0;
          overflow: hidden;
        }

        /* Topbar */
        .topbar {
          display: flex; align-items: center; gap: 12px;
          height: 52px;
          padding: 0 20px;
          background: var(--damage-carbon);
          border-bottom: 1px solid var(--damage-border);
          flex-shrink: 0;
        }
        .topbar-hamburger {
          background: none; border: none; cursor: pointer;
          color: var(--damage-sand-dk);
          display: flex; align-items: center;
          padding: 4px;
          transition: color 0.15s;
        }
        .topbar-hamburger:hover { color: var(--damage-sand); }
        @media (min-width: 1024px) {
          .topbar-hamburger { display: none; }
        }
        .topbar-title {
          flex: 1;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 17px; letter-spacing: 0.1em;
          color: var(--damage-cream);
        }
        .topbar-actions { display: flex; align-items: center; gap: 8px; }
        .topbar-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 7px 12px;
          background: rgba(201,169,110,0.06);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.06em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          transition: color 0.15s, border-color 0.15s, background 0.15s;
        }
        .topbar-btn:hover {
          color: var(--damage-sand);
          border-color: var(--damage-sand);
          background: rgba(201,169,110,0.10);
        }

        /* Page content */
        .shell-content {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: var(--damage-black);
        }
        @media (min-width: 1024px) {
          .shell-content { padding: 28px 32px; }
        }
      `}</style>

      <div className="shell">

        {/* Mobile overlay */}
        {open && (
          <div className="shell-overlay" onClick={() => setOpen(false)} />
        )}

        {/* ── Sidebar ─────────────────────────────────────── */}
        <aside className={`sidebar${open ? " sidebar--open" : ""}`}>

          {/* Logo */}
          <div className="sidebar-logo">
            <img src="/logo.jpeg" alt="Damage logo" className="logo-img" />
            <div>
              <div className="logo-text">D<em>AMAGE</em></div>
              <div className="logo-sub">Sublimación · Bolivia</div>
            </div>
          </div>

          {/* Nav */}
          <nav className="sidebar-nav">
            <span className="nav-section-label">Principal</span>

            {navItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className={`nav-item${isActive ? " nav-item--active" : ""}`}
                >
                  <span className="nav-item-icon"><item.icon /></span>
                  <span className="nav-item-label">{item.label}</span>
                  {item.badge != null && item.badge > 0 && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}

            <span className="nav-section-label">Herramientas</span>

            <button
              onClick={() => { navigate("/"); setOpen(false); }}
              className="nav-item"
            >
              <span className="nav-item-icon"><IconExternalLink /></span>
              <span className="nav-item-label">Ver sitio</span>
            </button>
          </nav>

          {/* Stats */}
          <div className="sidebar-stats">
            {[
              { n: stats.productos,    l: "Prods."  },
              { n: stats.cotizaciones, l: "Cots."   },
              { n: stats.trabajos,     l: "Trab."   },
            ].map(({ n, l }) => (
              <div key={l} className="stat-item">
                <span className="stat-n">{n}</span>
                <span className="stat-l">{l}</span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="sidebar-footer">
            <button
              className="logout-btn"
              onClick={() => { logout(); navigate("/"); }}
            >
              <IconLogOut />
              Cerrar sesión
            </button>
          </div>
        </aside>

        {/* ── Main ────────────────────────────────────────── */}
        <main className="shell-main">

          {/* Topbar */}
          <div className="topbar">
            <button
              className="topbar-hamburger"
              onClick={() => setOpen(v => !v)}
              aria-label="Menú"
            >
              <IconMenu />
            </button>

            <span className="topbar-title">{tabTitles[activeTab]}</span>

            <div className="topbar-actions">
              {activeTab === "productos" && (
                <button
                  className="topbar-btn"
                  onClick={() => navigate("/admin/cotizacion")}
                >
                  <IconFilePdf /> PDF
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="shell-content">
            {children}
          </div>
        </main>
      </div>
    </>
  );
}