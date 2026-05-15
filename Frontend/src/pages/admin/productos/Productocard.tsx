// src/pages/admin/productos/components/ProductoCard.tsx
import type { Imagen, ProductoWithImagenes } from "../../../types/types";
import { getSrc, getPrincipalId } from "./utils";
import { S } from "./index";
import { IconStar, IconImageLg, IconImage, IconEdit, IconTrash } from "./IndexIcons";

function cardImg(prod: ProductoWithImagenes): Imagen | undefined {
  const imgs = prod.imagenes ?? [];
  if (!imgs.length) return undefined;
  const pid = getPrincipalId(prod);
  if (pid) {
    const p = imgs.find(i => i.id === pid);
    if (p) return p;
  }
  return imgs[0];
}

function getPreciosDisponibles(prod: ProductoWithImagenes) {
  const items: { tipo: string; valor: number }[] = [];
  if (prod.precio_unidad != null) items.push({ tipo: 'Unidad', valor: prod.precio_unidad });
  if (prod.precio_docena != null) items.push({ tipo: 'Docena', valor: prod.precio_docena });
  if (prod.precio_cien   != null) items.push({ tipo: 'Cien',   valor: prod.precio_cien   });
  return items;
}

// FIX: función segura para extraer el nombre desde el campo relacional.
// La API puede devolver prod.categoria como objeto { id, nombre, ... } o como undefined/null.
// Si se renderizaba el objeto directamente React lanzaba:
//   "Objects are not valid as a React child (found: object with keys {id, nombre, ...})"
function resolveNombre(
  campo: unknown,
  fallbackId: number | null | undefined,
  prefix: string
): string | null {
  // Caso 1: la API populó la relación → es un objeto con .nombre
  if (campo && typeof campo === "object" && "nombre" in (campo as object)) {
    const nombre = (campo as { nombre: unknown }).nombre;
    if (typeof nombre === "string" && nombre.trim() !== "") return nombre;
  }
  // Caso 2: solo tenemos el ID (la API no populó la relación)
  if (fallbackId != null) return `${prefix} #${fallbackId}`;
  // Caso 3: ni campo ni id → no hay nada que mostrar
  return null;
}

