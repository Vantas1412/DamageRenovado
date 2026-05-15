import { pdf } from "@react-pdf/renderer";
import ReciboPDF from "./Recibopdf";
import { apiService } from "../../../services/apiService";
import type { TrabajoWithRelaciones } from "../../../types/types";
import { getWordmarkDataUrl } from "../../../utils/pdfWordmark";

export async function descargarReciboPDF(trabajo: TrabajoWithRelaciones) {
  // Asegura que cada producto tenga su información completa
  const productosCompletos = await Promise.all(
    (trabajo.productos ?? []).map(async (tp) => {
      if (tp.producto) return tp;
      const prodCompleto = await apiService.getProducto(tp.producto_id);
      return { ...tp, producto: prodCompleto };
    })
  );

  const trabajoCompleto: TrabajoWithRelaciones = {
    ...trabajo,
    productos: productosCompletos,
  };

  // Generar wordmark dorado para el PDF
  const wordmarkUrl = await getWordmarkDataUrl().catch(() => "");

  const blob = await pdf(
    <ReciboPDF trabajo={trabajoCompleto} wordmarkUrl={wordmarkUrl} />
  ).toBlob();

  const url  = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Recibo_${trabajo.id}_${(trabajo.nombre_cliente ?? "cliente").replace(/\s+/g, "_")}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
