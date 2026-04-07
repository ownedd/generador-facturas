export type DocumentKind = "factura" | "cotizacion";

export interface Party {
  name: string;
  address: string;
  taxId: string;
  email: string;
  phone: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
}

export interface InvoiceDocument {
  kind: DocumentKind;
  issuer: Party;
  client: Party;
  docNumber: string;
  issueDate: string;
  validUntil: string;
  currency: string;
  taxRatePercent: number;
  notes: string;
  lineItems: LineItem[];
}
