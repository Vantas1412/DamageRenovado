// src/App.tsx
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { AuthContext, useAuth } from "./context/AuthContext";
import Inicio from "./pages/inicio/Inicio";
import Productos from "./pages/productos/Productos";
import Contactos from "./pages/contactos/Contactos";
import Login from "./pages/admin/Login";
import AdminPanel from "./pages/admin/AdminPanel";

export { useAuth } from "./context/AuthContext";

export type Product = {
  id: string; nombre: string; categoria: string;
  precio: number; descripcion: string; imagen?: string;
};

/* ─── CSS Global (inyectado una sola vez) ───────────────────── */
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:ital,wght@0,400;0,600;1,400&display=swap');

  :root {
    --damage-black:   #111109;
    --damage-carbon:  #1a1a14;
    --damage-charcoal:#2a2a20;
    --damage-sand:    #C9A96E;
    --damage-sand-lt: #dfc99a;
    --damage-sand-dk: #9a7a48;
    --damage-cream:   #f0e6d0;
    --damage-muted:   rgba(201, 169, 110, 0.45);
    --damage-border:  rgba(201, 169, 110, 0.15);
    --damage-border-md: rgba(201, 169, 110, 0.3);
  }

  * { box-sizing: border-box; }

  body {
    background-color: var(--damage-black);
    color: var(--damage-cream);
    font-family: 'Barlow', sans-serif;
    margin: 0;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--damage-black); }
  ::-webkit-scrollbar-thumb { background: var(--damage-sand-dk); border-radius: 3px; }

  /* Selección */
  ::selection { background: var(--damage-sand); color: var(--damage-black); }
