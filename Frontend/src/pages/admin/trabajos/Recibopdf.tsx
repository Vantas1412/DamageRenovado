/* eslint-disable react/jsx-key, @typescript-eslint/no-unused-vars */
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import type { TrabajoWithRelaciones } from "../../../types/types";

// ── Paleta DAMAGE ─────────────────────────────────────────
const C = {
  black:   "#111109",
  carbon:  "#1a1a14",
  charcoal:"#2e2e22",
  sand:    "#C9A96E",
  sandDk:  "#9a7a48",
  cream:   "#f0e6d0",
  white:   "#ffffff",
  gray:    "#6b6b55",
  grayLt:  "#c8bfa8",
  border:  "#a89878",
};

// ── Helpers ───────────────────────────────────────────────
function fmt(val: number | string | null | undefined): string {
  const n = Number(val ?? 0);
  return `${n.toFixed(2)} Bs.`;
}

function fmtDate(val: string | null | undefined): { day: string; month: string; year: string } {
  if (!val) {
    const now = new Date();
    return {
      day:   String(now.getDate()).padStart(2, "0"),
      month: String(now.getMonth() + 1).padStart(2, "0"),
      year:  String(now.getFullYear()),
    };
  }
  const d = new Date(val.includes("T") ? val : val + "T00:00:00");
  if (isNaN(d.getTime())) return { day: "--", month: "--", year: "----" };
  return {
    day:   String(d.getDate()).padStart(2, "0"),
    month: String(d.getMonth() + 1).padStart(2, "0"),
    year:  String(d.getFullYear()),
  };
}

function formatTipoPrecio(tipo: string): string {
  const mapa: Record<string, string> = {
    unidad: "Unidad",
    docena: "Docena",
    cien:   "x100",
  };
  return mapa[tipo] ?? tipo;
}

