// src/pages/admin/productos/Watermark.ts
//
// Assets requeridos en /public/:
//   /public/Fondo_watermark.png  → marca de agua de fondo (RGBA)
//   /public/qr.png               → esquina superior derecha
//   /public/Nombre.png           → imagen centrada abajo

const FONDO_URL  = "/Fondo_watermark.png";
const QR_URL     = "/qr.png";
const NOMBRE_URL = "/Nombre.png";

// ── Ajusta estos valores ──────────────────────────────────────────────────────
const FONDO_OPACITY          = 0.50;
const QR_SIZE_RATIO          = 0.20;
const QR_MARGIN              = 14;
const NOMBRE_WIDTH_RATIO     = 0.50;   // ← subido de 0.40 a 0.50 (más grande)
const NOMBRE_MARGIN_BOTTOM   = 0.03;
const OUTPUT_QUALITY         = 0.92;

// Color beige dorado más vibrante y notorio
const BEIGE_HEX = "#E8D5A3";

// Sombra detrás del nombre (px de expansión y desenfoque)
const NOMBRE_SHADOW_BLUR     = 18;    // px de blur de la sombra
const NOMBRE_SHADOW_ALPHA    = 0.55;  // opacidad de la sombra oscura
// ─────────────────────────────────────────────────────────────────────────────

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload  = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar: ${src}`));
    img.src = src;
  });
}

function fileToImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload  = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo leer el archivo")); };
    img.src = url;
  });
}

// Convierte una imagen a un color sólido manteniendo su silueta/opacidad
function recolorImage(
  sourceImg: HTMLImageElement,
  colorHex: string,
  drawWidth: number,
  drawHeight: number
): HTMLCanvasElement {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = drawWidth;
  tempCanvas.height = drawHeight;
  const tctx = tempCanvas.getContext("2d")!;

  tctx.drawImage(sourceImg, 0, 0, drawWidth, drawHeight);

  const imageData = tctx.getImageData(0, 0, drawWidth, drawHeight);
  const data = imageData.data;

  const r = parseInt(colorHex.slice(1, 3), 16);
  const g = parseInt(colorHex.slice(3, 5), 16);
  const b = parseInt(colorHex.slice(5, 7), 16);

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha > 0) {
      data[i]     = r;
      data[i + 1] = g;
      data[i + 2] = b;
      // alpha se mantiene igual
    }
  }

  tctx.putImageData(imageData, 0, 0);
  return tempCanvas;
}

// Dibuja una sombra difusa oscura detrás de una imagen (canvas)
function drawShadowBehind(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  x: number,
  y: number,
  blur: number,
  shadowAlpha: number
): void {
  ctx.save();
  ctx.filter = `blur(${blur}px)`;
  ctx.globalAlpha = shadowAlpha;
  // Dibujar el canvas fuente como sombra oscura usando composite
  ctx.globalCompositeOperation = "multiply"; // oscurece el fondo
  // Creamos un canvas negro con la silueta del nombre
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width  = sourceCanvas.width  + blur * 4;
  shadowCanvas.height = sourceCanvas.height + blur * 4;
  const sctx = shadowCanvas.getContext("2d")!;
  sctx.drawImage(sourceCanvas, blur * 2, blur * 2);
  // Recolorear la sombra a negro
  const sd = sctx.getImageData(0, 0, shadowCanvas.width, shadowCanvas.height);
  for (let i = 0; i < sd.data.length; i += 4) {
    if (sd.data[i + 3] > 0) {
      sd.data[i] = sd.data[i + 1] = sd.data[i + 2] = 0;
    }
  }
  sctx.putImageData(sd, 0, 0);
  ctx.drawImage(shadowCanvas, x - blur * 2, y - blur * 2);
  ctx.restore();
}

export async function applyWatermark(
  originalFile: File,
  outputFormat: "image/jpeg" | "image/png" = "image/jpeg"
): Promise<File> {
  const [sourceImg, fondoImg, qrImg, nombreImg] = await Promise.all([
    fileToImage(originalFile),
    loadImage(FONDO_URL).catch(() => null),
    loadImage(QR_URL).catch(() => null),
    loadImage(NOMBRE_URL).catch(() => null),
  ]);

  const canvas  = document.createElement("canvas");
  canvas.width  = sourceImg.naturalWidth;
  canvas.height = sourceImg.naturalHeight;
  const ctx     = canvas.getContext("2d")!;
  const W = canvas.width;
  const H = canvas.height;

  // 1. Imagen original
  ctx.drawImage(sourceImg, 0, 0);

  // 2. Fondo_watermark.png
  if (fondoImg) {
    const fondoAspect  = fondoImg.naturalWidth / fondoImg.naturalHeight;
    const canvasAspect = W / H;
    let fondoW: number, fondoH: number;
    if (fondoAspect > canvasAspect) {
      fondoH = H; fondoW = fondoH * fondoAspect;
    } else {
      fondoW = W; fondoH = fondoW / fondoAspect;
    }
    ctx.save();
    ctx.globalAlpha = FONDO_OPACITY;
    ctx.drawImage(fondoImg, (W - fondoW) / 2, (H - fondoH) / 2, fondoW, fondoH);
    ctx.restore();
  }

  // 3. qr.png — esquina superior derecha
  if (qrImg) {
    const qrSize = Math.round(W * QR_SIZE_RATIO);
    ctx.save();
    ctx.globalAlpha = 1.0;
    ctx.drawImage(qrImg, W - qrSize - QR_MARGIN, QR_MARGIN, qrSize, qrSize);
    ctx.restore();
  }

  // 4. Nombre.png — centrado abajo, beige notorio con sombra oscura
  if (nombreImg) {
    const nombreW = Math.round(W * NOMBRE_WIDTH_RATIO);
    const nombreH = Math.round(nombreW * (nombreImg.naturalHeight / nombreImg.naturalWidth));
    const nombreX = Math.round((W - nombreW) / 2);
    const nombreY = Math.round(H - nombreH - H * NOMBRE_MARGIN_BOTTOM);

    // Canvas recoloreado en beige dorado
    const beigeCanvas = recolorImage(nombreImg, BEIGE_HEX, nombreW, nombreH);

    // Paso 1: sombra oscura difusa detrás (para contraste en fondos claros)
    drawShadowBehind(ctx, beigeCanvas, nombreX, nombreY, NOMBRE_SHADOW_BLUR, NOMBRE_SHADOW_ALPHA);

    // Paso 2: nombre beige encima
    ctx.save();
    ctx.globalAlpha = 1.0;
    ctx.drawImage(beigeCanvas, nombreX, nombreY);
    ctx.restore();
  }

  // 5. Canvas → Blob → File
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => b ? resolve(b) : reject(new Error("Canvas toBlob devolvió null")),
      outputFormat,
      OUTPUT_QUALITY
    );
  });

  const ext      = outputFormat === "image/png" ? ".png" : ".jpg";
  const baseName = originalFile.name.replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}${ext}`, { type: outputFormat });
}