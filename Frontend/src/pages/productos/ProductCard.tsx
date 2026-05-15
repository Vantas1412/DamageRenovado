/* ─── ProductCard.tsx ─────────────────────────────────────────── */
import type { ProductoWithImagenes, TipoPrecio } from "../../types/types";
import { CatIcon } from "./catIcons";
import { Ico } from "./icons";
import { getFirstImage } from "./helpers";

interface Props {
  product:     ProductoWithImagenes;
  viewMode:    "grid" | "list";
  onOpenModal: (p: ProductoWithImagenes) => void;
  onNavigate:  (path: string) => void;
}

/** Extrae el nombre de la categoría (compatible con estructura nueva y vieja) */
function getCategoryName(p: ProductoWithImagenes): string {
  if (typeof p.categoria === 'object' && p.categoria?.nombre) {
    return p.categoria.nombre;
  }
  return (p as any).categoria ?? 'Sin categoría';
}

/** Extrae el nombre de la subcategoría (si existe) */
function getSubcategoryName(p: ProductoWithImagenes): string | null {
  if (p.subcategoria && typeof p.subcategoria === 'object' && p.subcategoria.nombre) {
    return p.subcategoria.nombre;
  }
  return null;
}

/** Devuelve la lista de precios disponibles, con indicación de cuál es el mínimo */
function getPreciosList(product: ProductoWithImagenes) {
  const prices: { tipo: string; valor: number }[] = [];
  if (product.precio_unidad !== null && product.precio_unidad !== undefined)
    prices.push({ tipo: "Unidad", valor: product.precio_unidad });
  if (product.precio_docena !== null && product.precio_docena !== undefined)
    prices.push({ tipo: "Docena", valor: product.precio_docena });
  if (product.precio_cien !== null && product.precio_cien !== undefined)
    prices.push({ tipo: "Cien", valor: product.precio_cien });

  const minVal = prices.length > 0 ? Math.min(...prices.map(p => p.valor)) : null;
  return { prices, minVal };
}

