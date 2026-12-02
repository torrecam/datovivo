import { Flows } from "@/components/v9/Flows";
import { CrossSource } from "@/components/cruces/CrossSource";
import { Kpi } from "@/components/ui";
import { getMig, migOf } from "@/lib/cruces/v9-data";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const sg = (x: number) => `${x >= 0 ? "+" : "−"}${n0.format(Math.abs(Math.round(x)))}`;

/** Migraciones interprovinciales de una provincia (ficha y Explorar). */
export async function MigView({ p }: { p: string }) {
  const M = await getMig(); const D = migOf(M, p); const Y = D.years.at(-1)!;
  const ranked = Object.entries(Y.net).sort((a, b) => b[1] - a[1]); const pos = ranked.findIndex(([c]) => c === p) + 1;
  const nets = D.years.map((y) => y.tin - y.tout); const sum = nets.reduce((s, x) => s + x, 0);
  const top = Y.inn[0], topOut = Y.out[0];
  const mx = Math.max(...ranked.map(([, v]) => Math.abs(v)));
  return (
    <>
      <div className="dv-stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi size="md" icon="➡️" label={`Llegan de otras provincias (${Y.y})`} value={n0.format(Y.tin)} hint={top ? `sobre todo de ${D.names[top[0]]} (${n0.format(top[1])})` : undefined} color="#22d3ee" />
        <Kpi size="md" icon="⬅️" label="Se van a otras provincias" value={n0.format(Y.tout)} hint={topOut ? `sobre todo a ${D.names[topOut[0]]} (${n0.format(topOut[1])})` : undefined} color="#818cf8" />
        <Kpi size="md" icon="⚖️" label={`Saldo ${D.years[0].y}–${Y.y}`} value={sg(sum)} tone={sum >= 0 ? "ok" : "danger"} hint={nets.map((x) => sg(x)).join(" · ")} color="#f43f5e" />
        <Kpi size="md" icon="🏅" label="Puesto por saldo" value={`${pos}º`} unit="de 52" hint={`1º ${D.names[ranked[0][0]]} (${sg(ranked[0][1])}); 52º ${D.names[ranked.at(-1)![0]]} (${sg(ranked.at(-1)![1])})`} color="#fbbf24" />
      </div>
      <section className="card dv-topline mt-4 p-4 sm:p-5" style={{ "--c": "#22d3ee" } as React.CSSProperties}>
        <h3 className="font-display text-lg font-bold">De dónde vienen · a dónde van</h3>
        <div className="mt-2"><Flows years={D.years.map(({ y, inn, out, tin, tout }) => ({ y, inn, out, tin, tout }))} names={D.names} p={p} /></div>
      </section>
      <section className="card mt-4 p-4 sm:p-5">
        <h3 className="font-display text-lg font-bold">Las 52 provincias · saldo {Y.y}</h3>
        <ol className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {ranked.map(([c, v], i) => (
            <li key={c} className={`grid grid-cols-[1.6rem_minmax(0,8rem)_1fr_4rem] items-center gap-2 text-[13px] ${c === p ? "font-bold" : ""}`}>
              <span className="text-faint tabular-nums">{i + 1}</span><span className="truncate">{D.names[c]}</span>
              <span className="relative h-2.5 rounded-full bg-surface-2" aria-hidden="true"><i className="dv-barx absolute top-0 block h-full rounded-full" style={{ left: v >= 0 ? "50%" : `${50 - (Math.abs(v) / mx) * 50}%`, width: `${(Math.abs(v) / mx) * 50}%`, background: v >= 0 ? "var(--ok)" : "var(--danger)" }} /></span>
              <span className={`text-right tabular-nums ${v >= 0 ? "text-ok" : "text-danger"}`}>{sg(v)}</span>
            </li>
          ))}
        </ol>
      </section>
      <CrossSource sources={[{ key: "ine", name: "Estadística de Migraciones y Cambios de Residencia: migraciones interprovinciales por provincia de procedencia y destino (tabla 69742)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=69742", period: `${D.years[0].y}–${Y.y}, ambos sexos`, fetchedAt: M.fetchedAt, live: M.live }]}
        notes={["Cambios de residencia entre provincias (no incluye llegadas del extranjero ni salidas al extranjero). La serie empieza en 2021 con la nueva estadística EMCR; los años anteriores (EM) tienen otro método y no se mezclan.", "Revalidación diaria contra la API del INE; si falla, copia del repositorio (npm run v9:data)."]} />
    </>
  );
}
