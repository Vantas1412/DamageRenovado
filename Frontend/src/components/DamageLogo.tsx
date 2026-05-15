// src/components/DamageLogo.tsx
// Ícono cuadrado del logo (public/logo.png)
// + wordmark tipográfico (public/Nombre.png) con colores reactivos al tema

import { useTheme } from "../context/ThemeContext";

interface DamageLogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
}

/* ─── Ícono (el logo cuadrado del gato) ────────────────────── */
export default function DamageLogo({ size = 40, className = "" }: DamageLogoProps) {
  return (
    <img
      src="/logo.png"
      alt="DAMAGE"
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: "cover",
        borderRadius: "4px",
        flexShrink: 0,
        display: "block",
        boxShadow: "0 1px 6px rgba(0,0,0,0.22)",
      }}
    />
  );
}

/* ─── Wordmark (Nombre.png) con color reactivo al tema ──────
 *
 *  La imagen es negra/grafito sobre fondo transparente.
 *  • Modo oscuro  → queremos dorado #C9A96E
 *    filter: brightness(0) saturate(100%) + tinte dorado
 *  • Modo claro   → queremos grafito oscuro #2a1f0e
 *    filter: brightness(0) + ligera opacidad
 *
 *  Técnica: brightness(0) convierte todo a negro puro,
 *  luego invert+sepia+saturate+hue-rotate da el tinte dorado.
 * ─────────────────────────────────────────────────────────── */
interface WordmarkProps {
  height?: number;          // altura en px; ancho es proporcional (≈ 4.7:1)
  className?: string;
}

export function DamageWordmark({ height = 28, className = "" }: WordmarkProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const filter = isDark
    // negro → dorado cálido #C9A96E
    ? "brightness(0) saturate(100%) invert(72%) sepia(28%) saturate(600%) hue-rotate(5deg) brightness(98%)"
    // negro → grafito oscuro #2a1f0e  (solo reduce brillo, queda casi negro)
    : "brightness(0) opacity(0.82)";

  return (
    <img
      src="/Nombre.png"
      alt="DAMAGE"
      height={height}
      style={{
        height,
        width: "auto",
        display: "block",
        flexShrink: 0,
        filter,
        transition: "filter 0.4s ease",
      }}
      className={className}
    />
  );
}
