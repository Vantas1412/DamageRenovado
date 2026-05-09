/* eslint-disable react/jsx-key, @typescript-eslint/no-unused-vars */
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import type {
  CotizacionWithRelaciones,
  ProductoWithImagenes,
  Imagen,
} from "../../../types/types";

const BASE_URL = "http://localhost:8000";

// ── Paleta DAMAGE ────────────────────────────────────────
const C = {
  black:    "#111109",
  carbon:   "#1a1a14",
  charcoal: "#2e2e22",
  sand:     "#C9A96E",
  sandLt:   "#dfc99a",
  sandDk:   "#9a7a48",
  cream:    "#f0e6d0",
  white:    "#ffffff",
  gray:     "#6b6b55",
  grayLt:   "#d4cdb8",
  border:   "#3a3a2a",
};

// ── Helpers ──────────────────────────────────────────────
function getSrc(img: Imagen): string {
  if (img.url && img.url.includes("/api/storage/productos/")) return img.url;
  let p = img.imagen_path ?? "";
  if (p.startsWith("http")) {
    const filename = p.split("/").pop() || "sin-imagen";
    return `${BASE_URL}/api/storage/productos/${filename}`;
  }
  const filename = p.split("/").pop() || p;
  return `${BASE_URL}/api/storage/productos/${filename}`;
}

function getPrincipalId(p: ProductoWithImagenes): number | null {
  if (!p.imagen_principal) return null;
  if (typeof p.imagen_principal === "object") return p.imagen_principal.id;
  return p.imagen_principal as unknown as number;
}

function getProductImage(producto: ProductoWithImagenes): Imagen | null {
  const imgs = producto.imagenes ?? [];
  if (!imgs.length) return null;
  const pid = getPrincipalId(producto);
  if (pid) { const found = imgs.find(i => i.id === pid); if (found) return found; }
  return imgs[0];
}

function fmt(val: number | string | null | undefined): string {
  const n = Number(val ?? 0);
  return `${n.toFixed(2)} Bs.`;
}

function fmtDate(val: string | null | undefined): { day: string; month: string; year: string } {
  if (!val) return { day: "--", month: "--", year: "----" };
  const d = new Date(val.includes("T") ? val : val + "T00:00:00");
  if (isNaN(d.getTime())) return { day: "--", month: "--", year: "----" };
  return {
    day:   String(d.getDate()).padStart(2, "0"),
    month: String(d.getMonth() + 1).padStart(2, "0"),
    year:  String(d.getFullYear()),
  };
}

/** Basic number-to-words in Spanish for Bolivianos (simplified) */
function numToWords(n: number): string {
  const ones = ["","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve",
    "diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve"];
  const tens = ["","","veinte","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"];
  const hundreds = ["","ciento","doscientos","trescientos","cuatrocientos","quinientos",
    "seiscientos","setecientos","ochocientos","novecientos"];

  if (n === 0) return "cero";
  if (n < 0) return "menos " + numToWords(-n);

  let result = "";
  const int = Math.floor(n);
  const dec = Math.round((n - int) * 100);

  if (int >= 1000) {
    const miles = Math.floor(int / 1000);
    result += (miles === 1 ? "mil" : numToWords(miles) + " mil");
    result += " ";
  }
  const rem = int % 1000;
  if (rem >= 100) { result += hundreds[Math.floor(rem / 100)] + " "; }
  const rem2 = rem % 100;
  if (rem2 >= 20) {
    result += tens[Math.floor(rem2 / 10)];
    if (rem2 % 10 > 0) result += " y " + ones[rem2 % 10];
  } else if (rem2 > 0) {
    result += ones[rem2];
  }

  result = result.trim();
  const decStr = dec > 0 ? ` con ${dec}/100` : "";
  return (result.charAt(0).toUpperCase() + result.slice(1)) + decStr + " Bolivianos";
}

