// src/pages/admin/productos/utils.ts
import type { Imagen, ProductoWithImagenes } from "../../../types/types";

export const BASE_URL  = import.meta.env.VITE_API_URL as String;
export const PAGE_SIZE = 10;

export type ToastFn = (msg: string, type?: "ok" | "err" | "info") => void;

/** Devuelve la URL absoluta de una imagen */
export function getSrc(img: Imagen): string {
  if (img.url) return img.url;
  let p = img.imagen_path ?? "";
  if (p.startsWith("http")) return p;
  p = p.replace(/^\/+/, "");
  if (!p.startsWith("productos/")) p = "productos/" + p;
  return `${BASE_URL}/${p}`;
}

/** Devuelve el id de la imagen principal de un producto (o null) */
export function getPrincipalId(p: ProductoWithImagenes): number | null {
  if (!p.imagen_principal) return null;
  if (typeof p.imagen_principal === "object") return p.imagen_principal.id;
  return p.imagen_principal as unknown as number;
}