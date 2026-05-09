import { useState } from "react";
import { useNavigate } from "react-router-dom";

/* ─── SVG Icons ─────────────────────────────────────────────── */
const IconMapPin = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);
const IconMail = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);
const IconClock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);
const IconPhone = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.0 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
  </svg>
);
const IconInstagram = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);
const IconTiktok = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 12a4 4 0 104 4V4a5 5 0 005 5"/>
  </svg>
);
const IconFacebook = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
  </svg>
);
const IconArrowRight = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);
const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const IconSend = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);
const IconLoader = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 0.7s linear infinite" }}>
    <line x1="12" y1="2" x2="12" y2="6"/>
    <line x1="12" y1="18" x2="12" y2="22"/>
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
    <line x1="2" y1="12" x2="6" y2="12"/>
    <line x1="18" y1="12" x2="22" y2="12"/>
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
  </svg>
);
const IconFabric = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
    <path d="M2 17l10 5 10-5"/>
    <path d="M2 12l10 5 10-5"/>
  </svg>
);
const IconPrint = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 6 2 18 2 18 9"/>
    <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
    <rect x="6" y="14" width="12" height="8"/>
  </svg>
);
const IconPackage = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/>
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

/* ─── Data ─────────────────────────────────────────────────── */
const INFO_BLOCKS = [
  { Icon: IconMapPin,  label: "Ubicación", value: "La Paz, Bolivia\nConsultar dirección por WhatsApp" },
  { Icon: IconMail,    label: "Email",     value: "damage.sublimacion@gmail.com" },
  { Icon: IconClock,   label: "Horarios",  value: "Lun – Vie: 9:00 – 18:00\nSáb: 9:00 – 13:00" },
];

const SOCIAL = [
  { label: "Instagram", Icon: IconInstagram },
  { label: "TikTok",    Icon: IconTiktok },
  { label: "Facebook",  Icon: IconFacebook },
];

const ASUNTOS = [
  "Cotización de bolsos sublimados",
  "Cotización de ropa personalizada",
  "Cotización de papelería",
  "Pedido de regalos corporativos",
  "Pedido al por mayor",
  "Consulta sobre diseño gráfico",
  "Otro",
];

const FEATURES = [
  { Icon: IconFabric,  text: "Confección en tocuyo de calidad" },
  { Icon: IconPrint,   text: "Sublimación HD full color" },
  { Icon: IconPackage, text: "Pedidos al por mayor" },
];