// ── Estilos ──────────────────────────────────────────────
const s = StyleSheet.create({
  page: {
    padding: 0,
    fontSize: 8,
    fontFamily: "Helvetica",
    color: C.carbon,
    backgroundColor: C.cream,
  },

  // ── Cabecera negra ──
  headerBar: {
    backgroundColor: C.carbon,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  statusBox: {
    borderWidth: 1,
    borderColor: C.sand,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 70,
  },
  statusLabel: { fontSize: 6, color: C.sandDk, textTransform: "uppercase", letterSpacing: 1 },
  statusValue: { fontSize: 9, color: C.sand, fontFamily: "Helvetica-Bold", marginTop: 2 },

  // Logo text
  logoWrap: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoImg: { width: 44, height: 44, objectFit: "contain" },
  logoText: { fontSize: 28, fontFamily: "Helvetica-Bold", color: C.cream, letterSpacing: 2 },
  logoSub: { fontSize: 7, color: C.sandDk, letterSpacing: 1.5, marginTop: 2 },

  // ── Título PRO-FORMA ──
  proformaBar: {
    backgroundColor: C.sand,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 9,
  },
  proformaTitle: {
    fontSize: 16,
    fontFamily: "Helvetica-BoldOblique",
    color: C.carbon,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  dateBoxRow: { flexDirection: "row", gap: 3, alignItems: "center" },
  dateBox: {
    backgroundColor: C.carbon,
    paddingHorizontal: 8,
    paddingVertical: 5,
    minWidth: 26,
    alignItems: "center",
  },
  dateBoxYear: {
    backgroundColor: C.carbon,
    paddingHorizontal: 10,
    paddingVertical: 5,
    minWidth: 40,
    alignItems: "center",
  },
  dateText: { color: C.sand, fontSize: 11, fontFamily: "Helvetica-Bold" },
  dateSep: { color: C.carbon, fontSize: 11, fontFamily: "Helvetica-Bold" },

  // ── Cuerpo ──
  body: { paddingHorizontal: 24, paddingTop: 14 },

  // Cliente row
  clientRow: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: C.grayLt,
    backgroundColor: C.white,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    alignItems: "center",
    gap: 6,
  },
  clientLabel: { fontSize: 8, color: C.gray, fontFamily: "Helvetica-Bold" },
  clientValue: {
    fontSize: 9, color: C.carbon, fontFamily: "Helvetica-Bold",
    flex: 1, borderBottomWidth: 1, borderBottomColor: C.grayLt,
    paddingBottom: 2,
  },
  nitLabel: { fontSize: 8, color: C.gray, fontFamily: "Helvetica-Bold" },
  nitValue: {
    flex: 1, fontSize: 9,
    borderBottomWidth: 1, borderBottomColor: C.grayLt, paddingBottom: 2,
  },

  // Descripción
  descBox: {
    backgroundColor: "#f9f6f0",
    borderWidth: 1, borderColor: C.grayLt,
    padding: 8, marginBottom: 10,
  },
  descText: { fontSize: 8, color: C.gray, fontStyle: "italic", lineHeight: 1.5 },

  // ── Tabla ──
  table: {
    borderWidth: 1.5, borderColor: C.charcoal,
    marginBottom: 8,
    overflow: "hidden",
  },
  tableHead: {
    flexDirection: "row",
    backgroundColor: C.charcoal,
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  thText: {
    color: C.sand,
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  tableRow: {
    flexDirection: "row",
    borderTopWidth: 1, borderTopColor: C.grayLt,
    paddingVertical: 5, paddingHorizontal: 6,
    minHeight: 28,
    alignItems: "center",
  },
  tableRowEven: { backgroundColor: "#f5f0e8" },
  tableRowOdd:  { backgroundColor: C.white },

  // Columnas
  colImg:      { width: 28 },
  colDesc:     { flex: 3.2 },
  colQty:      { flex: 1, textAlign: "center" },
  colUnit:     { flex: 1.4, textAlign: "right" },
  colTotal:    { flex: 1.4, textAlign: "right" },

  cellText:    { fontSize: 8, color: C.carbon },
  cellBold:    { fontSize: 8, color: C.carbon, fontFamily: "Helvetica-Bold" },

  // Filas vacías de relleno
  emptyRow: {
    flexDirection: "row",
    borderTopWidth: 1, borderTopColor: C.grayLt,
    paddingVertical: 10, paddingHorizontal: 6,
  },

  // ── Totales ──
  totalsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 2, marginBottom: 4,
  },
  totalsBlock: {
    width: "44%",
    borderWidth: 1, borderColor: C.grayLt,
    backgroundColor: C.white,
  },
  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10, paddingVertical: 4,
    borderBottomWidth: 1, borderBottomColor: C.grayLt,
  },
  totalLabel: { fontSize: 8, color: C.gray },
  totalValue: { fontSize: 8, color: C.carbon, fontFamily: "Helvetica-Bold" },
  totalFinalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10, paddingVertical: 6,
    backgroundColor: C.carbon,
  },
  totalFinalLabel: { fontSize: 9, color: C.sand, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  totalFinalValue: { fontSize: 9, color: C.sand, fontFamily: "Helvetica-Bold" },

  // SON
  sonBar: {
    flexDirection: "row",
    backgroundColor: "#e8e0d0",
    borderWidth: 1, borderColor: C.grayLt,
    paddingHorizontal: 10, paddingVertical: 6,
    marginBottom: 10, alignItems: "flex-start", gap: 6,
  },
  sonLabel: { fontSize: 8, color: C.charcoal, fontFamily: "Helvetica-Bold", textTransform: "uppercase", minWidth: 26 },
  sonValue: { fontSize: 8, color: C.carbon, flex: 1, fontStyle: "italic" },

  // Entrega / Obs
  infoGrid: { flexDirection: "row", gap: 10, marginBottom: 10 },
  infoBlock: {
    flex: 1, borderWidth: 1, borderColor: C.grayLt,
    backgroundColor: C.white, padding: 8,
  },
  infoBlockLabel: {
    fontSize: 7, color: C.sandDk, fontFamily: "Helvetica-Bold",
    textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4,
    borderBottomWidth: 1, borderBottomColor: C.grayLt, paddingBottom: 3,
  },
  infoBlockValue: { fontSize: 8, color: C.carbon, lineHeight: 1.5 },

  // ── Muestras ──
  samplesSection: { marginTop: 4 },
  samplesTitleBar: {
    backgroundColor: C.charcoal,
    paddingHorizontal: 10, paddingVertical: 5,
    marginBottom: 8,
  },
  samplesTitleText: {
    fontSize: 8, color: C.sand, fontFamily: "Helvetica-Bold",
    textTransform: "uppercase", letterSpacing: 1,
  },
  samplesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 0 },
  sampleItem: { width: 110 },
  sampleImg: { width: 110, height: 90, objectFit: "cover", borderWidth: 1, borderColor: C.grayLt },
  sampleLabel: {
    fontSize: 7, color: C.gray, marginTop: 3, textAlign: "center",
    overflow: "hidden",
  },

  // ── Pie de página ──
  footer: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    backgroundColor: C.carbon,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24, paddingVertical: 7,
  },
  footerText: { fontSize: 7, color: C.sandDk },
  footerBrand: { fontSize: 8, color: C.sand, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
});

