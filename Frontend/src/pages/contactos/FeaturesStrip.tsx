// components/FeaturesStrip.tsx
import { IconFabric, IconPrint, IconPackage } from "./ContactIcons";

const FEATURES = [
  { Icon: IconFabric,  text: "Confección en tocuyo de calidad" },
  { Icon: IconPrint,   text: "Sublimación HD full color" },
  { Icon: IconPackage, text: "Pedidos al por mayor" },
];

export default function FeaturesStrip() {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px 52px" }}>
      <div style={{
        display: "flex",
        flexWrap: "wrap" as const,
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid var(--damage-border)",
        background: "var(--bg-carbon)",
        borderRadius: 6,
        padding: "18px 32px",
        transition: "background 0.35s ease",
      }}>
        {FEATURES.map(({ Icon, text }, i) => (
          <div
            key={text}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 28px",
              borderLeft: i > 0 ? "1px solid var(--damage-border)" : "none",
            }}
          >
            <span style={{ flexShrink: 0, color: "var(--damage-sand)" }}>
              <Icon />
            </span>
            <span style={{
              whiteSpace: "nowrap" as const,
              fontFamily: "'Barlow', sans-serif",
              fontSize: 12, fontWeight: 600,
              letterSpacing: "0.05em",
              color: "var(--text-muted)",
            }}>
              {text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
