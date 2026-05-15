/* ─── helpers.ts ────────────────────────────────────────────────
   Utilidades puras del módulo Productos (sin JSX).
──────────────────────────────────────────────────────────────── */
import type { ProductoWithImagenes } from "../../types/types";

const API = import.meta.env.VITE_API_URL as String;

export function getFirstImage(product: ProductoWithImagenes): string | null {
  if (product.imagen_principal && typeof product.imagen_principal === "object") {
    const ip = product.imagen_principal as { url?: string; imagen_path?: string };
    if (ip.url) return ip.url;
    if (ip.imagen_path)
      return ip.imagen_path.startsWith("http") ? ip.imagen_path : `${API}/${ip.imagen_path}`;
  }
  if (!product.imagenes?.length) return null;
  let path = product.imagenes[0].url || product.imagenes[0].imagen_path;
  if (path.startsWith("http")) return path;
  path = path.replace(/^\/+/, "");
  if (!path.startsWith("productos/")) path = "productos/" + path;
  return `${API}/${path}`;
}
