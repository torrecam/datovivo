import { Stage } from "./Stage";
import { Huella, type HuellaSet } from "@/components/v9/Huella";
import { HUELLA_AXES, huella } from "@/lib/cruces/v9-data";
import { getRadar } from "@/lib/cruces/data";
import { gemelos } from "@/lib/cruces/ficha";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
const fmt: Record<string, (v: number) => string> = {
  renta: (v) => `${n0.format(v)} €`, alq: (v) => `${n0.format(v)} €`, esf: (v) => `${n0.format(v * 100)} %`, paro: (v) => `${n1.format(v)} %`,
  vt: (v) => `${n2.format(v)} %`, crec: (v) => `${v >= 0 ? "+" : "−"}${n0.format(Math.abs(v))} %`, emp: (v) => n1.format(v),
};
/** Héroe de Comparar: la huella del municipio (radar de percentiles) frente a la mediana, el mayor de la provincia y sus gemelos. */
export function HuellaHero({ code, name }: { code: string; name: string }) {
  const H = huella(); const R = getRadar(); const prov = code.slice(0, 2);
  const set = (id: string, n: string): HuellaSet => ({ id, n, v: HUELLA_AXES.map((a) => H.pct[id]?.[a.k] ?? null), raw: HUELLA_AXES.map((a) => { const x = H.vals[id]?.[a.k]; return x == null ? "—" : fmt[a.k](x); }) });
  const medSet: HuellaSet = { id: "es", n: "Mediana de España", v: HUELLA_AXES.map(() => 50), raw: HUELLA_AXES.map((a) => (H.med[a.k] == null ? "—" : fmt[a.k](H.med[a.k]!))) };
  const big = Object.entries(R.munis).filter(([c]) => c.startsWith(prov) && c !== code).sort((a, b) => (b[1][2] ?? 0) - (a[1][2] ?? 0))[0];
  const tw = gemelos(code).slice(0, 2);
  const others = [medSet, ...(big ? [set(big[0], big[1][0])] : []), ...tw.map((t) => set(t.code, R.munis[t.code][0]))];
  return (
    <Stage title={`La huella de ${name}`} source="INE (renta, padrón, DIRCE, viviendas turísticas) · MIVAU (SERPAVI) · SEPE" color="#0ea5e9" hero>
      <p className="mb-1 text-[13px] text-muted">Percentil entre los municipios de España (0 el más bajo, 100 el más alto).</p>
      <Huella axes={HUELLA_AXES.map((a) => a.l)} me={set(code, name)} others={others} />
    </Stage>
  );
}
