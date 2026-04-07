"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { computeTotals } from "@/lib/calculations";
import { formatMoney } from "@/lib/format";
import { renderInvoicePdfBlob } from "@/lib/pdf/renderInvoicePdf";
import {
  deleteHistoryEntry,
  listHistory,
  type HistoryRecord,
} from "@/lib/storage/history";
import { sanitizedDocumentForPdf } from "@/lib/validation";

function docLabel(r: HistoryRecord): string {
  const d = r.document;
  const kind = d.kind === "factura" ? "Factura" : "Cotización";
  const client = d.client.name.trim() || "Sin cliente";
  const num = d.docNumber.trim() ? ` · ${d.docNumber}` : "";
  return `${kind}${num} — ${client}`;
}

export default function HistorialPage() {
  const [items, setItems] = useState<HistoryRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listHistory()
      .then((data) => {
        if (!cancelled) {
          setItems(data);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError("No se pudo cargar el historial.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function downloadRow(r: HistoryRecord) {
    setBusyId(r.id);
    setError(null);
    try {
      const toRender = sanitizedDocumentForPdf(r.document);
      const blob = await renderInvoicePdfBlob(toRender);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug =
        r.document.docNumber?.trim().replace(/\s+/g, "_") || r.id.slice(0, 8);
      const prefix =
        r.document.kind === "factura" ? "factura" : "cotizacion";
      a.href = url;
      a.download = `${prefix}-${slug}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("No se pudo generar el PDF.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="page-container">
      <div className="mb-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted">
          Registro
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-foreground">
          Historial
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted">
          Cada PDF generado desde el editor queda aquí para reeditarlo o volver
          a exportar.
        </p>
      </div>
      {error ? <p className="alert-error mb-6">{error}</p> : null}
      {items.length === 0 ? (
        <p className="text-sm text-muted">
          El historial está vacío. Descarga un PDF desde el{" "}
          <Link href="/editor" className="font-semibold text-accent underline">
            editor
          </Link>{" "}
          para registrar una entrada.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((r) => {
            const { total } = computeTotals(
              r.document.lineItems,
              r.document.taxRatePercent
            );
            const cur = r.document.currency || "EUR";
            return (
              <li key={r.id}>
                <div className="card flex flex-wrap items-center justify-between gap-4 p-4 transition-[box-shadow] hover:shadow-[0_0_32px_-16px_var(--accent-glow)]">
                  <div>
                    <p className="font-display text-lg font-bold text-foreground">
                      {docLabel(r)}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted">
                      {new Date(r.createdAt).toLocaleString("es-ES")} · Total{" "}
                      <span className="text-accent">{formatMoney(total, cur)}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => void downloadRow(r)}
                      className="btn-primary"
                    >
                      {busyId === r.id ? "PDF…" : "PDF"}
                    </button>
                    <Link
                      href={`/editor/historial/${r.id}`}
                      className="btn-secondary inline-flex items-center justify-center"
                    >
                      Editar
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm("¿Eliminar esta entrada?")) return;
                        await deleteHistoryEntry(r.id);
                        try {
                          setItems(await listHistory());
                        } catch {
                          setError("No se pudo cargar el historial.");
                        }
                      }}
                      className="btn-danger"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
