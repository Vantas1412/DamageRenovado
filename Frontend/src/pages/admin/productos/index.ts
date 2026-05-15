// src/pages/admin/productos/styles/index.ts

export const S = {
  input: {
    width: "100%",
    background: "var(--input-bg)",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 5,
    padding: "11px 14px",
    fontFamily: "'Barlow', sans-serif",
    fontSize: 14,
    color: "var(--text-main)",
    outline: "none",
    boxSizing: "border-box" as const,
    transition: "border-color 0.2s, background 0.2s",
  } as React.CSSProperties,

  label: {
    display: "block",
    fontFamily: "'Barlow', sans-serif",
    fontSize: 10, fontWeight: 700,
    letterSpacing: "0.14em", textTransform: "uppercase" as const,
    color: "var(--damage-sand-dk)",
  } as React.CSSProperties,

  btnPrimary: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    padding: "11px 22px",
    background: "var(--damage-sand)",
    color: "var(--damage-black)",
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 15, letterSpacing: "0.1em",
    border: "none", borderRadius: 5, cursor: "pointer",
    transition: "background 0.2s",
    whiteSpace: "nowrap" as const,
  } as React.CSSProperties,

  btnSecondary: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    padding: "11px 22px",
    background: "none",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 5, cursor: "pointer",
    fontFamily: "'Barlow', sans-serif",
    fontSize: 12, fontWeight: 700,
    letterSpacing: "0.08em", textTransform: "uppercase" as const,
    color: "var(--text-muted)",
    transition: "color 0.15s, border-color 0.15s",
  } as React.CSSProperties,

  iconBtn: {
    width: 34, height: 34,
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    background: "var(--input-bg)",
    border: "1px solid var(--damage-border-md)",
    borderRadius: 5, cursor: "pointer",
    color: "var(--damage-sand-dk)",
    transition: "background 0.15s, color 0.15s",
  } as React.CSSProperties,
};
