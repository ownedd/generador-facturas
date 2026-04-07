"use client";

import { useCallback, useEffect, useState } from "react";
import { createDefaultInvoiceDocument } from "@/lib/defaults";
import { getTemplate, saveTemplate } from "@/lib/storage/templates";
import { appendHistory, getHistoryEntry } from "@/lib/storage/history";
import { renderInvoicePdfBlob } from "@/lib/pdf/renderInvoicePdf";
import {
  sanitizedDocumentForPdf,
  validateInvoiceDocument,
} from "@/lib/validation";
import { InvoiceForm } from "@/components/InvoiceForm";
import { LineItemsTable } from "@/components/LineItemsTable";
import { TotalsSummary } from "@/components/TotalsSummary";

export type EditorLoad =
  | { type: "new" }
  | { type: "plantilla"; id: string }
  | { type: "historial"; id: string };

export function EditorScreen({ load }: { load: EditorLoad }) {
  const [doc, setDoc] = useState(createDefaultInvoiceDocument);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [loadReady, setLoadReady] = useState(load.type === "new");

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (load.type === "new") {
        setDoc(createDefaultInvoiceDocument());
        setLoadReady(true);
        return;
      }
      setLoadReady(false);
      setLoadError(null);
      try {
        if (load.type === "plantilla") {
          const t = await getTemplate(load.id);
          if (!t) throw new Error("Plantilla no encontrada.");
          if (!cancelled) {
            setDoc(structuredClone(t.document));
            setLoadReady(true);
          }
        } else {
          const h = await getHistoryEntry(load.id);
          if (!h) throw new Error("Entrada de historial no encontrada.");
          if (!cancelled) {
            setDoc(structuredClone(h.document));
            setLoadReady(true);
          }
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(
            e instanceof Error ? e.message : "No se pudo cargar el documento."
          );
          setDoc(createDefaultInvoiceDocument());
          setLoadReady(true);
        }
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const downloadPdf = useCallback(async () => {
    setFormError(null);
    const err = validateInvoiceDocument(doc);
    if (err) {
      setFormError(err);
      return;
    }
    setBusy(true);
    try {
      const toRender = sanitizedDocumentForPdf(doc);
      const blob = await renderInvoicePdfBlob(toRender);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug =
        doc.docNumber?.trim().replace(/\s+/g, "_") || `doc-${Date.now()}`;
      const prefix = doc.kind === "factura" ? "factura" : "cotizacion";
      a.href = url;
      a.download = `${prefix}-${slug}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      await appendHistory(structuredClone(doc));
    } catch {
      setFormError("No se pudo generar el PDF.");
    } finally {
      setBusy(false);
    }
  }, [doc]);

  const onSaveTemplate = useCallback(async () => {
    const name = window.prompt("Nombre de la plantilla");
    if (name === null || !name.trim()) return;
    const err = validateInvoiceDocument(doc);
    if (err) {
      setFormError(err);
      return;
    }
    try {
      await saveTemplate(name, structuredClone(doc));
      window.alert("Plantilla guardada.");
    } catch {
      setFormError("No se pudo guardar la plantilla.");
    }
  }, [doc]);

  const onReset = useCallback(() => {
    if (
      window.confirm("¿Descartar cambios y empezar un documento nuevo?")
    ) {
      setDoc(createDefaultInvoiceDocument());
      setFormError(null);
      setLoadError(null);
    }
  }, []);

  if (!loadReady) {
    return (
      <p className="font-mono text-sm text-muted">
        <span className="inline-block animate-pulse">▍</span> Cargando…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {loadError ? <p className="alert-warn">{loadError}</p> : null}
      {formError ? <p className="alert-error">{formError}</p> : null}

      <div className="card flex flex-wrap items-center gap-2 p-3">
        <button
          type="button"
          onClick={() => void downloadPdf()}
          disabled={busy}
          className="btn-primary"
        >
          {busy ? "Generando…" : "Descargar PDF"}
        </button>
        <button
          type="button"
          onClick={() => void onSaveTemplate()}
          className="btn-secondary"
        >
          Guardar plantilla
        </button>
        <button type="button" onClick={onReset} className="btn-ghost">
          Nuevo documento
        </button>
      </div>

      <InvoiceForm doc={doc} onChange={setDoc} />
      <section>
        <h2 className="label-upper mb-3">Líneas de detalle</h2>
        <LineItemsTable doc={doc} onChange={setDoc} />
        <TotalsSummary doc={doc} />
      </section>
    </div>
  );
}
