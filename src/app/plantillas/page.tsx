"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  deleteTemplate,
  listTemplates,
  type TemplateRecord,
} from "@/lib/storage/templates";

export default function PlantillasPage() {
  const [items, setItems] = useState<TemplateRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listTemplates()
      .then((data) => {
        if (!cancelled) {
          setItems(data);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError("No se pudieron cargar las plantillas.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page-container">
      <div className="mb-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted">
          Biblioteca
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-foreground">
          Plantillas
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted">
          Reutiliza emisor, líneas e impuestos. Todo sigue almacenado en tu
          navegador.
        </p>
      </div>
      {error ? <p className="alert-error mb-6">{error}</p> : null}
      {items.length === 0 ? (
        <p className="text-sm text-muted">
          No hay plantillas. Crea una desde el{" "}
          <Link href="/editor" className="font-semibold text-accent underline">
            editor
          </Link>
          .
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((t) => (
            <li key={t.id}>
              <div className="card flex flex-wrap items-center justify-between gap-4 p-4 transition-[box-shadow] hover:shadow-[0_0_32px_-16px_var(--accent-glow)]">
                <div>
                  <p className="font-display text-lg font-bold text-foreground">
                    {t.name}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted">
                    Actualizada ·{" "}
                    {new Date(t.updatedAt).toLocaleString("es-ES")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/editor/plantilla/${t.id}`}
                    className="btn-primary"
                  >
                    Abrir
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm("¿Eliminar esta plantilla?")) return;
                      await deleteTemplate(t.id);
                      try {
                        setItems(await listTemplates());
                      } catch {
                        setError("No se pudieron cargar las plantillas.");
                      }
                    }}
                    className="btn-danger"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
