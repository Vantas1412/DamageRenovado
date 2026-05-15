// src/context/ThemeContext.tsx
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

type Theme = "light" | "dark";

interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
  isManual: boolean;
  resetAuto: () => void;
}

const ThemeContext = createContext<ThemeCtx>({
  theme: "dark",
  toggle: () => {},
  isManual: false,
  resetAuto: () => {},
});

const STORAGE_KEY = "damage-theme-override";

function getAutoTheme(): Theme {
  const h = new Date().getHours();
  return h >= 7 && h < 20 ? "light" : "dark";
}

function applyTheme(t: Theme) {
  document.documentElement.classList.toggle("light", t === "light");
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
    return saved ?? getAutoTheme();
  });

  const [isManual, setIsManual] = useState<boolean>(() => {
    return !!localStorage.getItem(STORAGE_KEY);
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (isManual) return;
    const id = setInterval(() => {
      setTheme(getAutoTheme());
    }, 60_000);
    return () => clearInterval(id);
  }, [isManual]);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setIsManual(true);
    localStorage.setItem(STORAGE_KEY, next);
  };

  const resetAuto = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsManual(false);
    setTheme(getAutoTheme());
  };

  return (
    <ThemeContext.Provider value={{ theme, toggle, isManual, resetAuto }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

/* ─── ThemeToggle — rediseñado ───────────────────────────── */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle, isManual, resetAuto } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      {/* Botón toggle estilo pill */}
      <button
        onClick={toggle}
        title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"}
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          width: 52,
          height: 28,
          borderRadius: 99,
          border: "1px solid var(--damage-border-md)",
          background: isDark
            ? "rgba(201,169,110,0.08)"
            : "rgba(122,85,32,0.12)",
          cursor: "pointer",
          transition: "background 0.3s, border-color 0.3s",
          flexShrink: 0,
          outline: "none",
        }}
      >
        {/* Icono luna (izquierda) */}
        <span style={{
          position: "absolute", left: 7,
          fontSize: 11,
          opacity: isDark ? 1 : 0.3,
          transition: "opacity 0.3s",
          pointerEvents: "none",
          userSelect: "none",
        }}>🌙</span>

        {/* Icono sol (derecha) */}
        <span style={{
          position: "absolute", right: 7,
          fontSize: 11,
          opacity: isDark ? 0.3 : 1,
          transition: "opacity 0.3s",
          pointerEvents: "none",
          userSelect: "none",
        }}>☀️</span>

        {/* Thumb deslizante */}
        <span style={{
          position: "absolute",
          top: 3,
          left: isDark ? 3 : "calc(100% - 23px)",
          width: 20,
          height: 20,
          borderRadius: "50%",
          background: "var(--color-sand)",
          boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
          transition: "left 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        }} />
      </button>

      {/* Botón "auto" — solo cuando hay override manual */}
      {isManual && (
        <button
          onClick={resetAuto}
          title="Volver al modo automático por hora"
          style={{
            background: "none",
            border: "none",
            padding: "1px 4px",
            cursor: "pointer",
            fontFamily: "'Barlow', sans-serif",
            fontSize: 8,
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "var(--damage-sand-dk)",
            opacity: 0.5,
            transition: "opacity 0.2s",
            lineHeight: 1,
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "0.5")}
        >
          auto
        </button>
      )}
    </div>
  );
}
