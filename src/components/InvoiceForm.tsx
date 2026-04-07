"use client";

import type { InvoiceDocument } from "@/lib/types/invoice";
import type { Party } from "@/lib/types/invoice";

type Props = {
  doc: InvoiceDocument;
  onChange: (next: InvoiceDocument) => void;
};

function PartyBlock({
  title,
  party,
  onPartyChange,
}: {
  title: string;
  party: Party;
  onPartyChange: (p: Party) => void;
}) {
  const field = (label: string, key: keyof Party, type: string = "text") => (
    <label className="flex flex-col gap-1.5">
      <span className="label-upper">{label}</span>
      <input
        type={type}
        className="input-field w-full"
        value={party[key] as string}
        onChange={(e) =>
          onPartyChange({ ...party, [key]: e.target.value })
        }
      />
    </label>
  );

  return (
    <fieldset className="card p-4 sm:p-5">
      <legend className="label-upper px-1">{title}</legend>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {field("Nombre / Razón social", "name")}
        {field("NIF / CIF / RFC", "taxId")}
        {field("Dirección", "address")}
        {field("Email", "email", "email")}
        {field("Teléfono", "phone", "tel")}
      </div>
    </fieldset>
  );
}

export function InvoiceForm({ doc, onChange }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <div className="card flex flex-wrap items-end gap-4 p-4 sm:p-5">
        <label className="flex min-w-[10rem] flex-col gap-1.5">
          <span className="label-upper">Tipo</span>
          <select
            className="select-field w-full min-w-[8rem]"
            value={doc.kind}
            onChange={(e) =>
              onChange({
                ...doc,
                kind: e.target.value as InvoiceDocument["kind"],
              })
            }
          >
            <option value="factura">Factura</option>
            <option value="cotizacion">Cotización</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="label-upper">Moneda (ISO)</span>
          <input
            className="input-field w-24 uppercase"
            value={doc.currency}
            onChange={(e) =>
              onChange({ ...doc, currency: e.target.value.toUpperCase() })
            }
            maxLength={3}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="label-upper">IVA %</span>
          <input
            type="number"
            min={0}
            step="any"
            className="input-field w-24 font-mono tabular-nums"
            value={doc.taxRatePercent}
            onChange={(e) =>
              onChange({
                ...doc,
                taxRatePercent: Number(e.target.value) || 0,
              })
            }
          />
        </label>
      </div>

      <div className="card grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
        <label className="flex flex-col gap-1.5">
          <span className="label-upper">Número</span>
          <input
            className="input-field font-mono"
            value={doc.docNumber}
            onChange={(e) => onChange({ ...doc, docNumber: e.target.value })}
            placeholder="2025-001"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="label-upper">Fecha</span>
          <input
            type="date"
            className="input-field font-mono text-sm"
            value={doc.issueDate}
            onChange={(e) => onChange({ ...doc, issueDate: e.target.value })}
          />
        </label>
        {doc.kind === "cotizacion" ? (
          <label className="flex flex-col gap-1.5">
            <span className="label-upper">Válida hasta</span>
            <input
              type="date"
              className="input-field font-mono text-sm"
              value={doc.validUntil}
              onChange={(e) =>
                onChange({ ...doc, validUntil: e.target.value })
              }
            />
          </label>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PartyBlock
          title="Emisor"
          party={doc.issuer}
          onPartyChange={(issuer) => onChange({ ...doc, issuer })}
        />
        <PartyBlock
          title="Cliente"
          party={doc.client}
          onPartyChange={(client) => onChange({ ...doc, client })}
        />
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="label-upper">Notas (opcional)</span>
        <textarea
          className="textarea-field"
          rows={3}
          value={doc.notes}
          onChange={(e) => onChange({ ...doc, notes: e.target.value })}
          placeholder="Condiciones de pago, referencias..."
        />
      </label>
    </div>
  );
}
