/** Esqueleto de carga de las visualizaciones (se ve al navegar mientras llega la página). */
export function VizSkeleton({ label, aside = false }: { label: string; aside?: boolean }) {
  return (
    <div className="-mx-4 -mt-8 px-4 pt-8" role="status" aria-live="polite">
      <span className="sr-only">Cargando {label}…</span>
      <div className="dv-skel h-3 w-40" />
      <div className="dv-skel mt-4 h-12 w-full max-w-3xl" />
      <div className="dv-skel mt-3 h-5 w-full max-w-xl" />
      <div className={`mt-8 grid gap-5 ${aside ? "lg:grid-cols-[1.55fr_1fr]" : ""}`}>
        <div className="card p-5"><div className="dv-skel h-14 w-32" /><div className="dv-skel mt-4 aspect-[16/9] w-full" /></div>
        {aside ? <div className="space-y-4"><div className="card p-5"><div className="dv-skel h-40" /></div><div className="card p-5"><div className="dv-skel h-56" /></div></div> : null}
      </div>
    </div>
  );
}
