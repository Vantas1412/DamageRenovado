// src/components/ui/index.tsx
import { useRef, useCallback, useState, useEffect } from "react";

/* ─── SVG Icons ──────────────────────────────────────────────── */
const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const IconX = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconInfo = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);
const IconAlertTriangle = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);
const IconSearch = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IconInbox = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
    <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/>
  </svg>
);
const IconPlus = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

/* ── Toast ─────────────────────────────────────────────────── */
export type ToastType = "ok" | "err" | "info";
interface ToastMsg { id: number; msg: string; type: ToastType }

export function useToast() {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const uid = useRef(0);
  const push = useCallback((msg: string, type: ToastType = "ok") => {
    const id = ++uid.current;
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3400);
  }, []);
  return { toasts, push };
}

export function ToastContainer({ toasts }: { toasts: ToastMsg[] }) {
  const iconMap = { ok: <IconCheck />, err: <IconAlertTriangle />, info: <IconInfo /> };
  const colorMap = {
    ok:   { border: "rgba(74,168,112,0.40)",  bg: "rgba(74,168,112,0.12)",  color: "#4aa870" },
    err:  { border: "rgba(192,80,74,0.40)",   bg: "rgba(192,80,74,0.12)",   color: "#e05a54" },
    info: { border: "rgba(201,169,110,0.40)", bg: "rgba(201,169,110,0.12)", color: "var(--damage-sand)" },
  };

  return (
    <div style={{
      position: "fixed", top: 20, right: 20,
      zIndex: 9999,
      display: "flex", flexDirection: "column", gap: 10,
      pointerEvents: "none",
    }}>
      {toasts.map(t => {
        const c = colorMap[t.type];
        return (
          <div
            key={t.id}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              minWidth: 240, padding: "12px 16px",
              background: "var(--bg-carbon)",
              border: `1px solid ${c.border}`,
              borderLeft: `3px solid ${c.color}`,
              borderRadius: 4,
              fontFamily: "'Barlow', sans-serif",
              fontSize: 13, fontWeight: 600,
              letterSpacing: "0.03em",
              color: "var(--text-main)",
              animation: "dmg-slide-in 0.25s ease both",
              pointerEvents: "auto",
              backdropFilter: "blur(12px)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <span style={{ color: c.color, flexShrink: 0 }}>{iconMap[t.type]}</span>
            {t.msg}
          </div>
        );
      })}
    </div>
  );
}

/* ── Modal base ────────────────────────────────────────────── */
export function ModalSheet({
  children,
  onClose,
  maxWidth = 540,
}: {
  children: React.ReactNode;
  onClose: () => void;
  maxWidth?: number;
}) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "16px",
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(8px)",
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth,
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "var(--bg-carbon)",
          border: "1px solid var(--damage-border)",
          borderTop: "3px solid var(--damage-sand)",
          borderRadius: 6,
          animation: "dmg-fade-up 0.22s ease both",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ── Confirm dialog ────────────────────────────────────────── */
