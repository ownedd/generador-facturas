import type { InvoiceDocument, LineItem } from "@/lib/types/invoice";

function emptyParty() {
  return {
    name: "",
    address: "",
    taxId: "",
    email: "",
    phone: "",
  };
}

export function newLineItem(): LineItem {
  return {
    id: typeof crypto !== "undefined" ? crypto.randomUUID() : `ln-${Date.now()}`,
    description: "",
    quantity: 1,
    unitPrice: 0,
    discountPercent: 0,
  };
}

export function createDefaultInvoiceDocument(): InvoiceDocument {
  const today = new Date().toISOString().slice(0, 10);
  return {
    kind: "factura",
    issuer: emptyParty(),
    client: emptyParty(),
    docNumber: "",
    issueDate: today,
    validUntil: "",
    currency: "EUR",
    taxRatePercent: 21,
    notes: "",
    lineItems: [newLineItem()],
  };
}
