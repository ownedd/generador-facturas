import type { LineItem } from "@/lib/types/invoice";

export function lineNetTotal(line: LineItem): number {
  const gross = line.quantity * line.unitPrice;
  const discount = line.discountPercent / 100;
  return gross * (1 - discount);
}

export function computeTotals(
  lines: LineItem[],
  taxRatePercent: number
): { subtotal: number; taxAmount: number; total: number } {
  const subtotal = lines.reduce((s, l) => s + lineNetTotal(l), 0);
  const taxAmount = subtotal * (taxRatePercent / 100);
  const total = subtotal + taxAmount;
  return { subtotal, taxAmount, total };
}