export function ProductoCard({
  prod,
  onImages,
  onEdit,
  onDelete,
}: {
  prod: ProductoWithImagenes;
  onImages: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const img     = cardImg(prod);
  const imgs    = prod.imagenes?.length ?? 0;
  const hasPrin = getPrincipalId(prod) !== null;
  const precios = getPreciosDisponibles(prod);
  const minVal  = precios.length > 0 ? Math.min(...precios.map(p => p.valor)) : null;

  // FIX: usar resolveNombre — nunca renderiza un objeto, siempre devuelve string | null
  const catNombre    = resolveNombre(prod.categoria,    prod.categoria_id,    "Cat") ?? `Cat #${prod.categoria_id}`;
  const subcatNombre = resolveNombre(prod.subcategoria, prod.subcategoria_id, "Sub");

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "60px minmax(0,1fr) auto",
        alignItems: "center",
        gap: 10,
        padding: "10px 10px",
        background: "var(--damage-carbon)",
        border: "1px solid var(--damage-border)",
        borderRadius: 2,
        transition: "border-color 0.15s, background 0.15s",
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--damage-border-md)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--damage-border)"; }}
    >
      {/* Thumbnail */}
      <div
        onClick={onImages}
        style={{
          position: "relative", width: 60, height: 60, flexShrink: 0, minWidth: 60,
          overflow: "hidden", cursor: "pointer",
          border: "1px solid var(--damage-border-md)", borderRadius: 2,
          background: "rgba(201,169,110,0.04)",
        }}
      >
        {img ? (
          <img src={getSrc(img)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }}
            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
        ) : (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", color: "rgba(201,169,110,0.2)" }}>
            <IconImageLg />
          </div>
        )}
        {hasPrin && <span style={{ position: "absolute", top: 4, left: 4, color: "var(--damage-sand)" }}><IconStar /></span>}
        {imgs > 1 && (
          <span style={{
            position: "absolute", bottom: 3, right: 3,
            background: "rgba(0,0,0,0.75)", fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 10, letterSpacing: "0.06em", color: "var(--damage-sand)",
            padding: "1px 5px", borderRadius: 2,
          }}>+{imgs - 1}</span>
        )}
        {imgs === 0 && (
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0,
            background: "rgba(192,80,74,0.85)", fontFamily: "'Barlow', sans-serif",
            fontSize: 8, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase",
            color: "white", textAlign: "center", padding: "3px 0",
          }}>Sin foto</div>
        )}
      </div>

      {/* Info */}
      <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4, overflow: "hidden" }}>
        {/* Categoría + Subcategoría */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {/* FIX: catNombre es string garantizado — nunca puede ser un objeto */}
          <span style={{
            display: "inline-flex", padding: "2px 8px",
            background: "rgba(201,169,110,0.10)", border: "1px solid rgba(201,169,110,0.22)", borderRadius: 2,
            fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700,
            letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--damage-sand)",
          }}>{catNombre}</span>

          {/* FIX: subcatNombre es string | null — solo renderiza si es string */}
          {subcatNombre && (
            <span style={{
              display: "inline-flex", padding: "2px 8px",
              background: "rgba(201,169,110,0.05)", border: "1px solid rgba(201,169,110,0.12)", borderRadius: 2,
              fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 600,
              letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--damage-sand-dk)",
            }}>{subcatNombre}</span>
          )}
        </div>

        {/* Descripción — FIX: String() garantiza que nunca se renderice un objeto */}
        <p style={{
          fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: "0.06em",
          color: "var(--text-main)", margin: 0,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{String(prod.descripcion ?? '')}</p>

        {/* Precios + metadatos */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "0 12px" }}>
          {precios.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0 8px" }}>
              {precios.map((p, i) => {
                const isMin = p.valor === minVal;
                return (
                  <span key={i} style={{
                    fontFamily: "'Barlow', sans-serif", fontSize: isMin ? 12 : 10,
                    fontWeight: isMin ? 700 : 400,
                    color: isMin ? "var(--damage-sand)" : "var(--text-muted)",
                    whiteSpace: "nowrap",
                  }}>
                    <span style={{ opacity: 0.65, fontSize: 9, marginRight: 2 }}>{p.tipo}:</span>
                    Bs. {p.valor.toFixed(2)}
                  </span>
                );
              })}
            </div>
          ) : (
            <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "var(--text-faint)", fontStyle: "italic" }}>
              Sin precio
            </span>
          )}

          <span style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "var(--text-faint)", whiteSpace: "nowrap" }}>
            <span style={{ margin: "0 4px", opacity: 0.4 }}>·</span>
            {imgs} foto{imgs !== 1 ? "s" : ""}
            <span style={{ margin: "0 4px", opacity: 0.4 }}>·</span>
            #{prod.id}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
        <div style={{ position: "relative" }}>
          <button title="Imágenes" onClick={onImages} style={S.iconBtn}><IconImage /></button>
          {imgs > 0 && (
            <span style={{
              position: "absolute", top: -4, right: -4,
              background: "var(--damage-sand)", color: "var(--damage-black)",
              fontFamily: "'Bebas Neue', sans-serif", fontSize: 10, letterSpacing: "0.04em",
              minWidth: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: 2, padding: "0 3px", pointerEvents: "none",
            }}>{imgs}</span>
          )}
        </div>
        <button title="Editar" onClick={onEdit} style={S.iconBtn}><IconEdit /></button>
        <button title="Eliminar" onClick={onDelete}
          style={{ ...S.iconBtn, background: "rgba(192,80,74,0.08)", borderColor: "rgba(192,80,74,0.2)", color: "#c0504a" }}
        ><IconTrash /></button>
      </div>
    </div>
  );
}