export function ConfirmDialog({
  mensaje,
  onConfirm,
  onCancel,
  loading,
}: {
  mensaje: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 220,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "20px",
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(8px)",
      }}
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div style={{
        background: "var(--bg-carbon)",
        border: "1px solid var(--damage-border)",
        borderTop: "3px solid #e05a54",
        borderRadius: 6,
        padding: "32px 36px",
        maxWidth: 400, width: "100%",
        animation: "dmg-fade-up 0.22s ease both",
        boxShadow: "var(--shadow-modal)",
      }}>
        {/* Warning icon */}
        <div style={{
          display: "flex", alignItems: "center", gap: 12,
          marginBottom: 20,
        }}>
          <div style={{
            width: 40, height: 40,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(224, 90, 84, 0.12)",
            border: "1px solid rgba(224, 90, 84, 0.25)",
            borderRadius: 8,
            color: "#e05a54",
            flexShrink: 0,
          }}>
            <IconAlertTriangle />
          </div>
          <span style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 18, letterSpacing: "0.1em",
            color: "var(--text-main)",
          }}>
            Confirmar acción
          </span>
        </div>

        <p style={{
          fontFamily: "'Barlow', sans-serif",
          fontSize: 14, lineHeight: 1.65,
          color: "var(--text-muted)",
          marginBottom: 28,
          marginTop: 0,
        }}>
          {mensaje}
        </p>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            onClick={onCancel}
            disabled={loading}
            style={{
              padding: "10px 20px",
              background: "none",
              border: "1px solid var(--damage-border-md)",
              borderRadius: 4, cursor: "pointer",
              fontFamily: "'Barlow', sans-serif",
              fontSize: 12, fontWeight: 700,
              letterSpacing: "0.08em", textTransform: "uppercase",
              color: "var(--text-muted)",
              transition: "color 0.15s, border-color 0.15s",
              opacity: loading ? 0.5 : 1,
            }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "10px 20px",
              background: "rgba(224,90,84,0.14)",
              border: "1px solid rgba(224,90,84,0.40)",
              borderRadius: 4, cursor: "pointer",
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 15, letterSpacing: "0.1em",
              color: "#e05a54",
              opacity: loading ? 0.5 : 1,
              transition: "background 0.15s",
            }}
          >
            {loading ? "Eliminando…" : "Sí, eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Empty state ───────────────────────────────────────────── */
export function EmptyState({
  icon,
  title,
  action,
  onAction,
}: {
  icon?: React.ReactNode;
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "72px 24px",
      textAlign: "center",
      gap: 16,
    }}>
      <div style={{
        width: 56, height: 56,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "var(--input-bg)",
        border: "1px solid var(--damage-border)",
        borderRadius: 12,
        color: "var(--damage-sand-dk)",
        opacity: 0.6,
      }}>
        {icon ?? <IconInbox />}
      </div>
      <p style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: 20, letterSpacing: "0.1em",
        color: "var(--text-faint)",
        margin: 0,
      }}>
        {title}
      </p>
      {action && (
        <button
          onClick={onAction}
          style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "11px 22px",
            background: "var(--damage-sand)",
            color: "var(--damage-black)",
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 14, letterSpacing: "0.1em",
            border: "none", borderRadius: 4, cursor: "pointer",
            transition: "background 0.2s, transform 0.1s",
          }}
        >
          <IconPlus /> {action}
        </button>
      )}
    </div>
  );
}

/* ── Skeleton list ─────────────────────────────────────────── */
export function SkeletonList({
  count = 4,
  height = 76,
}: {
  count?: number;
  height?: number;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height,
            borderRadius: 4,
            border: "1px solid var(--damage-border)",
            background: "linear-gradient(90deg, var(--input-bg) 25%, rgba(201,169,110,0.09) 50%, var(--input-bg) 75%)",
            backgroundSize: "800px 100%",
            animation: "dmg-shimmer 1.4s ease-in-out infinite",
          }}
        />
      ))}
    </div>
  );
}

/* ── Field wrapper ─────────────────────────────────────────── */
export function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{
        display: "block",
        fontFamily: "'Barlow', sans-serif",
        fontSize: 10, fontWeight: 700,
        letterSpacing: "0.14em", textTransform: "uppercase",
        color: "var(--damage-sand-dk)",
      }}>
        {label}
        {required && <span style={{ color: "#e05a54", marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

/* ── Stat badge ────────────────────────────────────────────── */
export function StatBadge({
  value,
  label,
}: {
  value: number | string;
  label: string;
}) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      gap: 6,
      background: "var(--bg-carbon)",
      border: "1px solid var(--damage-border)",
      padding: "16px 24px",
      borderRadius: 6,
    }}>
      <span style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: 26, letterSpacing: "0.06em",
        color: "var(--damage-sand)",
        lineHeight: 1,
      }}>
        {value}
      </span>
      <span style={{
        fontFamily: "'Barlow', sans-serif",
        fontSize: 10, fontWeight: 700,
        letterSpacing: "0.14em", textTransform: "uppercase",
        color: "var(--damage-sand-dk)",
      }}>
        {label}
      </span>
    </div>
  );
}

