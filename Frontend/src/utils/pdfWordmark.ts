// utils/pdfWordmark.ts
// Convierte /Nombre.png (negro sobre transparente) a data URL dorado
// para usar en react-pdf (que no soporta filtros CSS).
//
// Técnica canvas: dibuja la imagen, luego pinta el color arena
// usando compositing "source-in" → solo colorea los píxeles opacos.

const SAND = "#C9A96E";

let _cache: string | null = null;

export async function getWordmarkDataUrl(): Promise<string> {
  if (_cache) return _cache;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width  = img.naturalWidth  || 1200;
      canvas.height = img.naturalHeight || 256;
      const ctx = canvas.getContext("2d")!;

      // Paso 1: dibujar el original (negro/grafito sobre alpha)
      ctx.drawImage(img, 0, 0);

      // Paso 2: pintar el color dorado solo donde hay píxeles
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = SAND;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      _cache = canvas.toDataURL("image/png");
      resolve(_cache);
    };

    img.onerror = () => {
      // Fallback: retornar cadena vacía (react-pdf lo ignora)
      resolve("");
    };

    img.src = "/Nombre.png";
  });
}
