// src/pages/admin/productos/Primitives.tsx
import { useEffect } from "react";
import { S } from "./index";
import { IconX } from "./IndexIcons";

/* ─── Modal shell ─────────────────────────────────────────── */
export function Modal({
  onClose,
  maxWidth = 540,
  children,
}: {
  onClose: () => void;
  maxWidth?: number;
  children: React.ReactNode;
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
        padding: "20px 16px",
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(8px)",
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        position: "relative", width: "100%", maxWidth, maxHeight: "92vh",
        display: "flex", flexDirection: "column", overflow: "hidden",
        background: "var(--bg-carbon)",
        border: "1px solid var(--damage-border)",
        borderTop: "3px solid var(--damage-sand)",
        borderRadius: 6,
        boxShadow: "var(--shadow-modal)",
        animation: "dmg-fade-up 0.22s ease both",
      }}>
        {children}
      </div>
    </div>
  );
}

/* ─── ModalHeader ─────────────────────────────────────────── */
export function ModalHeader({
  title,
  subtitle,
  onClose,
  actions,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  actions?: React.ReactNode;
}) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", justifyContent: "space-between",
      gap: 12, padding: "20px 24px",
      borderBottom: "1px solid var(--damage-border)",
      background: "rgba(0,0,0,0.18)", flexShrink: 0,
    }}>
      <div style={{ minWidth: 0 }}>
        <h3 style={{
          fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: "0.1em",
          color: "var(--text-main)", margin: 0, lineHeight: 1,
        }}>{title}</h3>
        {subtitle && (
          <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 12, color: "var(--text-faint)", marginTop: 5 }}>
            {subtitle}
          </p>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        {actions}
        <button onClick={onClose} style={S.iconBtn}><IconX /></button>
      </div>
    </div>
  );
}

/* ─── ModalBody ───────────────────────────────────────────── */
export function ModalBody({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>
      {children}
    </div>
  );
}

/* ─── ModalFooter ─────────────────────────────────────────── */
export function ModalFooter({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10,
      padding: "16px 24px",
      borderTop: "1px solid var(--damage-border)",
      background: "rgba(0,0,0,0.18)", flexShrink: 0,
    }}>
      {children}
    </div>
  );
}

/* ─── Field wrapper ───────────────────────────────────────── */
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
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <label style={S.label}>
        {label}{required && <span style={{ color: "#e05a54", marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

/* ─── Form primitives ─────────────────────────────────────── */
export function InputEl(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{ ...S.input, ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; e.target.style.background = "var(--input-bg-focus)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; e.target.style.background = "var(--input-bg)"; }}
    />
  );
}

export function SelectEl(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      style={{ ...S.input, appearance: "none", cursor: "pointer", ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; }}
    />
  );
}

export function TextareaEl(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      style={{ ...S.input, resize: "none", lineHeight: 1.65, ...props.style }}
      onFocus={e => { e.target.style.borderColor = "var(--damage-sand)"; e.target.style.background = "var(--input-bg-focus)"; }}
      onBlur={e  => { e.target.style.borderColor = "var(--damage-border-md)"; e.target.style.background = "var(--input-bg)"; }}
    />
  );
}
