import Link from "next/link";

export default function Home() {
  return (
    <main className="page-container flex flex-1 flex-col justify-center py-20">
      <div className="relative max-w-2xl">
        <p className="animate-fade-rise font-mono text-xs font-medium uppercase tracking-[0.35em] text-accent">
          Facturas · Cotizaciones · PDF
        </p>
        <h1 className="animate-fade-rise animate-delay-1 font-display mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
          Monta el documento.
          <span className="block text-accent">Exporta en segundos.</span>
        </h1>
        <p className="animate-fade-rise animate-delay-2 mt-6 max-w-xl text-base leading-relaxed text-muted">
          Entrada tipo panel: emisor, cliente, líneas con IVA configurable y
          descarga local. Plantillas e historial viven en tu navegador (IndexedDB).
        </p>
        <div className="animate-fade-rise animate-delay-3 mt-10 flex flex-wrap items-center gap-3">
          <Link href="/editor" className="btn-primary inline-flex">
            Abrir editor
          </Link>
          <Link href="/plantillas" className="btn-secondary inline-flex">
            Plantillas
          </Link>
          <Link href="/historial" className="btn-ghost inline-flex">
            Historial
          </Link>
        </div>
        <div
          className="animate-fade-rise animate-delay-4 mt-14 h-px w-32 bg-gradient-to-r from-accent to-transparent"
          aria-hidden
        />
      </div>
    </main>
  );
}