// ── Props ────────────────────────────────────────────────
interface Props {
  cotizacion: CotizacionWithRelaciones;
}

// ── Componente ───────────────────────────────────────────
export default function CotizacionPDF({ cotizacion }: Props) {
  const productos = cotizacion.productos ?? [];
  const productosNumericos = productos.map(cp => ({
    ...cp,
    total_linea:     Number(cp.total_linea ?? 0),
    precio_unitario: Number(cp.precio_unitario ?? 0),
    cantidad:        Number(cp.cantidad ?? 0),
  }));

  const subtotal  = productosNumericos.reduce((s, cp) => s + cp.total_linea, 0);
  const descuento = Number(cotizacion.descuento ?? 0);
  const adicional = Number(cotizacion.adicional ?? 0);
  const total     = subtotal - descuento + adicional;

  const date = fmtDate(cotizacion.created_at);
  const entrega = cotizacion.fecha_entrega
    ? fmtDate(cotizacion.fecha_entrega)
    : null;

  // Productos con imágenes para la galería de muestras
  const productosConImagen = productosNumericos.filter(cp => {
    const img = cp.producto ? getProductImage(cp.producto) : null;
    return img !== null;
  });

  // Filas vacías para completar mínimo 7 filas en la tabla
  const EMPTY_ROWS = Math.max(0, 7 - productosNumericos.length);

  return (
    <Document>
      <Page size="A4" style={s.page}>

        {/* ── Barra superior negra ─────────────────────── */}
        <View style={s.headerBar}>
          {/* Estado */}
          <View style={s.statusBox}>
            <Text style={s.statusLabel}>Estado:</Text>
            <Text style={s.statusValue}>{cotizacion.estado ?? "Pendiente"}</Text>
          </View>

          {/* Logo */}
          <View style={s.logoWrap}>
            <Image src="/logo.jpeg" style={s.logoImg} />
            <View>
              <Text style={s.logoText}>DAMAGE</Text>
              <Text style={s.logoSub}>SUBLIMACIÓN · BOLIVIA</Text>
            </View>
          </View>

          {/* N° cotización */}
          <View style={[s.statusBox, { alignItems: "flex-end" }]}>
            <Text style={s.statusLabel}>Cotización N°</Text>
            <Text style={s.statusValue}>{String(cotizacion.id).padStart(4, "0")}</Text>
          </View>
        </View>

        {/* ── Barra PRO-FORMA ──────────────────────────── */}
        <View style={s.proformaBar}>
          <Text style={s.proformaTitle}>Pro-Forma de Cotización</Text>

          {/* Cajas de fecha */}
          <View style={s.dateBoxRow}>
            <View style={s.dateBox}><Text style={s.dateText}>{date.day}</Text></View>
            <Text style={s.dateSep}>/</Text>
            <View style={s.dateBox}><Text style={s.dateText}>{date.month}</Text></View>
            <Text style={s.dateSep}>/</Text>
            <View style={s.dateBoxYear}><Text style={s.dateText}>{date.year}</Text></View>
          </View>
        </View>

        {/* ── Cuerpo ───────────────────────────────────── */}
        <View style={s.body}>

          {/* Fila cliente */}
          <View style={s.clientRow}>
            <Text style={s.clientLabel}>A nombre de:</Text>
            <Text style={s.clientValue}>{cotizacion.cliente ?? "—"}</Text>
            <Text style={s.nitLabel}>NIT/CI:</Text>
            <Text style={s.nitValue}>{" "}</Text>
          </View>

          {/* Descripción general */}
          {cotizacion.descripcion && (
            <View style={s.descBox}>
              <Text style={s.descText}>{cotizacion.descripcion}</Text>
            </View>
          )}

          {/* ── Tabla ─────────────────────────────────── */}
          <View style={s.table}>
            {/* Encabezado */}
            <View style={s.tableHead}>
              <View style={s.colImg} />
              <Text style={[s.thText, s.colDesc]}>Descripción</Text>
              <Text style={[s.thText, s.colQty]}>Cantidad</Text>
              <Text style={[s.thText, s.colUnit]}>Precio Unit.</Text>
              <Text style={[s.thText, s.colTotal]}>Importe</Text>
            </View>

            {/* Filas de productos */}
            {productosNumericos.map((cp, idx) => {
              const producto = cp.producto;
              const img      = producto ? getProductImage(producto) : null;
              const imgSrc   = img ? getSrc(img) : null;
              const isEven   = idx % 2 === 0;
              return (
                <View key={cp.id} style={[s.tableRow, isEven ? s.tableRowEven : s.tableRowOdd]}>
                  <View style={s.colImg}>
                    {imgSrc ? (
                      <Image src={imgSrc} style={{ width: 22, height: 22, objectFit: "cover", borderRadius: 2 }} />
                    ) : (
                      <View style={{ width: 22, height: 22, backgroundColor: C.grayLt, borderRadius: 2 }} />
                    )}
                  </View>
                  <Text style={[s.cellText, s.colDesc]}>
                    {producto?.descripcion ?? `Producto #${cp.producto_id}`}
                  </Text>
                  <Text style={[s.cellText, s.colQty]}>{cp.cantidad}</Text>
                  <Text style={[s.cellText, s.colUnit]}>{fmt(cp.precio_unitario)}</Text>
                  <Text style={[s.cellBold, s.colTotal]}>{fmt(cp.total_linea)}</Text>
                </View>
              );
            })}

            {/* Filas vacías */}
            {Array.from({ length: EMPTY_ROWS }).map((_, i) => (
              <View key={`empty-${i}`} style={[s.emptyRow, i % 2 === productosNumericos.length % 2 ? s.tableRowEven : s.tableRowOdd]}>
                <Text style={{ color: "transparent", fontSize: 8 }}>·</Text>
              </View>
            ))}

            {/* Fila Total final en la tabla */}
            <View style={[s.tableRow, { backgroundColor: "#e8e0d0", borderTopWidth: 2, borderTopColor: C.charcoal }]}>
              <View style={s.colImg} />
              <Text style={[s.cellText, s.colDesc]} />
              <Text style={[s.cellText, s.colQty]} />
              <Text style={[s.cellBold, s.colUnit, { color: C.charcoal, textAlign: "right" }]}>Total</Text>
              <Text style={[s.cellBold, s.colTotal, { color: C.charcoal }]}>{fmt(total)}</Text>
            </View>
          </View>

          {/* SON (total en palabras) */}
          <View style={s.sonBar}>
            <Text style={s.sonLabel}>SON:</Text>
            <Text style={s.sonValue}>{numToWords(total)}</Text>
          </View>

          {/* Totales detallados (solo si hay descuento/adicional) */}
          {(descuento > 0 || adicional > 0) && (
            <View style={s.totalsRow}>
              <View style={s.totalsBlock}>
                <View style={s.totalLine}>
                  <Text style={s.totalLabel}>Subtotal</Text>
                  <Text style={s.totalValue}>{fmt(subtotal)}</Text>
                </View>
                {descuento > 0 && (
                  <View style={s.totalLine}>
                    <Text style={s.totalLabel}>Descuento</Text>
                    <Text style={s.totalValue}>-{fmt(descuento)}</Text>
                  </View>
                )}
                {adicional > 0 && (
                  <View style={s.totalLine}>
                    <Text style={s.totalLabel}>Adicional</Text>
                    <Text style={s.totalValue}>+{fmt(adicional)}</Text>
                  </View>
                )}
                <View style={s.totalFinalLine}>
                  <Text style={s.totalFinalLabel}>TOTAL</Text>
                  <Text style={s.totalFinalValue}>{fmt(total)}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Info: entrega + observación */}
          <View style={s.infoGrid}>
            <View style={s.infoBlock}>
              <Text style={s.infoBlockLabel}>Tiempo de entrega</Text>
              <Text style={s.infoBlockValue}>
                {entrega
                  ? `${entrega.day}/${entrega.month}/${entrega.year}`
                  : "A coordinar"}
              </Text>
            </View>
            <View style={[s.infoBlock, { flex: 2 }]}>
              <Text style={s.infoBlockLabel}>Observación</Text>
              <Text style={s.infoBlockValue}>
                {cotizacion.descripcion ?? "—"}
              </Text>
            </View>
          </View>

          {/* ── Galería de muestras ─────────────────────── */}
          {productosConImagen.length > 0 && (
            <View style={s.samplesSection}>
              <View style={s.samplesTitleBar}>
                <Text style={s.samplesTitleText}>
                  Muestras · {productosNumericos[0]?.producto?.categoria ?? "Productos"}
                </Text>
              </View>
              <View style={s.samplesGrid}>
                {productosConImagen.slice(0, 6).map((cp, i) => {
                  const img = cp.producto ? getProductImage(cp.producto) : null;
                  if (!img) return null;
                  return (
                    <View key={i} style={s.sampleItem}>
                      <Image src={getSrc(img)} style={s.sampleImg} />
                      <Text style={s.sampleLabel} numberOfLines={2}>
                        {cp.producto?.descripcion ?? `Producto ${i + 1}`}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </View>

        {/* ── Pie de página ────────────────────────────── */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>Gracias por preferir DAMAGE. Precios en bolivianos. Válido por 15 días.</Text>
          <Text style={s.footerBrand}>DAMAGE</Text>
        </View>
      </Page>
    </Document>
  );
}