export function ProductCard({ product, viewMode, onOpenModal, onNavigate }: Props) {
  const firstImage = getFirstImage(product);
  const imgCount   = product.imagenes?.length ?? 0;
  const isList     = viewMode === "list";
  const { prices, minVal } = getPreciosList(product);

  const categoryName = getCategoryName(product);
  const subcategoryName = getSubcategoryName(product);

  return (
    <div className={[
      "group relative flex transition-colors duration-200 overflow-hidden",
      "bg-[var(--damage-carbon)] hover:bg-[var(--damage-charcoal)]",
      isList ? "flex-col sm:flex-row" : "flex-col",
    ].join(" ")}>

      {/* ── Zona de imagen ── */}
      <div className={[
        "relative flex-shrink-0 overflow-hidden bg-[var(--input-bg)]",
        isList
          ? "w-full h-[220px] sm:w-[180px] sm:h-auto sm:self-stretch"
          : "h-[230px] sm:h-[240px]",
      ].join(" ")}>

        {/* Foto */}
        {firstImage ? (
          <img
            src={firstImage}
            alt={product.descripcion}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-['Bebas_Neue'] text-6xl tracking-wide text-[var(--damage-border-md)]">
            {product.descripcion[0].toUpperCase()}
          </div>
        )}

        {/* Badges: categoría + subcategoría (si existe) */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {/* Categoría */}
          <div className="flex items-center gap-1 px-2 py-1 rounded-sm backdrop-blur-md bg-[var(--badge-overlay-bg)] border border-[var(--damage-border-md)] font-['Barlow'] text-[9px] font-semibold tracking-[0.08em] uppercase text-[var(--badge-overlay-text)] pointer-events-none">
            <CatIcon cat={categoryName} />
            {categoryName}
          </div>

          {/* Subcategoría (si existe) */}
          {subcategoryName && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-sm backdrop-blur-md bg-[var(--badge-overlay-bg)] border border-[var(--damage-border-md)] font-['Barlow'] text-[8px] font-semibold tracking-[0.08em] uppercase text-[var(--badge-overlay-text)] pointer-events-none opacity-90">
              {subcategoryName}
            </div>
          )}
        </div>

        {/* Overlay "Consultar" — sube en hover desde el fondo */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-[240ms] ease-out p-3">
          <button
            onClick={() => onNavigate("/contacto")}
            className="flex items-center justify-center gap-2 w-full py-[10px] px-4 rounded-sm border-none cursor-pointer font-['Bebas_Neue'] text-[14px] tracking-[0.1em] bg-[var(--damage-sand)] text-[var(--damage-black)] hover:bg-[var(--damage-sand-lt)] transition-colors duration-200"
          >
            <Ico.Message /> Consultar precio
          </button>
        </div>
      </div>

      {/* ── Cuerpo ── */}
      <div className="flex-1 flex flex-col px-5 pt-4 pb-4">

        {/* Nombre */}
        <p className="font-['Bebas_Neue'] text-[18px] tracking-[0.07em] text-[var(--text-main)] truncate mb-1">
          {product.descripcion}
        </p>

        {/* Categoría · Subcategoría */}
        <p className="flex items-center gap-1 font-['Barlow'] text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--damage-sand-dk)] mb-4">
          <CatIcon cat={categoryName} />
          {categoryName}
          {subcategoryName && (
            <>
              <span className="mx-1 text-[var(--damage-border-md)]">·</span>
              <span className="text-[var(--text-faint)]">{subcategoryName}</span>
            </>
          )}
        </p>

        {/* Separador + fila de acciones */}
        <div className="mt-auto border-t border-[var(--damage-border)] pt-3 flex flex-col gap-3">

          {/* ── Precios ── */}
          {prices.length > 0 ? (
            <div className="flex flex-col gap-1">
              {prices.length > 1 && (
                <span className="font-['Barlow'] text-[9px] tracking-[0.15em] uppercase text-[var(--damage-sand-dk)]">
                  Desde
                </span>
              )}
              <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                {prices.map((p, i) => {
                  const isMin = p.valor === minVal;
                  return (
                    <span key={i} className={`flex items-center gap-1 font-['Barlow'] ${
                      isMin
                        ? "text-[13px] font-bold text-[var(--damage-sand)]"
                        : "text-[11px] text-[var(--text-muted)]"
                    }`}>
                      <span className="text-[10px] uppercase tracking-[0.06em] opacity-75">
                        {p.tipo}:
                      </span>
                      <span className={isMin ? "text-[var(--damage-sand)]" : ""}>
                        ${p.valor.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          ) : (
            <span className="font-['Bebas_Neue'] text-[15px] tracking-[0.1em] text-[var(--damage-sand)]">
              A consultar
            </span>
          )}

          {/* Botones: fotos y cotizar en su propia fila con espacio */}
          <div className="flex items-center justify-between gap-2">

            {/* Botón galería — pill dorado, siempre visible */}
            {imgCount > 0 ? (
              <button
                onClick={() => onOpenModal(product)}
                aria-label={`Ver ${imgCount} imágenes`}
                className="flex items-center gap-[6px] px-[11px] py-[6px] rounded-full border-none cursor-pointer font-['Barlow'] text-[11px] font-bold tracking-[0.04em] bg-[var(--color-sand)] text-[var(--bg-base)] shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-all duration-150 hover:bg-[var(--color-sand-lt)] hover:scale-105 flex-shrink-0"
              >
                <Ico.Images />
                {imgCount} foto{imgCount !== 1 ? "s" : ""}
              </button>
            ) : (
              <span /> /* spacer para mantener cotizar a la derecha */
            )}

            {/* Cotizar */}
            <button
              onClick={() => onNavigate("/contacto")}
              className="flex items-center gap-1 bg-transparent border-none cursor-pointer font-['Barlow'] text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-faint)] hover:text-[var(--damage-sand)] transition-colors duration-150 p-0 flex-shrink-0"
            >
              Cotizar <Ico.Arrow />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}