/* ─── Component ─────────────────────────────────────────────── */
export default function Contactos() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ nombre: "", email: "", asunto: "", mensaje: "" });
  const [sent, setSent]       = useState(false);
  const [errors, setErrors]   = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nombre.trim())  e.nombre  = "El nombre es obligatorio";
    if (!form.email.trim())   e.email   = "El email es obligatorio";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Email no válido";
    if (!form.mensaje.trim()) e.mensaje = "El mensaje es obligatorio";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
      setForm({ nombre: "", email: "", asunto: "", mensaje: "" });
      setTimeout(() => setSent(false), 5000);
    }, 900);
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── Base ── */
        .contacto-page {
          min-height: 100vh;
          background: var(--damage-black);
          color: var(--damage-cream);
        }

        /* ── Page header ── */
        .contacto-header {
          border-bottom: 1px solid var(--damage-border);
          background: var(--damage-carbon);
          padding: 24px 0 28px;
        }
        .contacto-header-inner {
          max-width: 1200px; margin: 0 auto;
          padding: 0 1.5rem;
          display: flex;
          align-items: baseline;
          gap: 16px;
          flex-wrap: wrap;
        }
        .page-badge {
          display: inline-block;
          padding: 3px 10px;
          font-family: 'Barlow', sans-serif;
          font-size: 9px; font-weight: 600;
          letter-spacing: 0.18em; text-transform: uppercase;
          color: var(--damage-sand);
          background: rgba(201,169,110,0.10);
          border: 1px solid rgba(201,169,110,0.22);
          border-radius: 2px;
        }
        .page-h1 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(26px, 3.5vw, 36px);
          letter-spacing: 0.06em; line-height: 1;
          color: var(--damage-cream);
          margin: 0;
        }
        .page-h1 em { font-style: italic; color: var(--damage-sand); }
        .page-sub {
          font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-left: auto;
        }

        /* ── Content wrap ── */
        .contacto-wrap {
          max-width: 1200px; margin: 0 auto;
          padding: 40px 1.5rem 80px;
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 32px;
        }
        @media (max-width: 1023px) {
          .contacto-wrap { grid-template-columns: 1fr; }
        }

        /* ── Sidebar ── */
        .contacto-sidebar { display: flex; flex-direction: column; gap: 12px; }

        /* WhatsApp CTA */
        .wa-btn {
          display: flex; align-items: center; gap: 14px;
          padding: 16px 18px;
          background: rgba(37,211,102,0.04);
          border: 1px solid rgba(37,211,102,0.20);
          text-decoration: none;
          color: inherit;
          transition: background 0.2s, border-color 0.2s;
          position: relative;
          overflow: hidden;
        }
        .wa-btn::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: #25d366;
          opacity: 0.6;
        }
        .wa-btn:hover { background: rgba(37,211,102,0.08); border-color: rgba(37,211,102,0.35); }
        .wa-icon-wrap {
          width: 40px; height: 40px;
          border-radius: 50%;
          background: rgba(37,211,102,0.10);
          border: 1px solid rgba(37,211,102,0.25);
          display: flex; align-items: center; justify-content: center;
          color: #25d366;
          flex-shrink: 0;
        }
        .wa-label {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 15px; letter-spacing: 0.1em;
          color: #25d366;
          line-height: 1.1;
        }
        .wa-number {
          font-family: 'Barlow', sans-serif;
          font-size: 12px;
          color: rgba(240,230,208,0.45);
          letter-spacing: 0.04em;
        }

        /* Info blocks */
        .info-block {
          display: flex; align-items: flex-start; gap: 14px;
          padding: 16px 18px;
          background: var(--damage-carbon);
          border: 1px solid var(--damage-border);
        }
        .info-icon {
          width: 34px; height: 34px;
          background: rgba(201,169,110,0.08);
          border: 1px solid var(--damage-border-md);
          display: flex; align-items: center; justify-content: center;
          color: var(--damage-sand);
          flex-shrink: 0;
          border-radius: 2px;
        }
        .info-label {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 14px; letter-spacing: 0.1em;
          color: var(--damage-cream);
          margin-bottom: 4px;
        }
        .info-value {
          font-family: 'Barlow', sans-serif;
          font-size: 12px; line-height: 1.7;
          color: rgba(240,230,208,0.5);
          white-space: pre-line;
        }

        /* Divider */
        .sidebar-divider {
          height: 1px;
          background: var(--damage-border);
          margin: 4px 0;
        }

        /* Social */
        .sidebar-label {
          font-size: 9px; font-weight: 600;
          letter-spacing: 0.2em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-bottom: 10px;
          display: block;
        }
        .social-row { display: flex; gap: 8px; }
        .social-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 7px 12px;
          background: none;
          border: 1px solid var(--damage-border-md);
          border-radius: 2px; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.06em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          text-decoration: none;
          transition: color 0.15s, border-color 0.15s, background 0.15s;
        }
        .social-btn:hover {
          color: var(--damage-sand);
          border-color: var(--damage-sand);
          background: rgba(201,169,110,0.06);
        }

        /* Map placeholder */
        .map-placeholder {
          background: var(--damage-carbon);
          border: 1px solid var(--damage-border);
          padding: 28px 20px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .map-placeholder::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse at 50% 60%, rgba(201,169,110,0.06) 0%, transparent 70%);
        }
        .map-city {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 20px; letter-spacing: 0.12em;
          color: rgba(240,230,208,0.3);
          margin-top: 10px;
        }
        .map-sub {
          font-family: 'Barlow', sans-serif;
          font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
          color: rgba(240,230,208,0.2);
          margin-top: 4px;
        }

        /* Catalog button */
        .btn-primary {
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          width: 100%;
          padding: 12px 18px;
          background: var(--damage-sand);
          color: var(--damage-black);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 15px; letter-spacing: 0.1em;
          border: none; border-radius: 2px; cursor: pointer;
          transition: background 0.2s;
        }
        .btn-primary:hover { background: var(--damage-sand-lt, #dfc87a); }
        .btn-primary:disabled { opacity: 0.5; cursor: default; }

        /* ── Form panel ── */
        .form-panel {
          background: var(--damage-carbon);
          border: 1px solid var(--damage-border);
          position: relative;
          overflow: hidden;
        }
        .form-panel::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: var(--damage-sand);
        }
        .form-inner { padding: 32px 36px; }
        @media (max-width: 640px) {
          .form-inner { padding: 24px 20px; }
        }

        .form-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px; letter-spacing: 0.08em;
          color: var(--damage-cream);
          margin-bottom: 4px;
        }
        .form-subtitle {
          font-family: 'Barlow', sans-serif;
          font-size: 12px; letter-spacing: 0.04em;
          color: rgba(240,230,208,0.35);
          margin-bottom: 28px;
        }

        /* Success banner */
        .success-banner {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 16px;
          background: rgba(74,168,112,0.08);
          border: 1px solid rgba(74,168,112,0.25);
          border-radius: 2px;
          margin-bottom: 20px;
          font-family: 'Barlow', sans-serif;
          font-size: 13px; font-weight: 600;
          color: #4aa870;
        }

        /* Fields */
        .field-row {
          display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
          margin-bottom: 16px;
        }
        @media (max-width: 640px) {
          .field-row { grid-template-columns: 1fr; }
        }
        .field { margin-bottom: 16px; }
        .field-label {
          display: block;
          font-family: 'Barlow', sans-serif;
          font-size: 9px; font-weight: 700;
          letter-spacing: 0.18em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-bottom: 8px;
        }
        .field-label .req { color: #c0504a; margin-left: 2px; }
        .field-input,
        .field-select,
        .field-textarea {
          width: 100%;
          background: rgba(201,169,110,0.04);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px;
          padding: 10px 14px;
          font-family: 'Barlow', sans-serif;
          font-size: 13px;
          color: var(--damage-cream);
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          box-sizing: border-box;
        }
        .field-input::placeholder,
        .field-textarea::placeholder { color: rgba(201,169,110,0.25); }
        .field-input:focus,
        .field-select:focus,
        .field-textarea:focus {
          border-color: var(--damage-sand);
          background: rgba(201,169,110,0.07);
        }
        .field-input--error,
        .field-textarea--error { border-color: rgba(192,80,74,0.6) !important; }
        .field-select { appearance: none; cursor: pointer; }
        .field-textarea { resize: none; line-height: 1.6; }
        .field-error {
          font-family: 'Barlow', sans-serif;
          font-size: 11px;
          color: #c0504a;
          margin-top: 5px;
          display: block;
        }

        /* Form footer */
        .form-footer {
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px;
          padding-top: 20px;
          border-top: 1px solid var(--damage-border);
          margin-top: 24px;
        }
        .form-note {
          font-family: 'Barlow', sans-serif;
          font-size: 11px;
          color: rgba(240,230,208,0.25);
        }
        .btn-submit {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 24px;
          background: var(--damage-sand);
          color: var(--damage-black);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 15px; letter-spacing: 0.1em;
          border: none; border-radius: 2px; cursor: pointer;
          transition: background 0.2s;
          white-space: nowrap;
        }
        .btn-submit:hover { background: var(--damage-sand-lt, #dfc87a); }
        .btn-submit:disabled { opacity: 0.5; cursor: default; }

        /* ── Features strip ── */
        .features-strip {
          max-width: 1200px; margin: 0 auto;
          padding: 0 1.5rem 80px;
        }
        .features-inner {
          border: 1px solid var(--damage-border);
          background: var(--damage-carbon);
          padding: 22px 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
          flex-wrap: wrap;
        }
        .feature-item {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 28px;
          position: relative;
        }
        .feature-item + .feature-item::before {
          content: '';
          position: absolute; left: 0; top: 50%;
          transform: translateY(-50%);
          height: 28px; width: 1px;
          background: var(--damage-border-md);
        }
        @media (max-width: 640px) {
          .feature-item + .feature-item::before { display: none; }
          .feature-item { padding: 10px 16px; }
        }
        .feature-icon {
          color: var(--damage-sand);
          flex-shrink: 0;
        }
        .feature-text {
          font-family: 'Barlow', sans-serif;
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.06em;
          color: rgba(240,230,208,0.65);
          white-space: nowrap;
        }
      `}</style>

      <div className="contacto-page">

        {/* ── Page header ─────────────────────────────────── */}
        <div className="contacto-header">
          <div className="contacto-header-inner">
            <span className="page-badge">Contacto</span>
            <h1 className="page-h1">Hablemos de tu <em>proyecto</em></h1>
            <span className="page-sub">La Paz · Bolivia</span>
          </div>
        </div>

        {/* ── Content grid ────────────────────────────────── */}
        <div className="contacto-wrap">

          {/* Sidebar */}
          <aside className="contacto-sidebar">

            {/* WhatsApp */}
            <a
              href="https://wa.me/59170000000"
              target="_blank"
              rel="noopener noreferrer"
              className="wa-btn"
            >
              <div className="wa-icon-wrap">
                <IconPhone />
              </div>
              <div>
                <div className="wa-label">WhatsApp directo</div>
                <div className="wa-number">+591 7X XXX XXXX</div>
              </div>
            </a>

            {/* Info blocks */}
            {INFO_BLOCKS.map(({ Icon, label, value }) => (
              <div key={label} className="info-block">
                <div className="info-icon"><Icon /></div>
                <div>
                  <div className="info-label">{label}</div>
                  <div className="info-value">{value}</div>
                </div>
              </div>
            ))}

            <div className="sidebar-divider" />

            {/* Social */}
            <div>
              <span className="sidebar-label">Síguenos</span>
              <div className="social-row">
                {SOCIAL.map(({ label, Icon }) => (
                  <a key={label} href="#" className="social-btn">
                    <Icon /> {label}
                  </a>
                ))}
              </div>
            </div>

            {/* Map placeholder */}
            <div className="map-placeholder">
              <IconMapPin />
              <div className="map-city">La Paz</div>
              <div className="map-sub">Bolivia · Consultar dirección</div>
            </div>

            <div className="sidebar-divider" />

            {/* Catalog button */}
            <button className="btn-primary" onClick={() => navigate("/productos")}>
              Ver catálogo <IconArrowRight />
            </button>

          </aside>

          {/* Form */}
          <main>
            <div className="form-panel">
              <div className="form-inner">
                <div className="form-title">Envianos tu consulta</div>
                <div className="form-subtitle">
                  ¿Quieres cotizar un pedido? ¿Necesitas personalización para tu empresa o evento?
                  Te respondemos a la brevedad.
                </div>

                {sent && (
                  <div className="success-banner">
                    <IconCheck />
                    Mensaje enviado — te responderemos a la brevedad.
                  </div>
                )}

                {/* Nombre + Email */}
                <div className="field-row">
                  <div>
                    <label className="field-label" htmlFor="nombre">
                      Nombre completo <span className="req">*</span>
                    </label>
                    <input
                      id="nombre" name="nombre" type="text"
                      placeholder="Tu nombre"
                      value={form.nombre}
                      onChange={handleChange}
                      className={`field-input${errors.nombre ? " field-input--error" : ""}`}
                    />
                    {errors.nombre && <span className="field-error">{errors.nombre}</span>}
                  </div>
                  <div>
                    <label className="field-label" htmlFor="email">
                      Email <span className="req">*</span>
                    </label>
                    <input
                      id="email" name="email" type="email"
                      placeholder="tu@email.com"
                      value={form.email}
                      onChange={handleChange}
                      className={`field-input${errors.email ? " field-input--error" : ""}`}
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                </div>

                {/* Asunto */}
                <div className="field">
                  <label className="field-label" htmlFor="asunto">Asunto</label>
                  <select
                    id="asunto" name="asunto"
                    value={form.asunto}
                    onChange={handleChange}
                    className="field-select"
                  >
                    <option value="">Selecciona un tema</option>
                    {ASUNTOS.map(a => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>

                {/* Mensaje */}
                <div className="field">
                  <label className="field-label" htmlFor="mensaje">
                    Mensaje <span className="req">*</span>
                  </label>
                  <textarea
                    id="mensaje" name="mensaje" rows={6}
                    placeholder="Cuéntanos en qué podemos ayudarte — producto, cantidad, fecha de entrega..."
                    value={form.mensaje}
                    onChange={handleChange}
                    className={`field-textarea${errors.mensaje ? " field-input--error" : ""}`}
                  />
                  {errors.mensaje && <span className="field-error">{errors.mensaje}</span>}
                </div>

                {/* Footer */}
                <div className="form-footer">
                  <span className="form-note">* Campos obligatorios</span>
                  <button
                    className="btn-submit"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading
                      ? <><IconLoader /> Enviando...</>
                      : <><IconSend /> Enviar mensaje</>
                    }
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>

        {/* ── Features strip ──────────────────────────────── */}
        <div className="features-strip">
          <div className="features-inner">
            {FEATURES.map(({ Icon, text }) => (
              <div key={text} className="feature-item">
                <span className="feature-icon"><Icon /></span>
                <span className="feature-text">{text}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </>
  );
}