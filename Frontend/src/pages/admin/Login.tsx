import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DamageLogo, { DamageWordmark } from "../../components/DamageLogo";

/* ─── Iconos SVG ─── */
const IconArrowLeft = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
);
const IconArrowRight = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);
const IconUser = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);
const IconLock = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0110 0v4"/>
  </svg>
);
const IconAlertTriangle = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Completa todos los campos");
      return;
    }
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error(err);
      setError("Usuario o contraseña incorrectos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--damage-black)] p-6">
      {/* Glow decorativo */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="h-[600px] w-[600px] bg-[radial-gradient(ellipse_at_center,rgba(201,169,110,0.06)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 w-full max-w-[420px]">
        <div className="h-[3px] bg-[var(--damage-sand)]" />
        <div className="border border-t-0 border-[var(--damage-border)] bg-[var(--damage-carbon)] p-9 px-10 max-[480px]:p-7 max-[480px]:px-6">
          
          <button
            onClick={() => navigate("/")}
            className="mb-8 inline-flex items-center gap-1.5 bg-transparent border-none cursor-pointer font-['Barlow',sans-serif] text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-faint)] hover:text-[var(--damage-sand-dk)] transition-colors"
          >
            <IconArrowLeft /> Volver al inicio
          </button>

          <div className="text-center mb-8">
            {/* Logo + Wordmark */}
            <div className="flex flex-col items-center gap-3 mb-4">
              <DamageLogo size={72} />
              <DamageWordmark height={32} />
            </div>
            <p className="font-['Barlow',sans-serif] text-[9px] font-semibold tracking-[0.22em] uppercase text-[var(--damage-sand-dk)]">
              Acceso administrativo
            </p>
          </div>

          <div className="h-px bg-[var(--damage-border)] mb-7" />

          <form onSubmit={handleSubmit}>
            {error && (
              <div className="flex items-center gap-2 p-[11px_14px] bg-[rgba(192,80,74,0.08)] border border-[rgba(192,80,74,0.25)] rounded-sm font-['Barlow',sans-serif] text-xs font-semibold text-[#c0504a] mb-[18px]">
                <IconAlertTriangle />
                {error}
              </div>
            )}

            <div className="mb-[18px]">
              <label className="flex items-center gap-1.5 font-['Barlow',sans-serif] text-[9px] font-bold tracking-[0.18em] uppercase text-[var(--damage-sand-dk)] mb-2">
                <IconUser /> Usuario
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-[rgba(201,169,110,0.35)]">
                  <IconUser />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(""); }}
                  autoComplete="off"
                  placeholder="Nombre de usuario"
                  className={`w-full bg-[rgba(201,169,110,0.04)] border rounded-sm py-[11px] pr-[14px] pl-[38px] font-['Barlow',sans-serif] text-[13px] text-[var(--damage-cream)] outline-none transition-colors placeholder:text-[rgba(201,169,110,0.2)] focus:border-[var(--damage-sand)] focus:bg-[rgba(201,169,110,0.07)] ${
                    error ? "border-[rgba(192,80,74,0.6)]" : "border-[var(--damage-border-md)]"
                  }`}
                />
              </div>
            </div>

            <div className="mb-[18px]">
              <label className="flex items-center gap-1.5 font-['Barlow',sans-serif] text-[9px] font-bold tracking-[0.18em] uppercase text-[var(--damage-sand-dk)] mb-2">
                <IconLock /> Contraseña
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-[rgba(201,169,110,0.35)]">
                  <IconLock />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="••••••••"
                  className={`w-full bg-[rgba(201,169,110,0.04)] border rounded-sm py-[11px] pr-[14px] pl-[38px] font-['Barlow',sans-serif] text-[13px] text-[var(--damage-cream)] outline-none transition-colors placeholder:text-[rgba(201,169,110,0.2)] focus:border-[var(--damage-sand)] focus:bg-[rgba(201,169,110,0.07)] ${
                    error ? "border-[rgba(192,80,74,0.6)]" : "border-[var(--damage-border-md)]"
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 w-full py-[13px] px-[18px] bg-[var(--damage-sand)] text-[var(--damage-black)] font-['Bebas_Neue',sans-serif] text-base tracking-[0.12em] border-0 rounded-sm cursor-pointer mt-2 transition-colors hover:bg-[var(--damage-sand-lt,#dfc87a)] disabled:opacity-60"
            >
              {loading ? "Ingresando…" : <>Ingresar <IconArrowRight /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}