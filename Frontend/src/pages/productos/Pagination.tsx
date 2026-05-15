/* ─── Pagination.tsx ────────────────────────────────────────────
   Paginación con ellipsis y scroll-to-top al cambiar de página.
──────────────────────────────────────────────────────────────── */

interface Props {
  current:    number;
  total:      number;
  totalItems: number;
  onChange:   (n: number) => void;
}

export function Pagination({ current, total, totalItems, onChange }: Props) {
  if (total <= 1) return null;

  const go = (n: number) => {
    onChange(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Clases base para los botones de página
  const btnBase =
    "min-w-[34px] h-[34px] inline-flex items-center justify-center px-[6px] " +
    "border border-[var(--damage-border-md)] rounded-sm cursor-pointer " +
    "font-['Bebas_Neue'] text-[14px] tracking-[0.06em] bg-transparent " +
    "text-[var(--damage-sand-dk)] transition-all duration-150 " +
    "hover:bg-[var(--input-bg)] hover:border-[var(--damage-sand)] hover:text-[var(--damage-sand)] " +
    "disabled:opacity-25 disabled:cursor-default";

  const btnActive =
    "!bg-[var(--damage-sand)] !border-[var(--damage-sand)] !text-[var(--damage-black)]";

  return (
    <div className="mt-7 pt-7 border-t border-[var(--damage-border)]">
      <div className="flex items-center justify-center gap-1">
        {/* Anterior */}
        <button className={btnBase} disabled={current === 1} onClick={() => go(current - 1)}>
          ‹
        </button>

        {/* Números */}
        {Array.from({ length: total }, (_, i) => i + 1).map(n => {
          const show      = n === 1 || n === total || Math.abs(n - current) <= 1;
          const ellipsis  = !show && (n === current - 2 || n === current + 2);
          if (ellipsis) return (
            <span key={n} className="px-1 text-[12px] text-[var(--damage-sand-dk)] opacity-50">···</span>
          );
          if (!show) return null;
          return (
            <button
              key={n}
              onClick={() => go(n)}
              className={[btnBase, n === current ? btnActive : ""].join(" ")}
            >
              {n}
            </button>
          );
        })}

        {/* Siguiente */}
        <button className={btnBase} disabled={current === total} onClick={() => go(current + 1)}>
          ›
        </button>
      </div>

      {/* Info */}
      <p className="mt-[10px] text-center font-['Barlow'] text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--damage-sand-dk)]">
        Página{" "}
        <span className="text-[var(--damage-sand)]">{current}</span>
        {" "}de{" "}
        <span className="text-[var(--damage-sand)]">{total}</span>
        {" · "}
        <span className="text-[var(--damage-sand)]">{totalItems}</span>
        {" "}producto{totalItems !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
