import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../App";

/* ─── SVG Icons ─────────────────────────────────────────────── */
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
const IconShield = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

/* ─── Component ─────────────────────────────────────────────── */
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = login(username, password);
    if (ok) navigate(from, { replace: true });
    else setError("Usuario o contraseña incorrectos");
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        .login-page {
          min-height: 100vh;
          background: var(--damage-black);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          position: relative;
          overflow: hidden;
        }

        /* Subtle radial glow behind the card */
        .login-page::before {
          content: '';
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 600px; height: 600px;
          background: radial-gradient(ellipse at center, rgba(201,169,110,0.06) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── Card ── */
        .login-card {
          width: 100%;
          max-width: 420px;
          position: relative;
          z-index: 1;
        }

        .login-card-top {
          height: 3px;
          background: var(--damage-sand);
        }

        .login-card-body {
          background: var(--damage-carbon);
          border: 1px solid var(--damage-border);
          border-top: none;
          padding: 36px 40px 40px;
        }

        @media (max-width: 480px) {
          .login-card-body { padding: 28px 24px 32px; }
        }

        /* ── Back link ── */
        .back-btn {
          display: inline-flex; align-items: center; gap: 6px;
          background: none; border: none; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: rgba(240,230,208,0.3);
          padding: 0;
          margin-bottom: 32px;
          transition: color 0.15s;
        }
        .back-btn:hover { color: var(--damage-sand-dk); }

        /* ── Brand ── */
        .login-brand {
          text-align: center;
          margin-bottom: 32px;
        }
        .login-icon {
          display: inline-flex;
          align-items: center; justify-content: center;
          width: 56px; height: 56px;
          background: rgba(201,169,110,0.08);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px;
          color: var(--damage-sand);
          margin-bottom: 16px;
        }
        .login-wordmark {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 28px; letter-spacing: 0.12em;
          color: var(--damage-cream);
          line-height: 1;
          margin-bottom: 6px;
        }
        .login-wordmark em {
          font-style: italic;
          color: var(--damage-sand);
        }
        .login-sub {
          font-family: 'Barlow', sans-serif;
          font-size: 9px; font-weight: 600;
          letter-spacing: 0.22em; text-transform: uppercase;
          color: var(--damage-sand-dk);
        }

        /* ── Divider ── */
        .login-divider {
          height: 1px;
          background: var(--damage-border);
          margin-bottom: 28px;
        }

        /* ── Fields ── */
        .field { margin-bottom: 18px; }
        .field-label {
          display: flex; align-items: center; gap: 6px;
          font-family: 'Barlow', sans-serif;
          font-size: 9px; font-weight: 700;
          letter-spacing: 0.18em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-bottom: 8px;
        }
        .field-input-wrap { position: relative; }
        .field-icon {
          position: absolute; left: 12px; top: 50%;
          transform: translateY(-50%);
          color: rgba(201,169,110,0.35);
          pointer-events: none;
          display: flex; align-items: center;
        }
        .field-input {
          width: 100%;
          background: rgba(201,169,110,0.04);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px;
          padding: 11px 14px 11px 38px;
          font-family: 'Barlow', sans-serif;
          font-size: 13px;
          color: var(--damage-cream);
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          box-sizing: border-box;
        }
        .field-input::placeholder { color: rgba(201,169,110,0.2); }
        .field-input:focus {
          border-color: var(--damage-sand);
          background: rgba(201,169,110,0.07);
        }
        .field-input--error { border-color: rgba(192,80,74,0.6) !important; }

        /* ── Error banner ── */
        .error-banner {
          display: flex; align-items: center; gap: 8px;
          padding: 11px 14px;
          background: rgba(192,80,74,0.08);
          border: 1px solid rgba(192,80,74,0.25);
          border-radius: 2px;
          font-family: 'Barlow', sans-serif;
          font-size: 12px; font-weight: 600;
          color: #c0504a;
          margin-bottom: 18px;
        }

        /* ── Submit ── */
        .btn-submit {
          display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          width: 100%;
          padding: 13px 18px;
          background: var(--damage-sand);
          color: var(--damage-black);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 16px; letter-spacing: 0.12em;
          border: none; border-radius: 2px; cursor: pointer;
          margin-top: 8px;
          transition: background 0.2s;
        }
        .btn-submit:hover { background: var(--damage-sand-lt, #dfc87a); }

        /* ── Hint ── */
        .login-hint {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid var(--damage-border);
          text-align: center;
        }
        .login-hint p {
          font-family: 'Barlow', sans-serif;
          font-size: 11px;
          color: rgba(240,230,208,0.2);
          letter-spacing: 0.04em;
        }
        .login-hint strong { color: rgba(240,230,208,0.45); font-weight: 600; }
      `}</style>

      <div className="login-page">
        <div className="login-card">
          <div className="login-card-top" />
          <div className="login-card-body">

            {/* Back */}
            <button className="back-btn" onClick={() => navigate("/")}>
              <IconArrowLeft /> Volver al inicio
            </button>

            {/* Brand */}
            <div className="login-brand">
              <div className="login-icon">
                <IconShield />
              </div>
              <div className="login-wordmark">D<em>AMAGE</em></div>
              <div className="login-sub">Acceso administrativo</div>
            </div>

            <div className="login-divider" />

            {/* Form */}
            <form onSubmit={handleSubmit}>

              {error && (
                <div className="error-banner">
                  <IconAlertTriangle />
                  {error}
                </div>
              )}

              <div className="field">
                <label className="field-label">
                  <IconUser /> Usuario
                </label>
                <div className="field-input-wrap">
                  <span className="field-icon"><IconUser /></span>
                  <input
                    type="text"
                    value={username}
                    onChange={e => { setUsername(e.target.value); setError(""); }}
                    autoComplete="off"
                    placeholder="admin"
                    className={`field-input${error ? " field-input--error" : ""}`}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label">
                  <IconLock /> Contraseña
                </label>
                <div className="field-input-wrap">
                  <span className="field-icon"><IconLock /></span>
                  <input
                    type="password"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError(""); }}
                    placeholder="••••••••"
                    className={`field-input${error ? " field-input--error" : ""}`}
                  />
                </div>
              </div>

              <button type="submit" className="btn-submit">
                Ingresar <IconArrowRight />
              </button>
            </form>

            {/* Hint */}
            <div className="login-hint">
              <p>
                Demo: usuario <strong>admin</strong> · contraseña <strong>admin</strong>
              </p>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}