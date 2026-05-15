/* ─── SkeletonCard.tsx ──────────────────────────────────────── */

export function SkeletonCard() {
  const shimmer =
    "animate-pulse bg-[var(--border)] rounded-sm";

  return (
    <div className="flex flex-col bg-[var(--damage-carbon)] overflow-hidden pointer-events-none">
      {/* imagen */}
      <div className="h-[230px] w-full bg-[var(--border)] animate-pulse" />

      {/* body */}
      <div className="flex flex-col gap-2 p-4">
        <div className={`h-[14px] w-[70%] ${shimmer}`} />
        <div className={`h-[11px] w-[40%] ${shimmer}`} />
        <div className="flex justify-between mt-4 pt-3 border-t border-[var(--damage-border)]">
          <div className={`h-[12px] w-[30%] ${shimmer}`} />
          <div className={`h-[12px] w-[20%] ${shimmer}`} />
        </div>
      </div>
    </div>
  );
}
