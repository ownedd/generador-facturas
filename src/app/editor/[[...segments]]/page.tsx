import { EditorScreen, type EditorLoad } from "@/components/EditorScreen";

type PageProps = {
  params: Promise<{ segments?: string[] }>;
};

export default async function EditorPage({ params }: PageProps) {
  const { segments } = await params;
  const [a, b] = segments ?? [];
  const load: EditorLoad =
    a === "plantilla" && b
      ? { type: "plantilla", id: b }
      : a === "historial" && b
        ? { type: "historial", id: b }
        : { type: "new" };

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted">
            Módulo
          </p>
          <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-foreground">
            Editor
          </h1>
        </div>
        <p className="max-w-sm text-sm text-muted">
          Valida cliente y líneas antes de exportar. Cada PDF descargado se
          archiva en historial.
        </p>
      </div>
      <EditorScreen load={load} />
    </div>
  );
}