// ── Styles ────────────────────────────────────────────────
const s = StyleSheet.create({
  page: {
    backgroundColor: C.sand,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.carbon,
  },

  body: {
    flexDirection: "row",
    flex: 1,
    padding: 0,
  },
  left: {
    flex: 1,
    padding: 24,
    paddingRight: 16,
  },
  right: {
    width: 150,
    padding: 16,
    paddingLeft: 8,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
  },

  // ── NUEVO: Barra de marca superior ──
  brandHeader: {
    backgroundColor: C.carbon,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  brandLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  logoImg: {
    width: 52,
    height: 52,
    objectFit: "contain",
  },
  wordmarkImg: {
    width: 180,
    height: 36,
    objectFit: "contain",
  },
  wordmarkText: {
    fontSize: 32,
    fontFamily: "Helvetica-Bold",
    color: C.cream,
    letterSpacing: 2,
  },
  reciboNumBox: {
    borderWidth: 1,
    borderColor: C.sand,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 90,
    alignItems: "center",
  },
  reciboNumLabel: {
    fontSize: 7,
    color: C.sandDk,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  reciboNumValue: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: C.sand,
  },

  // ── Barra de fecha (sub‑header) ──
  dateBar: {
    backgroundColor: C.charcoal,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 16,
    paddingRight: 24,
    paddingVertical: 6,
  },
  dateSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateArrow: {
    backgroundColor: C.white,
    width: 18,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  dateArrowText: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
  },
  dateBox: {
    backgroundColor: C.white,
    height: 36,
    minWidth: 32,
    justifyContent: "center",
    alignItems: "center",
    borderLeftWidth: 1,
    borderLeftColor: C.grayLt,
    paddingHorizontal: 6,
  },
  dateBoxYear: {
    backgroundColor: C.sand,
    height: 36,
    minWidth: 50,
    justifyContent: "center",
    alignItems: "center",
    borderLeftWidth: 1,
    borderLeftColor: C.sandDk,
    paddingHorizontal: 8,
  },
  dateText: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
  },
  dateTextYear: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
  },
  reciboTitleSmall: {
    fontSize: 15,
    fontFamily: "Helvetica-Bold",
    color: C.cream,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  // ── Señor(a) row ──
  señorRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 12,
    marginTop: 16,
  },
  señorLabel: {
    fontSize: 10,
    fontFamily: "Helvetica-BoldOblique",
    color: C.carbon,
    marginRight: 4,
  },
  señorValue: {
    fontSize: 11,
    fontFamily: "Helvetica-BoldOblique",
    color: C.black,
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: C.carbon,
    paddingBottom: 1,
  },

  // ── Main table ── (sin cambios) ──
  table: {
    borderWidth: 1.5,
    borderColor: C.carbon,
    borderStyle: "dashed",
    overflow: "hidden",
    marginBottom: 14,
  },
  tableHead: {
    flexDirection: "row",
    backgroundColor: C.charcoal,
  },
  thNombre: {
    flex: 1,
    padding: 6,
    fontSize: 8,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
  },
  thCant: {
    width: 32,
    padding: 6,
    fontSize: 8,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
    borderLeftWidth: 1,
    borderLeftColor: C.sandDk,
    textAlign: "center",
  },
  thTipo: {
    width: 44,
    padding: 6,
    fontSize: 8,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
    borderLeftWidth: 1,
    borderLeftColor: C.sandDk,
    textAlign: "center",
  },
  thPrecio: {
    width: 62,
    padding: 6,
    fontSize: 8,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
    borderLeftWidth: 1,
    borderLeftColor: C.sandDk,
    textAlign: "right",
  },
  thTotal: {
    width: 62,
    padding: 6,
    fontSize: 8,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
    borderLeftWidth: 1,
    borderLeftColor: C.sandDk,
    textAlign: "right",
  },

  tableRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: C.grayLt,
    minHeight: 20,
    alignItems: "center",
    backgroundColor: C.white,
  },
  cellNombre: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 3,
    fontSize: 8,
    fontFamily: "Helvetica-Oblique",
    color: C.carbon,
  },
  cellCant: {
    width: 32,
    paddingHorizontal: 4,
    paddingVertical: 3,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
    borderLeftWidth: 1,
    borderLeftColor: C.grayLt,
    textAlign: "center",
  },
  cellTipo: {
    width: 44,
    paddingHorizontal: 4,
    paddingVertical: 3,
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: C.sandDk,
    borderLeftWidth: 1,
    borderLeftColor: C.grayLt,
    textAlign: "center",
  },
  cellPrecio: {
    width: 62,
    paddingHorizontal: 6,
    paddingVertical: 3,
    fontSize: 8,
    color: C.gray,
    borderLeftWidth: 1,
    borderLeftColor: C.grayLt,
    textAlign: "right",
  },
  cellTotal: {
    width: 62,
    paddingHorizontal: 6,
    paddingVertical: 3,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
    borderLeftWidth: 1,
    borderLeftColor: C.grayLt,
    textAlign: "right",
  },
  cellDetalleSpan: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 3,
    fontSize: 8,
    fontFamily: "Helvetica-Oblique",
    color: C.carbon,
  },

  // ── Totals table ── (sin cambios) ──
  totalsTable: {
    borderWidth: 1.5,
    borderColor: C.carbon,
    borderStyle: "dashed",
    overflow: "hidden",
  },
  totalsHead: {
    flexDirection: "row",
    backgroundColor: C.charcoal,
  },
  thACuenta: {
    flex: 1,
    padding: 7,
    fontSize: 10,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
    borderRightWidth: 1,
    borderRightColor: C.sandDk,
  },
  thSaldo: {
    flex: 1.5,
    padding: 7,
    fontSize: 10,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
    borderRightWidth: 1,
    borderRightColor: C.sandDk,
  },
  thTotalFinal: {
    flex: 1,
    padding: 7,
    fontSize: 10,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
  },
  totalsRow: {
    flexDirection: "row",
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.grayLt,
    minHeight: 24,
    alignItems: "center",
  },
  cellACuenta: {
    flex: 1,
    paddingHorizontal: 7,
    paddingVertical: 5,
    fontSize: 9,
    color: C.carbon,
    borderRightWidth: 1,
    borderRightColor: C.grayLt,
  },
  cellSaldo: {
    flex: 1.5,
    paddingHorizontal: 7,
    paddingVertical: 5,
    fontSize: 9,
    color: C.carbon,
    borderRightWidth: 1,
    borderRightColor: C.grayLt,
  },
  cellTotalFinal: {
    flex: 1,
    paddingHorizontal: 7,
    paddingVertical: 5,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
  },

  // ── Right sidebar (solo estado) ──
  estadoLabel: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  estadoBox: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.carbon,
    width: "100%",
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  estadoText: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
    letterSpacing: 1,
    textTransform: "uppercase",
    textAlign: "center",
  },

  // ── Footer simplificado ──
  footer: {
    backgroundColor: C.carbon,
    padding: "6 24",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: { fontSize: 7, color: C.sandDk },
});

