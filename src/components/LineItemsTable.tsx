"use client";

import type { InvoiceDocument, LineItem } from "@/lib/types/invoice";
import { newLineItem } from "@/lib/defaults";
import { formatMoney } from "@/lib/format";
import { lineNetTotal } from "@/lib/calculations";

type Props = {
  doc: InvoiceDocument;
  onChange: (next: InvoiceDocument) => void;
};

export function LineItemsTable({ doc, onChange }: Props) {
  const currency = doc.currency || "EUR";

  function updateLine(id: string, patch: Partial<LineItem>) {
    onChange({
      ...doc,
      lineItems: doc.lineItems.map((l) =>
        l.id === id ? { ...l, ...patch } : l
      ),
    });
  }

  function addLine() {
    onChange({
      ...doc,
      lineItems: [...doc.lineItems, newLineItem()],
    });
  }

  function removeLine(id: string) {
    if (doc.lineItems.length <= 1) return;
    onChange({
      ...doc,
      lineItems: doc.lineItems.filter((l) => l.id !== id),
    });
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-raised/80 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-muted">
              <th className="py-3 pl-4 pr-2">Descripción</th>
              <th className="w-20 py-3 pr-2">Cant.</th>
              <th className="w-28 py-3 pr-2">P. unit.</th>
              <th className="w-20 py-3 pr-2">% dto.</th>
              <th className="w-28 py-3 pr-4 text-right">Importe</th>
              <th className="w-10 py-3 pr-3" />
            </tr>
          </thead>
          <tbody>
            {doc.lineItems.map((line) => (
              <tr
                key={line.id}
                className="border-b border-line/70 last:border-0"
              >
                <td className="py-2.5 pl-4 pr-2 align-top">
                  <input
                    className="input-field w-full"
                    value={line.description}
                    onChange={(e) =>
                      updateLine(line.id, { description: e.target.value })
                    }
                    placeholder="Concepto"
                  />
                </td>
                <td className="py-2.5 pr-2 align-top">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    className="input-field w-full font-mono tabular-nums"
                    value={line.quantity}
                    onChange={(e) =>
                      updateLine(line.id, {
                        quantity: Number(e.target.value) || 0,
                      })
                    }
                  />
                </td>
                <td className="py-2.5 pr-2 align-top">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    className="input-field w-full font-mono tabular-nums"
                    value={line.unitPrice}
                    onChange={(e) =>
                      updateLine(line.id, {
                        unitPrice: Number(e.target.value) || 0,
                      })
                    }
                  />
                </td>
                <td className="py-2.5 pr-2 align-top">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="any"
                    className="input-field w-full font-mono tabular-nums"
                    value={line.discountPercent}
                    onChange={(e) =>
                      updateLine(line.id, {
                        discountPercent: Number(e.target.value) || 0,
                      })
                    }
                  />
                </td>
                <td className="py-2.5 pr-4 text-right align-top font-mono text-sm tabular-nums text-foreground">
                  {formatMoney(lineNetTotal(line), currency)}
                </td>
                <td className="py-2.5 pr-3 align-top">
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    disabled={doc.lineItems.length <= 1}
                    className="grid h-9 w-9 place-items-center rounded-md border border-line text-muted transition-colors hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-25"
                    aria-label="Eliminar línea"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-line bg-surface-raised/40 px-4 py-3">
        <button
          type="button"
          onClick={addLine}
          className="btn-secondary w-full sm:w-auto"
        >
          + Añadir línea
        </button>
      </div>
    </div>
  );
}
