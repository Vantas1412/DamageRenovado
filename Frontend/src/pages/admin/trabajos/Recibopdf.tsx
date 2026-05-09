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

// ── Styles ────────────────────────────────────────────────
const s = StyleSheet.create({
  page: {
    backgroundColor: C.sand,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.carbon,
  },

  // ── Layout: left content + right sidebar ──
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
    width: 160,
    padding: 16,
    paddingLeft: 8,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
  },

  // ── Header bar ──
  headerBar: {
    backgroundColor: C.carbon,
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
  },
  // Arrow shape simulation via thick left border on a box
  dateSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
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
  reciboTitle: {
    flex: 1,
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: C.cream,
    letterSpacing: 1,
    paddingLeft: 16,
    paddingVertical: 6,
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

  // ── Main table ──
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
  thDetalle: {
    flex: 1,
    padding: 7,
    fontSize: 10,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
  },
  thTotal: {
    width: 90,
    padding: 7,
    fontSize: 10,
    fontFamily: "Helvetica-BoldOblique",
    color: C.cream,
    borderLeftWidth: 1,
    borderLeftColor: C.sandDk,
  },
  tableRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: C.grayLt,
    minHeight: 22,
    alignItems: "center",
    backgroundColor: C.white,
  },
  cellDetalle: {
    flex: 1,
    paddingHorizontal: 7,
    paddingVertical: 4,
    fontSize: 9,
    fontFamily: "Helvetica-Oblique",
    color: C.carbon,
  },
  cellTotal: {
    width: 90,
    paddingHorizontal: 7,
    paddingVertical: 4,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
    borderLeftWidth: 1,
    borderLeftColor: C.grayLt,
  },

  // ── Totals table at bottom ──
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

  // ── Right sidebar ──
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
    marginBottom: 14,
  },
  estadoText: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: C.carbon,
    letterSpacing: 1,
    textTransform: "uppercase",
    textAlign: "center",
  },
  logoTextWrap: {
    backgroundColor: C.carbon,
    width: "100%",
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: "center",
    marginBottom: 8,
  },
  logoText: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: C.cream,
    letterSpacing: 3,
  },
  logoImg: {
    width: 120,
    height: 120,
    objectFit: "contain",
  },

  // ── N° and footer ──
  numRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 0,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 0,
  },
  numText: {
    fontSize: 8,
    color: C.sandDk,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1,
  },
  footer: {
    backgroundColor: C.carbon,
    padding: "6 24",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "auto",
  },
  footerText: { fontSize: 7, color: C.sandDk },
  footerBrand: { fontSize: 8, color: C.sand, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
});

// ── Props ─────────────────────────────────────────────────
interface Props {
  trabajo: TrabajoWithRelaciones;
}

const EMPTY_ROWS_MIN = 12; // fill up to this many rows

// ── Component ─────────────────────────────────────────────
export default function ReciboPDF({ trabajo }: Props) {
  const date = fmtDate(trabajo.created_at);

  const productos = trabajo.productos ?? [];
  const productosNumericos = productos.map(tp => ({
    ...tp,
    total_linea:     Number(tp.total_linea ?? 0),
    precio_unitario: Number(tp.precio_unitario ?? 0),
    cantidad:        Number(tp.cantidad ?? 0),
  }));

  // Use backend-computed fields from Trabajo type directly
  const descuento = Number(trabajo.descuento    ?? 0);
  const adicional = Number(trabajo.adicional    ?? 0);
  const total     = Number(trabajo.total_final  ?? 0);
  const pagado    = Number(trabajo.pagado       ?? 0);
  const saldo     = Number(trabajo.saldo        ?? Math.max(0, total - pagado));

  // Build rows: one per producto, rest empty
  const emptyCount = Math.max(0, EMPTY_ROWS_MIN - productosNumericos.length);

  // Estado driven by pagado_completo (Trabajo interface boolean field)
  const isPaidFull    = trabajo.pagado_completo === true;
  const estadoDisplay = isPaidFull ? "CANCELADO" : "PENDIENTE";
  const estadoBoxBg   = isPaidFull ? "#1c3325" : "#ffffff";
  const estadoTextCol = isPaidFull ? "#4aa870"  : "#1a1a14";

  return (
    <Document>
      <Page size="A4" style={s.page} orientation="landscape">

        {/* ── N° row ── */}
        <View style={s.numRow}>
          <Text style={s.numText}>RECIBO N° {String(trabajo.id).padStart(4, "0")}</Text>
        </View>

        {/* ── Header bar ── */}
        <View style={s.headerBar}>
          {/* Date section */}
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
          <Text style={s.reciboTitle}>RECIBO</Text>
        </View>

        {/* ── Body: left + right ── */}
        <View style={s.body}>

          {/* LEFT */}
          <View style={s.left}>

            {/* Señor(a) */}
            <View style={s.señorRow}>
              <Text style={s.señorLabel}>Señor (a):</Text>
              <Text style={s.señorValue}>{trabajo.nombre_cliente ?? "—"}</Text>
            </View>

            {/* Main table */}
            <View style={s.table}>
              {/* Head */}
              <View style={s.tableHead}>
                <Text style={s.thDetalle}>Detalle</Text>
                <Text style={s.thTotal}>Total:</Text>
              </View>

              {/* Product rows */}
              {productosNumericos.map((tp, i) => {
                const desc = tp.producto?.descripcion
                  ? `${tp.cantidad}x ${tp.producto.descripcion}`
                  : `${tp.cantidad}x Producto #${tp.producto_id}`;
                return (
                  <View key={tp.id ?? i} style={s.tableRow}>
                    <Text style={s.cellDetalle}>{desc}</Text>
                    <Text style={s.cellTotal}>{fmt(tp.total_linea)}</Text>
                  </View>
                );
              })}

              {/* Descuento / Adicional rows */}
              {descuento > 0 && (
                <View style={s.tableRow}>
                  <Text style={s.cellDetalle}>Descuento</Text>
                  <Text style={[s.cellTotal, { color: "#c0504a" }]}>-{fmt(descuento)}</Text>
                </View>
              )}
              {adicional > 0 && (
                <View style={s.tableRow}>
                  <Text style={s.cellDetalle}>Adicional</Text>
                  <Text style={[s.cellTotal, { color: "#4aa870" }]}>+{fmt(adicional)}</Text>
                </View>
              )}

              {/* Empty filler rows */}
              {Array.from({ length: emptyCount }).map((_, i) => (
                <View key={`e${i}`} style={s.tableRow}>
                  <Text style={s.cellDetalle}> </Text>
                  <Text style={s.cellTotal}> </Text>
                </View>
              ))}
            </View>

            {/* Totals table */}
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

          {/* RIGHT SIDEBAR */}
          <View style={s.right}>
            <Text style={s.estadoLabel}>Estado:</Text>
            <View style={[s.estadoBox, { backgroundColor: estadoBoxBg }]}>
              <Text style={[s.estadoText, { color: estadoTextCol }]}>{estadoDisplay}</Text>
            </View>



            {/* Logo image */}
            <Image src="/logo.jpeg" style={s.logoImg} />
          </View>
        </View>

        {/* ── Footer ── */}
        <View style={s.footer}>
          <Text style={s.footerText}>Gracias por preferirnos. Este recibo es su comprobante de pago.</Text>
          <Text style={s.footerBrand}>DAMAGE · SUBLIMACIÓN · BOLIVIA</Text>
        </View>

      </Page>
    </Document>
  );
}