import { Deposito } from "@/components/cruces/Deposito";
import { CrossSource } from "@/components/cruces/CrossSource";
import { getRadar, getVivienda } from "@/lib/cruces/data";
import { BIN, BIN0, cheapest, getCarburantes, summarize } from "@/lib/cruces/fuel";
import { provinciaNames } from "@/lib/catalog";
import geo from "@/data/viz/mapa-provincias.json";


/** Depósito: precio de hoy en las gasolineras. `lock` fija el municipio (ficha). */
export async function DepositoView({ lock }: { lock?: string } = {}) {
  const c = await getCarburantes(); const S = summarize(c); const R = getRadar(); const V = getVivienda();
  const init = lock && R.munis[lock] ? lock : "26089";
  // Renta neta media por persona de cada provincia, ponderada por población (municipios con renta publicada)
  const acc: Record<string, [number, number]> = {};
  for (const m of V.munis) { if (m[9] && m[10]) { const a = (acc[m[2]] ??= [0, 0]); a[0] += m[9] * m[10]; a[1] += m[10]; } }
  const rp = Object.fromEntries(Object.entries(acc).map(([p, [s, n]]) => [p, Math.round(s / n)]));
  return (
    <div>
      <Deposito data={{
        fecha: S.fecha, n: S.n, es: S.es, prov: S.prov, hist: S.hist, provHist: S.provHist, bin0: BIN0, bin: BIN, names: provinciaNames, rp, geo,
        lock: !!lock,
        initial: { m: init, name: R.munis[init][0], prov: init.slice(0, 2), provName: provinciaNames[init.slice(0, 2)], g: cheapest(c, init, "g"), s: cheapest(c, init, "s") },
      }} />
      <CrossSource
        sources={[
          { key: "miteco", period: `precios del ${S.fecha} (hora peninsular)`, fetchedAt: S.fetchedAt, live: S.live },
          { key: "ine", name: "Atlas de Distribución de Renta de los Hogares (renta neta media por persona)", url: "https://www.ine.es/experimental/atlas/experimental_atlas.htm", period: String(V.rentaYear), fetchedAt: V.fetchedAt, live: false },
        ]}
        notes={[
          "Precios de venta al público comunicados por las estaciones al Ministerio; se consultan en directo cada 30 minutos (si el servicio no responde, se usa la última copia guardada).",
          "Ahorro anual = (precio mediano del municipio − el más barato) × litros × 2 depósitos al mes × 12. No incluye el coste de desplazarse.",
          "Días de renta = coste del depósito al precio mediano provincial ÷ (renta neta media por persona de la provincia ÷ 365). La renta provincial se pondera con la población de los municipios con renta publicada.",
        ]} />
    </div>
  );
}
