import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { InvoiceDocument } from "@/lib/types/invoice";
import { computeTotals, lineNetTotal } from "@/lib/calculations";
import { formatMoney } from "@/lib/format";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#1a1a1a",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 9,
    color: "#666",
  },
  meta: {
    textAlign: "right",
    fontSize:10,
  },
  metaLabel: { fontFamily: "Helvetica-Bold" },
  blockTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
    color: "#444",
    textTransform: "uppercase",
  },
  partyBox: {
    width: "48%",
    marginBottom: 16,
  },
  rowParties: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  line: { marginBottom: 2 },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
    paddingBottom: 6,
    marginTop: 12,
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
    paddingVertical: 6,
    fontSize: 9,
  },
  colDesc: { width: "42%" },
  colQty: { width: "12%", textAlign: "right" },
  colPrice: { width: "16%", textAlign: "right" },
  colDisc: { width: "12%", textAlign: "right" },
  colTotal: { width: "18%", textAlign: "right" },
  totals: {
    marginTop: 16,
    alignSelf: "flex-end",
    width: "45%",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    fontSize: 10,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#333",
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
  },
  notes: {
    marginTop: 24,
    fontSize: 9,
    color: "#444",
  },
  notesTitle: {
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 40,
    right: 40,
    fontSize: 8,
    color: "#888",
    textAlign: "center",
  },
});

function docTitle(kind: InvoiceDocument["kind"]): string {
  return kind === "factura" ? "Factura" : "Cotización";
}

type Props = { invoice: InvoiceDocument };

export function InvoicePdfDocument({ invoice }: Props) {
  const { subtotal, taxAmount, total } = computeTotals(
    invoice.lineItems,
    invoice.taxRatePercent
  );
  const currency = invoice.currency || "EUR";
  const title = docTitle(invoice.kind);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>
              Documento generado con Generador de facturas
            </Text>
          </View>
          <View style={styles.meta}>
            {invoice.docNumber ? (
              <Text>
                <Text style={styles.metaLabel}>Nº: </Text>
                {invoice.docNumber}
              </Text>
            ) : null}
            <Text>
              <Text style={styles.metaLabel}>Fecha: </Text>
              {invoice.issueDate}
            </Text>
            {invoice.kind === "cotizacion" && invoice.validUntil ? (
              <Text>
                <Text style={styles.metaLabel}>Válida hasta: </Text>
                {invoice.validUntil}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.rowParties}>
          <View style={styles.partyBox}>
            <Text style={styles.blockTitle}>Emisor</Text>
            <Text style={styles.line}>{invoice.issuer.name || "—"}</Text>
            {invoice.issuer.taxId ? (
              <Text style={styles.line}>NIF/CIF: {invoice.issuer.taxId}</Text>
            ) : null}
            {invoice.issuer.address ? (
              <Text style={styles.line}>{invoice.issuer.address}</Text>
            ) : null}
            {invoice.issuer.email ? (
              <Text style={styles.line}>{invoice.issuer.email}</Text>
            ) : null}
            {invoice.issuer.phone ? (
              <Text style={styles.line}>{invoice.issuer.phone}</Text>
            ) : null}
          </View>
          <View style={styles.partyBox}>
            <Text style={styles.blockTitle}>Cliente</Text>
            <Text style={styles.line}>{invoice.client.name || "—"}</Text>
            {invoice.client.taxId ? (
              <Text style={styles.line}>NIF/CIF: {invoice.client.taxId}</Text>
            ) : null}
            {invoice.client.address ? (
              <Text style={styles.line}>{invoice.client.address}</Text>
            ) : null}
            {invoice.client.email ? (
              <Text style={styles.line}>{invoice.client.email}</Text>
            ) : null}
            {invoice.client.phone ? (
              <Text style={styles.line}>{invoice.client.phone}</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.tableHeader}>
          <Text style={styles.colDesc}>Descripción</Text>
          <Text style={styles.colQty}>Cant.</Text>
          <Text style={styles.colPrice}>P. unit.</Text>
          <Text style={styles.colDisc}>% dto.</Text>
          <Text style={styles.colTotal}>Importe</Text>
        </View>
        {invoice.lineItems.map((line) => (
          <View key={line.id} style={styles.tableRow} wrap={false}>
            <Text style={styles.colDesc}>{line.description || "—"}</Text>
            <Text style={styles.colQty}>{line.quantity}</Text>
            <Text style={styles.colPrice}>
              {formatMoney(line.unitPrice, currency)}
            </Text>
            <Text style={styles.colDisc}>
              {line.discountPercent ? `${line.discountPercent}%` : "—"}
            </Text>
            <Text style={styles.colTotal}>
              {formatMoney(lineNetTotal(line), currency)}
            </Text>
          </View>
        ))}

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Base imponible</Text>
            <Text>{formatMoney(subtotal, currency)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>IVA ({invoice.taxRatePercent}%)</Text>
            <Text>{formatMoney(taxAmount, currency)}</Text>
          </View>
          <View style={styles.grandTotal}>
            <Text>Total</Text>
            <Text>{formatMoney(total, currency)}</Text>
          </View>
        </View>

        {invoice.notes.trim() ? (
          <View style={styles.notes}>
            <Text style={styles.notesTitle}>Notas</Text>
            <Text>{invoice.notes.trim()}</Text>
          </View>
        ) : null}

        <Text style={styles.footer} fixed>
          {invoice.kind === "cotizacion"
            ? "Presupuesto sin validez fiscal salvo contrato."
            : "Documento sin validez fiscal salvo que cumpla la normativa aplicable."}
        </Text>
      </Page>
    </Document>
  );
}
