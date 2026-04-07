import type { InvoiceDocument } from "@/lib/types/invoice";

export function validateInvoiceDocument(doc: InvoiceDocument): string | null {
  if (!doc.client.name.trim()) {
    return "Indica el nombre o razón social del cliente.";
  }
  const validLines = doc.lineItems.filter(
    (l) =>
      l.description.trim().length > 0 &&
      l.quantity > 0 &&
      Number.isFinite(l.unitPrice)
  );
  if (validLines.length === 0) {
    return "Añade al menos una línea con descripción, cantidad mayor que 0 e importe.";
  }
  if (
    doc.lineItems.some(
      (l) =>
        l.description.trim() &&
        (l.quantity <= 0 || !Number.isFinite(l.unitPrice))
    )
  ) {
    return "Revisa las líneas: cantidades deben ser mayores que 0.";
  }
  if (!Number.isFinite(doc.taxRatePercent) || doc.taxRatePercent < 0) {
    return "La tasa de IVA no es válida.";
  }
  if (
    doc.lineItems.some(
      (l) =>
        !Number.isFinite(l.discountPercent) ||
        l.discountPercent < 0 ||
        l.discountPercent > 100
    )
  ) {
    return "Los descuentos deben estar entre 0 y 100%.";
  }
  return null;
}

/** Omite líneas vacías en el PDF. */
export function sanitizedDocumentForPdf(doc: InvoiceDocument): InvoiceDocument {
  const lineItems = doc.lineItems.filter(
    (l) => l.description.trim().length > 0 && l.quantity > 0
  );
  return {
    ...doc,
    lineItems: lineItems.length > 0 ? lineItems : doc.lineItems,
  };
}
