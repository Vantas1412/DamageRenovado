/* ─── CategoryChips.tsx ─────────────────────────────────────────
   Chips scrollables horizontales para selección de categoría
   en móvil (visible solo en md:hidden, ver Productos.tsx).
──────────────────────────────────────────────────────────────── */
import { useEffect, useRef } from "react";
import { CatIcon } from "./catIcons";

interface Props {
  categories: string[];
  active:     string;
  counts:     (cat: string) => number;
  onChange:   (cat: string) => void;
}

export function CategoryChips({ categories, active, counts, onChange }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);

  // Desplazar el chip activo al centro al cambiar
  useEffect(() => {
    const chip = wrapRef.current?.querySelector("[data-active='true']") as HTMLElement | null;
    chip?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [active]);

  return (
    <div
      ref={wrapRef}
      className="flex gap-[6px] overflow-x-auto px-5 py-[10px] border-t border-[var(--damage-border)] scrollbar-none [-webkit-overflow-scrolling:touch] md:hidden"
      style={{ scrollbarWidth: "none" }}
    >
      {categories.map(cat => {
        const isActive = cat === active;
        return (
          <button
            key={cat}
            data-active={isActive}
            onClick={() => onChange(cat)}
            className={[
              "inline-flex items-center gap-[5px] px-3 py-[7px] rounded-full flex-shrink-0 border",
              "font-['Barlow'] text-[11px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap",
              "transition-all duration-200 cursor-pointer",
              isActive
                ? "bg-[var(--color-sand)] border-[var(--color-sand)] text-[var(--bg-base)]"
                : "bg-[var(--bg-carbon)] border-[var(--damage-border-md)] text-[var(--text-muted)] hover:text-[var(--damage-sand)] hover:border-[var(--border-md)]",
            ].join(" ")}
          >
            <CatIcon cat={cat} />
            {cat}
            <span className={["text-[9px]", isActive ? "opacity-70" : "opacity-50"].join(" ")}>
              {counts(cat)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
