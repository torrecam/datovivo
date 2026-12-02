import { blockById } from "@/lib/site";
import { SubTabs } from "./SubTabs";

/** Cabecera de cada pantalla de la ficha: título del bloque, una línea de contexto y sus subpestañas. */
export function BlockHead({ id, base, lead }: { id: string; base: string; lead?: string }) {
  const b = blockById(id);
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div>
        <h2 className="dv-h2 flex items-center gap-2.5"><span aria-hidden="true" className="dv-blockic" style={{ "--c": b.color } as React.CSSProperties}>{b.icon}</span>{b.title}</h2>
        {lead ? <p className="mt-1 text-[15px] text-muted">{lead}</p> : null}
      </div>
      {b.tabs ? <SubTabs base={base} block={b.id} label={b.title} tabs={b.tabs} color={b.color} /> : null}
    </div>
  );
}
