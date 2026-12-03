import Link from "next/link";

/** Sistema visual v5: cifra grande con icono, comparación ▲▼ en una píldora y una línea de contexto. */
export type Delta = { text: string; dir: "up" | "down" | "eq"; good?: boolean | null };
export function Kpi({ icon, label, value, unit, delta, hint, tone, href, color, size = "lg" }: {
  icon?: string; label: string; value: React.ReactNode; unit?: string; delta?: Delta | null; hint?: React.ReactNode;
  tone?: "ok" | "warn" | "danger" | "accent"; href?: string; color?: string; size?: "lg" | "md";
}) {
  const c = tone === "ok" ? "text-ok" : tone === "warn" ? "text-warn" : tone === "danger" ? "text-danger" : tone === "accent" ? "text-accent" : "text-text";
  const body = (
    <>
      {color ? <i aria-hidden="true" className="absolute right-3.5 top-3.5 h-2 w-2 rounded-full" style={{ background: color }} /> : null}
      {icon ? <span aria-hidden="true" className="block text-[22px] leading-none">{icon}</span> : null}
      <span className={`block text-[13px] leading-snug text-muted ${icon ? "mt-1.5" : ""}`}>{label}</span>
      <span className={`dv-bignum mt-1 block leading-[1.02] ${size === "lg" ? "text-[34px] sm:text-[44px]" : "text-[28px] sm:text-[32px]"} ${c}`}>
        {typeof value === "string" ? <span data-count="">{value}</span> : value}{unit ? <small className="ml-1 text-[0.42em] font-semibold tracking-normal text-muted">{unit}</small> : null}
      </span>
      {delta ? <DeltaPill d={delta} /> : null}
      {hint ? <span className="mt-1.5 block text-[12.5px] leading-snug text-muted">{hint}</span> : null}
    </>
  );
  return href ? (
    <Link href={href} className="card dv-kpi dv-lift relative block p-4 text-text no-underline" style={color ? ({ "--c": color } as React.CSSProperties) : undefined}>{body}<span aria-hidden="true" className="dv-kpi-go">→</span></Link>
  ) : <div className="card dv-kpi relative p-4" style={color ? ({ "--c": color } as React.CSSProperties) : undefined}>{body}</div>;
}
export function DeltaPill({ d }: { d: Delta }) {
  const col = d.good == null ? "text-muted" : d.good ? "text-ok" : "text-danger";
  return (
    <span className={`mt-2 inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5 text-[12.5px] font-bold ${col}`}>
      <span aria-hidden="true">{d.dir === "up" ? "▲" : d.dir === "down" ? "▼" : "="}</span>{d.text}
    </span>
  );
}
/** ▲▼ frente a una referencia: `lowerIsBetter` decide el color. */
export function vs(v: number | null | undefined, ref: number | null | undefined, label = "España", { lowerIsBetter = true, unit = "%", digits = 0 }: { lowerIsBetter?: boolean; unit?: "%" | "pp" | "abs"; digits?: number } = {}): Delta | null {
  if (v == null || ref == null || !Number.isFinite(v) || !Number.isFinite(ref) || ref === 0) return null;
  const diff = unit === "%" ? (v / ref - 1) * 100 : v - ref;
  const f = new Intl.NumberFormat("es-ES", { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: "always" });
  const r = Number(f.format(Math.abs(diff)).replace(/\./g, "").replace(",", "."));
  if (r === 0) return { text: `igual que ${label}`, dir: "eq", good: null };
  const up = diff > 0;
  return { text: `${f.format(Math.abs(diff))}${unit === "%" ? " %" : unit === "pp" ? " pp" : ""} ${up ? "más" : "menos"} que ${label}`, dir: up ? "up" : "down", good: lowerIsBetter ? !up : up };
}

/** «ⓘ Cómo se calcula»: explicación plegada al pie de cada gráfico. */
export function How({ children, title = "Cómo se calcula" }: { children: React.ReactNode; title?: string }) {
  return (
    <details className="dv-how mt-3">
      <summary>{title}</summary>
      <div className="mt-2 space-y-1.5 text-[13.5px] text-muted">{children}</div>
    </details>
  );
}

/** Pie de fuentes compacto: una línea siempre visible (con el texto obligatorio del INE) y el detalle plegado. */
export function SourceFooter({ orgs, ine = true, how, children }: { orgs: string[]; ine?: boolean; how?: React.ReactNode; children?: React.ReactNode }) {
  const list = [...new Set(orgs.filter(Boolean))];
  return (
    <footer aria-label="Fuentes de los datos" className="mt-10 border-t border-border pt-3 text-[13px] text-muted">
      <p>
        <span aria-hidden="true">📊 </span><b className="text-text">Fuentes:</b> {list.join(" · ")}.{" "}
        {ine ? <>Elaboración propia con datos extraídos del sitio web del INE: <a href="https://www.ine.es" className="underline text-accent" rel="noopener noreferrer">www.ine.es</a></> : "Elaboración propia."}
      </p>
      {how ? <How>{how}</How> : null}
      <details className="dv-how mt-1.5">
        <summary>Licencias, fechas y avisos</summary>
        <div className="mt-2 space-y-2 text-[13px]">
          {children}
          <p>Cruces, cálculos y textos son responsabilidad de Powstats. Ninguno de los organismos citados participa, patrocina ni avala esta web. Proyecto sin fines comerciales.</p>
        </div>
      </details>
    </footer>
  );
}