`;

function GlobalStyles() {
  return <style dangerouslySetInnerHTML={{ __html: globalStyles }} />;
}

/* ─── Route Guard ───────────────────────────────────────────── */
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated)
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

/* ─── Navbar ────────────────────────────────────────────────── */
function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = (path: string) => { navigate(path); setMenuOpen(false); };
  const isActive = (path: string) => location.pathname === path;

  const linkClass = (path: string) =>
    isActive(path)
      ? "nav-link nav-link--active"
      : "nav-link";

  const Links = () => (
    <>
      <button className={linkClass("/")} onClick={() => nav("/")}>Inicio</button>
      <button className={linkClass("/productos")} onClick={() => nav("/productos")}>Productos</button>
      <button className={linkClass("/contacto")} onClick={() => nav("/contacto")}>Contacto</button>
      {!isAuthenticated ? (
        <button className={linkClass("/admin/login")} onClick={() => nav("/admin/login")}>Admin</button>
      ) : (
        <>
          <button className={linkClass("/admin")} onClick={() => nav("/admin")}>Panel</button>
          <button className="nav-link nav-link--danger" onClick={() => { logout(); navigate("/"); }}>
            Salir
          </button>
        </>
      )}
    </>
  );

  return (
    <>
      <style>{`
        .navbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(17, 17, 9, 0.92);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--damage-border);
        }
        .navbar-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          text-decoration: none;
        }
        .brand-logo {
          width: 38px;
          height: 38px;
          border-radius: 4px;
          object-fit: cover;
          border: 1px solid var(--damage-border-md);
        }
        .brand-text {
          display: none;
          flex-direction: column;
          line-height: 1;
        }
        @media (min-width: 480px) { .brand-text { display: flex; } }
        .brand-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 20px;
          letter-spacing: 0.12em;
          color: var(--damage-cream);
        }
        .brand-name span { color: var(--damage-sand); }
        .brand-sub {
          font-family: 'Barlow', sans-serif;
          font-size: 9px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-top: 2px;
        }
        .nav-links {
          display: none;
          align-items: center;
          gap: 4px;
        }
        @media (min-width: 768px) { .nav-links { display: flex; } }
        .nav-link {
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 6px 14px;
          border-radius: 2px;
          color: rgba(201,169,110,0.55);
          transition: color 0.2s, background 0.2s;
        }
        .nav-link:hover {
          color: var(--damage-sand);
          background: rgba(201,169,110,0.07);
        }
        .nav-link--active {
          color: var(--damage-black) !important;
          background: var(--damage-sand) !important;
        }
        .nav-link--danger {
          color: rgba(220,80,60,0.7);
        }
        .nav-link--danger:hover {
          color: #e05040;
          background: rgba(220,80,60,0.08);
        }
        .hamburger {
          display: flex;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          color: var(--damage-sand);
        }
        @media (min-width: 768px) { .hamburger { display: none; } }
        .mobile-drawer {
          overflow: hidden;
          transition: max-height 0.3s ease;
          border-top: 1px solid var(--damage-border);
        }
        .mobile-drawer-inner {
          padding: 12px 1.5rem 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .mobile-drawer .nav-link {
          text-align: left;
          padding: 10px 14px;
        }
      `}</style>

      <nav className="navbar">
        <div className="navbar-inner">
          <button className="brand" onClick={() => nav("/")}>
            <img src="/logo.jpeg" alt="Damage Sublimación" className="brand-logo" />
            <div className="brand-text">
              <span className="brand-name">D<span>AMAGE</span></span>
              <span className="brand-sub">Sublimación · Bolivia</span>
            </div>
          </button>

          <div className="nav-links">
            <Links />
          </div>

          <button
            className="hamburger"
            onClick={() => setMenuOpen(v => !v)}
            aria-label="Menú"
          >
            <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        <div className="mobile-drawer" style={{ maxHeight: menuOpen ? "300px" : "0" }}>
          <div className="mobile-drawer-inner">
            <Links />
          </div>
        </div>
      </nav>
    </>
  );
}

/* ─── Footer ────────────────────────────────────────────────── */
function Footer() {
  const year = new Date().getFullYear();
  return (
    <>
      <style>{`
        .footer {
          border-top: 1px solid var(--damage-border);
          background: var(--damage-black);
          padding: 24px 1.5rem;
        }
        .footer-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        @media (min-width: 640px) {
          .footer-inner {
            flex-direction: row;
            justify-content: space-between;
          }
        }
        .footer-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .footer-logo {
          width: 26px;
          height: 26px;
          border-radius: 3px;
          object-fit: cover;
          opacity: 0.85;
          border: 1px solid var(--damage-border-md);
        }
        .footer-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 16px;
          letter-spacing: 0.12em;
          color: var(--damage-cream);
        }
        .footer-name span { color: var(--damage-sand); }
        .footer-copy {
          font-family: 'Barlow', sans-serif;
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--damage-sand-dk);
        }
        /* Separator line above footer */
        .footer-rule {
          width: 40px;
          height: 2px;
          background: var(--damage-sand);
          margin: 0 auto 0;
          opacity: 0.4;
        }
      `}</style>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img src="/logo.jpeg" alt="Damage Sublimación" className="footer-logo" />
            <span className="footer-name">D<span>AMAGE</span> Sublimación</span>
          </div>
          <span className="footer-copy">© {year} · Bolivia · Todos los derechos reservados</span>
        </div>
      </footer>
    </>
  );
}

/* ─── Layout público ────────────────────────────────────────── */
function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}

function LoginRoute() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/admin" replace />;
  return <PublicLayout><Login /></PublicLayout>;
}

/* ─── App ────────────────────────────────────────────────────── */
export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const login = (u: string, p: string): boolean => {
    if (u === "admin" && p === "admin") { setIsAuthenticated(true); return true; }
    return false;
  };
  const logout = () => setIsAuthenticated(false);

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      <GlobalStyles />
      <Routes>
        <Route path="/" element={<PublicLayout><Inicio /></PublicLayout>} />
        <Route path="/productos" element={<PublicLayout><Productos /></PublicLayout>} />
        <Route path="/contacto" element={<PublicLayout><Contactos /></PublicLayout>} />
        <Route path="/admin/login" element={<LoginRoute />} />
        <Route path="/admin" element={<PrivateRoute><AdminPanel /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthContext.Provider>
  );
}