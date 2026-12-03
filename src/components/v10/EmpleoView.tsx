import { Stage } from "./Stage";
import { Stream } from "./Stream";
import { SEC } from "@/lib/sectores";
import { CrossSource } from "@/components/cruces/CrossSource";
import { getEmpleo, provName } from "@/lib/cruces/v10-data";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const qL = (q: string) => `${q.slice(5)}.º trim. ${q.slice(0, 4)}`;

/** El río del empleo de España o de una provincia, con el sector que más ha crecido y el que más ha caído desde 2008. */
export async function EmpleoView({ p = "00", hero = false, sources = true }: { p?: string; hero?: boolean; sources?: boolean }) {
  const E = await getEmpleo(); const s = E.s[p] ?? E.s["00"]; const name = provName(E.s[p] ? p : "00"); const L = E.q.length - 1;
  const ch = SEC.map((x, k) => ({ n: x.n, c: x.c, a: s[0][k], b: s[L][k] })).filter((x) => x.a && x.b != null).map((x) => ({ ...x, d: (x.b! / x.a! - 1) * 100 })).sort((a, b) => b.d - a.d);
  const tot = (r: (number | null)[]) => r.reduce<number>((a, b) => a + (b ?? 0), 0); const dt = (tot(s[L]) / tot(s[0]) - 1) * 100;
  return (
    <>
      <Stage title={`El río del empleo · ${name}`} source={`INE, Encuesta de Población Activa (tabla 65354), ${qL(E.q[0])}–${qL(E.q[L])}`} color="#22d3ee" hero={hero}>
        <Stream q={E.q} s={s} name={name} />
        <p className="mt-3 text-[14px] text-muted">Desde {E.q[0].slice(0, 4)}: <b className="text-text">{n0.format(tot(s[L]) * 1000)}</b> ocupados ({dt >= 0 ? "+" : "−"}{n0.format(Math.abs(dt))} %) · más crece <b style={{ color: ch[0]?.c }}>{ch[0]?.n} {ch[0]?.d >= 0 ? "+" : "−"}{n0.format(Math.abs(ch[0]?.d ?? 0))} %</b> · más cae <b style={{ color: ch.at(-1)?.c }}>{ch.at(-1)?.n} {(ch.at(-1)?.d ?? 0) >= 0 ? "+" : "−"}{n0.format(Math.abs(ch.at(-1)?.d ?? 0))} %</b></p>
      </Stage>
      {sources ? <CrossSource sources={[{ key: "ine", name: "Encuesta de Población Activa: ocupados por sector económico y provincia (tabla 65354)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=65354", period: `${qL(E.q[0])} a ${qL(E.q[L])}`, fetchedAt: E.fetchedAt, live: E.live }]}
        notes={["Miles de ocupados (EPA, media trimestral) por sector según CNAE-2009. En provincias pequeñas la EPA tiene más error de muestreo: mira la tendencia, no un trimestre suelto.", "Consultada con revalidación diaria (se guarda reducida: la tabla pesa más de 2 MB); copia de respaldo con npm run v10:data."]} /> : null}
    </>
  );
}