// ── Props ─────────────────────────────────────────────────
interface Props {
  trabajo: TrabajoWithRelaciones;
  wordmarkUrl?: string;
}

const EMPTY_ROWS_MIN = 12;

// ── Component ─────────────────────────────────────────────
export default function ReciboPDF({ trabajo, wordmarkUrl }: Props) {
  const date = fmtDate(trabajo.created_at);

  const productos = trabajo.productos ?? [];
  const productosNumericos = productos.map(tp => ({
    ...tp,
    total_linea:     Number(tp.total_linea ?? 0),
    precio_unitario: Number(tp.precio_unitario ?? 0),
    cantidad:        Number(tp.cantidad ?? 0),
  }));

  const descuento = Number(trabajo.descuento   ?? 0);
  const adicional = Number(trabajo.adicional   ?? 0);
  const total     = Number(trabajo.total_final ?? 0);
  const pagado    = Number(trabajo.pagado      ?? 0);
  const saldo     = Number(trabajo.saldo       ?? Math.max(0, total - pagado));

  const extraRows  = (descuento > 0 ? 1 : 0) + (adicional > 0 ? 1 : 0);
  const emptyCount = Math.max(0, EMPTY_ROWS_MIN - productosNumericos.length - extraRows);

  const isPaidFull    = trabajo.pagado_completo === true;
  const estadoDisplay = isPaidFull ? "CANCELADO" : "PENDIENTE";
  const estadoBoxBg   = isPaidFull ? "#1c3325"   : "#ffffff";
  const estadoTextCol = isPaidFull ? "#4aa870"   : "#1a1a14";

  return (
    <Document>
      <Page size="A4" style={s.page} orientation="landscape">

        {/* ── 1. BARRA DE MARCA (LOGO + WORDMARK + N°) ── */}
        <View style={s.brandHeader}>
          <View style={s.brandLeft}>
            <Image src="/logo.png" style={s.logoImg} />
            {wordmarkUrl
              ? <Image src={wordmarkUrl} style={s.wordmarkImg} />
              : <Text style={s.wordmarkText}>DAMAGE</Text>
            }
          </View>
          <View style={s.reciboNumBox}>
            <Text style={s.reciboNumLabel}>Recibo N°</Text>
            <Text style={s.reciboNumValue}>{String(trabajo.id).padStart(4, "0")}</Text>
          </View>
        </View>

        {/* ── 2. BARRA DE FECHA Y TÍTULO RECIBO (pequeño) ── */}
        <View style={s.dateBar}>
          <View style={s.dateSection}>
            <View style={s.dateArrow}>
              <Text style={s.dateArrowText}>‹</Text>
            </View>
            <View style={s.dateBox}>
              <Text style={s.dateText}>{date.day}</Text>
            </View>
            <View style={s.dateBox}>
              <Text style={s.dateText}>{date.month}</Text>
            </View>
            <View style={s.dateBoxYear}>
              <Text style={s.dateTextYear}>{date.year}</Text>
            </View>
          </View>
          <Text style={s.reciboTitleSmall}>RECIBO</Text>
        </View>

        {/* ── 3. CUERPO ── */}
        <View style={s.body}>
          {/* LEFT */}
          <View style={s.left}>
            {/* Señor(a) */}
            <View style={s.señorRow}>
              <Text style={s.señorLabel}>Señor (a):</Text>
              <Text style={s.señorValue}>{trabajo.nombre_cliente ?? "—"}</Text>
            </View>

            {/* Tabla de productos */}
            <View style={s.table}>
              <View style={s.tableHead}>
                <Text style={s.thNombre}>Producto</Text>
                <Text style={s.thCant}>Cant.</Text>
                <Text style={s.thTipo}>Tipo</Text>
                <Text style={s.thPrecio}>Precio</Text>
                <Text style={s.thTotal}>Total</Text>
              </View>

              {productosNumericos.map((tp, i) => (
                <View key={tp.id ?? i} style={s.tableRow}>
                  <Text style={s.cellNombre}>
                    {tp.producto?.descripcion ?? `Producto #${tp.producto_id}`}
                  </Text>
                  <Text style={s.cellCant}>{tp.cantidad}</Text>
                  <Text style={s.cellTipo}>{formatTipoPrecio(tp.tipo_precio)}</Text>
                  <Text style={s.cellPrecio}>{fmt(tp.precio_unitario)}</Text>
                  <Text style={s.cellTotal}>{fmt(tp.total_linea)}</Text>
                </View>
              ))}

              {descuento > 0 && (
                <View style={s.tableRow}>
                  <Text style={[s.cellDetalleSpan, { flex: 1 }]}>Descuento</Text>
                  <Text style={{ width: 32 + 44 + 62, paddingHorizontal: 6, paddingVertical: 3, fontSize: 0 }}>{" "}</Text>
                  <Text style={[s.cellTotal, { color: "#c0504a" }]}>-{fmt(descuento)}</Text>
                </View>
              )}
              {adicional > 0 && (
                <View style={s.tableRow}>
                  <Text style={[s.cellDetalleSpan, { flex: 1 }]}>Adicional</Text>
                  <Text style={{ width: 32 + 44 + 62, paddingHorizontal: 6, paddingVertical: 3, fontSize: 0 }}>{" "}</Text>
                  <Text style={[s.cellTotal, { color: "#4aa870" }]}>+{fmt(adicional)}</Text>
                </View>
              )}

              {Array.from({ length: emptyCount }).map((_, i) => (
                <View key={`e${i}`} style={s.tableRow}>
                  <Text style={s.cellNombre}> </Text>
                  <Text style={s.cellCant}> </Text>
                  <Text style={s.cellTipo}> </Text>
                  <Text style={s.cellPrecio}> </Text>
                  <Text style={s.cellTotal}> </Text>
                </View>
              ))}
            </View>

            {/* Totales */}
            <View style={s.totalsTable}>
              <View style={s.totalsHead}>
                <Text style={s.thACuenta}>A cuenta:</Text>
                <Text style={s.thSaldo}>Saldo Bs:</Text>
                <Text style={s.thTotalFinal}>Total:</Text>
              </View>
              <View style={s.totalsRow}>
                <Text style={s.cellACuenta}>{pagado > 0 ? fmt(pagado) : " "}</Text>
                <Text style={s.cellSaldo}>{saldo > 0 ? fmt(saldo) : " "}</Text>
                <Text style={s.cellTotalFinal}>{fmt(total)}</Text>
              </View>
            </View>
          </View>

          {/* RIGHT SIDEBAR (solo estado) */}
          <View style={s.right}>
            <Text style={s.estadoLabel}>Estado:</Text>
            <View style={[s.estadoBox, { backgroundColor: estadoBoxBg }]}>
              <Text style={[s.estadoText, { color: estadoTextCol }]}>{estadoDisplay}</Text>
            </View>
            {/* El logo se movió a la cabecera, aquí ya no aparece */}
          </View>
        </View>

        {/* ── FOOTER SIMPLE ── */}
        <View style={s.footer}>
          <Text style={s.footerText}>
            Gracias por preferir DAMAGE. Este recibo es su comprobante de pago.
          </Text>
        </View>

      </Page>
    </Document>
  );
}