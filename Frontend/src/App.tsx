// src/App.tsx
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider, ThemeToggle } from "./context/ThemeContext";
import DamageLogo, { DamageWordmark } from "./components/DamageLogo";
import Inicio from "./pages/inicio/Inicio";
import Productos from "./pages/productos/Productos";
import Contactos from "./pages/contactos/Contactos";
import Login from "./pages/admin/Login";
import AdminPanel from "./pages/admin/AdminPanel";

export { useAuth } from "./context/AuthContext";

/* ─── Route Guard ───────────────────────────────────────────── */
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: "var(--bg-base)" }}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: "var(--color-sand)" }} />
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

/* ─── Social icons ──────────────────────────────────────────── */
const IconFacebook  = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>;
const IconTiktok    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 104 4V4a5 5 0 005 5"/></svg>;
const IconWhatsapp  = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>;

const SOCIAL_LINKS = [
  { label: "Facebook",  Icon: IconFacebook,  href: import.meta.env.VITE_FACEBOOK_URL  || "#" },
  { label: "TikTok",    Icon: IconTiktok,    href: import.meta.env.VITE_TIKTOK_URL    || "#" },
  { label: "WhatsApp",  Icon: IconWhatsapp,  href: `https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || "591700000000"}` },
];

/* ─── Social icon button (reutilizable) ─────────────────────── */
function SocialIconLink({ label, Icon, href }: { label: string; Icon: () => JSX.Element; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      className="inline-flex items-center justify-center w-8 h-8 rounded border transition-all duration-200 hover:scale-110"
      style={{ borderColor: "var(--border-md)", color: "var(--color-sand-dk)" }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLAnchorElement;
        el.style.color = "var(--color-sand)";
        el.style.borderColor = "var(--color-sand)";
        el.style.background = "var(--border)";
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLAnchorElement;
        el.style.color = "var(--color-sand-dk)";
        el.style.borderColor = "var(--border-md)";
        el.style.background = "transparent";
      }}
    >
      <Icon />
    </a>
  );
}

