import type { InvoiceDocument } from "@/lib/types/invoice";
import { InvoicePdfDocument } from "@/lib/pdf/InvoicePdfDocument";

export async function renderInvoicePdfBlob(
  invoice: InvoiceDocument
): Promise<Blob> {
  const { pdf } = await import("@react-pdf/renderer");
  return pdf(<InvoicePdfDocument invoice={invoice} />).toBlob();
}
