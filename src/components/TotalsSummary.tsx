"use client";

import type { InvoiceDocument } from "@/lib/types/invoice";
import { computeTotals } from "@/lib/calculations";
import { formatMoney } from "@/lib/format";

type Props = { doc: InvoiceDocument };

export function TotalsSummary({ doc }: Props) {
  const { subtotal, taxAmount, total } = computeTotals(
    doc.lineItems,
    doc.taxRatePercent
  );
  const currency = doc.currency || "EUR";
  return (
    <div className="card mt-4 border-accent/25 bg-surface-raised/30 p-5">
      <div className="flex justify-between text-sm">
        <span className="text-muted">Base imponible</span>
        <span className="font-mono font-medium tabular-nums text-foreground">
          {formatMoney(subtotal, currency)}
        </span>
      </div>
      <div className="mt-3 flex justify-between text-sm">
        <span className="text-muted">IVA ({doc.taxRatePercent}%)</span>
        <span className="font-mono font-medium tabular-nums text-foreground">
          {formatMoney(taxAmount, currency)}
        </span>
      </div>
      <div className="mt-4 flex justify-between border-t border-line pt-4">
        <span className="font-display text-lg font-extrabold text-foreground">
          Total
        </span>
        <span className="font-mono text-lg font-bold tabular-nums tracking-tight text-accent">
          {formatMoney(total, currency)}
        </span>
      </div>
    </div>
  );
}