/* ─── Navbar ─────────────────────────────────────────────────── */
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = (path: string) => { navigate(path); setMenuOpen(false); };
  const isActive = (path: string) => location.pathname === path;

  const linkClass = (path: string) =>
    `text-[11px] font-semibold uppercase tracking-[0.16em] px-3 py-2 rounded transition-colors cursor-pointer select-none ${
      isActive(path)
        ? "bg-[var(--color-sand)] text-[var(--bg-base)]"
        : "text-[var(--color-muted)] hover:text-[var(--color-sand)] hover:bg-[var(--border)]"
    }`;

  const Links = () => (
    <>
      <button className={linkClass("/")}           onClick={() => nav("/")}>Inicio</button>
      <button className={linkClass("/productos")}  onClick={() => nav("/productos")}>Productos</button>
      <button className={linkClass("/contacto")}   onClick={() => nav("/contacto")}>Contacto</button>
      {user && (
        <>
          <button className={linkClass("/admin")} onClick={() => nav("/admin")}>Panel</button>
          <button
            className="text-[11px] font-semibold uppercase tracking-[0.16em] px-3 py-2 rounded transition-colors cursor-pointer text-red-400/70 hover:text-red-400 hover:bg-red-400/10"
            onClick={() => { logout(); navigate("/"); setMenuOpen(false); }}
          >
            Salir
          </button>
        </>
      )}
    </>
  );

  return (
    <nav
      className="sticky top-0 z-50 backdrop-blur-md border-b"
      style={{ background: "var(--navbar-bg)", borderColor: "var(--border)", transition: "background 0.4s ease" }}
    >
      <div className="w-full px-5 flex items-center justify-between h-20">

        {/* Brand */}
        <button className="flex items-center gap-3" onClick={() => nav("/")}>
          <DamageLogo size={52} />
          <div className="hidden sm:flex flex-col gap-0.5 leading-none">
            <DamageWordmark height={25} />
            <span className="font-['Barlow'] text-[6px] font-semibold tracking-[0.22em] uppercase" style={{ color: "var(--color-sand-dk)" }}>
              Sublimación,Artes Graficas
            </span>
          </div>
        </button>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          <Links />
          {/* Separador */}
          <div className="w-px h-5 mx-3" style={{ background: "var(--border-md)" }} />
          {/* Social icons */}
          {SOCIAL_LINKS.map((s) => (
            <SocialIconLink key={s.label} {...s} />
          ))}
          {/* Separador */}
          <div className="w-px h-5 mx-3" style={{ background: "var(--border-md)" }} />
          {/* Botón de tema */}
          <ThemeToggle />
        </div>

        {/* Mobile: theme toggle + hamburger */}
        <div className="md:hidden flex items-center gap-3 shrink-0">
          <ThemeToggle />
          <button
            className="p-2"
            style={{ color: "var(--color-sand)" }}
            onClick={() => setMenuOpen(v => !v)}
            aria-label="Menú"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? "max-h-80 border-t" : "max-h-0"}`}
        style={{ borderColor: "var(--border)" }}
      >
        <div className="px-4 py-3 flex flex-col gap-1">
          <Links />
          {/* Social icons en mobile */}
          <div className="flex items-center gap-2 pt-2 border-t mt-1" style={{ borderColor: "var(--border)" }}>
            <span className="text-[9px] font-semibold tracking-[0.2em] uppercase mr-1" style={{ color: "var(--color-sand-dk)" }}>Síguenos</span>
            {SOCIAL_LINKS.map((s) => (
              <SocialIconLink key={s.label} {...s} />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

/* ─── Footer ─────────────────────────────────────────────────── */
function Footer() {
  const year = new Date().getFullYear();
  const navigate = useNavigate();

  return (
    <footer
      className="border-t py-8 px-5"
      style={{ borderColor: "var(--border)", background: "var(--bg-carbon)", transition: "background 0.4s ease" }}
    >
      <div className="w-full px-5 flex flex-col gap-6">

        {/* Top row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <button className="flex items-center gap-3" onClick={() => navigate("/")}>
            <DamageLogo size={48} />
            <div className="flex flex-col gap-0.5 leading-none">
              <DamageWordmark height={20} />
              <span className="font-['Barlow'] text-[9px] tracking-[0.2em] uppercase font-semibold" style={{ color: "var(--color-sand-dk)" }}>Sublimación · Bolivia</span>
            </div>
          </button>

          {/* Social */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-semibold tracking-[0.2em] uppercase mr-1" style={{ color: "var(--color-sand-dk)" }}>Síguenos</span>
            {SOCIAL_LINKS.map((s) => (
              <SocialIconLink key={s.label} {...s} />
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t" style={{ borderColor: "var(--border)" }} />

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex gap-4">
            {(["/", "/productos", "/contacto"] as const).map((path, i) => (
              <button
                key={path}
                className="text-[10px] font-semibold tracking-wider uppercase transition-colors"
                style={{ color: "var(--color-sand-dk)" }}
                onClick={() => navigate(path)}
                onMouseEnter={e => (e.currentTarget.style.color = "var(--color-sand)")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--color-sand-dk)")}
              >
                {["Inicio", "Productos", "Contacto"][i]}
              </button>
            ))}
          </div>
          <span className="font-['Barlow'] text-[10px] tracking-widest uppercase" style={{ color: "var(--color-sand-dk)" }}>
            © {year} · La Paz, Bolivia
          </span>
        </div>
      </div>
    </footer>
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

/* ─── Login Route ───────────────────────────────────────────── */
function LoginRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: "var(--bg-base)" }}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: "var(--color-sand)" }} />
      </div>
    );
  }
  if (user) return <Navigate to="/admin" replace />;
  return <PublicLayout><Login /></PublicLayout>;
}

/* ─── App ───────────────────────────────────────────────────── */
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/"            element={<PublicLayout><Inicio /></PublicLayout>} />
          <Route path="/productos"   element={<PublicLayout><Productos /></PublicLayout>} />
          <Route path="/contacto"    element={<PublicLayout><Contactos /></PublicLayout>} />
          <Route path="/admin/login" element={<LoginRoute />} />
          <Route path="/admin"       element={<PrivateRoute><AdminPanel /></PrivateRoute>} />
          <Route path="*"            element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}