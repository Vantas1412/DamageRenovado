import { pdf } from "@react-pdf/renderer";
import CotizacionPDF from "./CotizacionPDF";
import { apiService } from "../../../services/apiService";
import type { CotizacionWithRelaciones } from "../../../types/types";

export async function descargarCotizacionPDF(cot: CotizacionWithRelaciones) {
  // Asegura que cada producto tenga sus imágenes cargadas
  const productosCompletos = await Promise.all(
    (cot.productos ?? []).map(async (cp) => {
      // Si ya tiene imagenes, se salta. Si no, pide el producto completo.
      if (cp.producto && cp.producto.imagenes && cp.producto.imagenes.length > 0) {
        return cp;
      }
      const prodCompleto = await apiService.getProducto(cp.producto_id);
      return { ...cp, producto: prodCompleto };
    })
  );

  const cotCompleta: CotizacionWithRelaciones = {
    ...cot,
    productos: productosCompletos,
  };

  const blob = await pdf(<CotizacionPDF cotizacion={cotCompleta} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Cotizacion_${cot.id}_${cot.cliente.replace(/\s+/g, "_")}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}