/* ── Pagination ────────────────────────────────────────────── */
export function Pagination({
  page,
  total,
  pageSize,
  onChange,
}: {
  page: number;
  total: number;
  pageSize: number;
  onChange: (p: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
    .reduce<(number | "…")[]>((acc, n, i, arr) => {
      if (i > 0 && n - (arr[i - 1] as number) > 1) acc.push("…");
      acc.push(n);
      return acc;
    }, []);

  const btnBase: React.CSSProperties = {
    minWidth: 34, height: 34,
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    background: "none",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 4, cursor: "pointer",
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 14, letterSpacing: "0.06em",
    color: "var(--damage-sand-dk)",
    padding: "0 8px",
    transition: "background 0.15s, color 0.15s, border-color 0.15s",
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      marginTop: 20,
      paddingTop: 16,
      borderTop: "1px solid var(--damage-border)",
    }}>
      <span style={{
        fontFamily: "'Barlow', sans-serif",
        fontSize: 12, fontWeight: 600,
        letterSpacing: "0.04em",
        color: "var(--damage-sand-dk)",
      }}>
        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}{" "}
        <span style={{ color: "var(--text-faint)" }}>de</span>{" "}
        {total}
      </span>

      <div style={{ display: "flex", gap: 4 }}>
        {[
          { label: "«", target: 1,          disabled: page === 1 },
          { label: "‹", target: page - 1,   disabled: page === 1 },
        ].map(({ label, target, disabled }) => (
          <button
            key={label}
            style={{ ...btnBase, opacity: disabled ? 0.25 : 1, cursor: disabled ? "default" : "pointer" }}
            onClick={() => !disabled && onChange(target)}
            disabled={disabled}
          >
            {label}
          </button>
        ))}

        {pages.map((n, i) =>
          n === "…" ? (
            <span key={`e${i}`} style={{
              ...btnBase,
              border: "none",
              color: "var(--text-faint)",
              cursor: "default",
            }}>···</span>
          ) : (
            <button
              key={n}
              onClick={() => onChange(n as number)}
              style={{
                ...btnBase,
                ...(page === n ? {
                  background: "var(--damage-sand)",
                  borderColor: "var(--damage-sand)",
                  color: "var(--damage-black)",
                } : {}),
              }}
            >
              {n}
            </button>
          )
        )}

        {[
          { label: "›", target: page + 1,   disabled: page === totalPages },
          { label: "»", target: totalPages, disabled: page === totalPages },
        ].map(({ label, target, disabled }) => (
          <button
            key={label}
            style={{ ...btnBase, opacity: disabled ? 0.25 : 1, cursor: disabled ? "default" : "pointer" }}
            onClick={() => !disabled && onChange(target)}
            disabled={disabled}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Search bar ────────────────────────────────────────────── */
export function SearchBar({
  value,
  onChange,
  placeholder = "Buscar…",
  loading,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  loading?: boolean;
}) {
  return (
    <div style={{ position: "relative", width: "100%", marginBottom: 16 }}>
      <span style={{
        position: "absolute", left: 13, top: "50%",
        transform: "translateY(-50%)",
        color: "var(--damage-sand-dk)",
        opacity: 0.5,
        pointerEvents: "none",
        display: "flex", alignItems: "center",
      }}>
        <IconSearch />
      </span>

      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: "100%",
          background: "var(--input-bg)",
          border: "1px solid var(--damage-border-md)",
          borderRadius: 6,
          padding: "11px 38px 11px 40px",
          fontFamily: "'Barlow', sans-serif",
          fontSize: 14,
          color: "var(--text-main)",
          outline: "none",
          boxSizing: "border-box",
          transition: "border-color 0.2s, background 0.2s",
        }}
        onFocus={e => {
          e.target.style.borderColor = "var(--damage-sand)";
          e.target.style.background  = "var(--input-bg-focus)";
        }}
        onBlur={e => {
          e.target.style.borderColor = "var(--damage-border-md)";
          e.target.style.background  = "var(--input-bg)";
        }}
      />

      {loading ? (
        <span style={{
          position: "absolute", right: 13, top: "50%",
          transform: "translateY(-50%)",
          width: 14, height: 14,
          border: "2px solid var(--damage-border-md)",
          borderTopColor: "var(--damage-sand)",
          borderRadius: "50%",
          animation: "dmg-spin 0.7s linear infinite",
          display: "block",
        }} />
      ) : value ? (
        <button
          onClick={() => onChange("")}
          aria-label="Limpiar"
          style={{
            position: "absolute", right: 10, top: "50%",
            transform: "translateY(-50%)",
            background: "none", border: "none", cursor: "pointer",
            color: "var(--damage-sand-dk)",
            display: "flex", alignItems: "center",
            padding: 4,
            borderRadius: 4,
            transition: "color 0.15s, background 0.15s",
          }}
        >
          <IconX />
        </button>
      ) : null}
    </div>
  );
}
