import { fichaMeta, loadFicha, resolve, type SlugParams, n0, n3 } from "@/lib/ficha-ctx";
import { Fold } from "@/components/Fold";
import { BlockHead } from "@/components/ficha/BlockHead";
import { Kpi, How } from "@/components/ui";
import { Stage } from "@/components/v10/Stage";
import { Spiral } from "@/components/v9/Spiral";
import { getIpc } from "@/lib/cruces/v9-data";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "precios"); }

export default async function Precios({ params }: Props) {
  const { slug } = await params;
  const { base, code } = resolve(slug, "precios");
  const { name, V, F, provName, viv, fuel, fuelS } = await loadFicha(code);
  const ipc = await getIpc();
  return (
    <>
      <BlockHead id="precios" base={base} lead="Lo que cuesta el día a día aquí." />
      <Stage title="La espiral de los precios · España" source={`INE, IPC general, tasa anual (serie IPC290750), ${ipc.s[0][0].slice(0, 4)}–${ipc.s.at(-1)![0].slice(0, 4)}`} color="#f59e0b" hero className="mb-5"><Spiral s={ipc.s} /></Stage>
          <Fold title="Ver renta, carburantes y las gasolineras más baratas">
          <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.2fr]">
            <div className="grid grid-cols-2 gap-3">
              <Kpi size="md" icon="💶" label={`Renta neta por hogar (${V.rentaYear})`} value={viv ? n0.format(viv[8]) : "—"} unit="€" />
              <Kpi size="md" icon="🧍" label="Renta neta por persona" value={viv?.[9] ? n0.format(viv[9]) : "—"} unit="€" />
              <Kpi size="md" icon="⛽" label="Gasóleo A, mediana" value={fuel.med != null ? n3.format(fuel.med) : "—"} unit="€/l" hint={fuel.scope === "prov" ? `provincia (sin gasolineras en ${name})` : `${fuel.n} gasolineras en ${name}`} />
              <Kpi size="md" icon="⛽" label="Gasolina 95, mediana" value={fuelS.med != null ? n3.format(fuelS.med) : "—"} unit="€/l" hint={`España: ${F.es.s.med != null ? n3.format(F.es.s.med) : "—"} €/l`} />
            </div>
            <div className="card p-5">
              <h3 className="font-display text-lg font-bold">Las más baratas hoy{fuel.scope === "prov" ? ` en ${provName}` : ` en ${name}`}</h3>
              <ol className="mt-2 divide-y divide-border">
                {fuel.items.map((s, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 py-2 text-[14.5px]"><span className="min-w-0"><b>{s.r}</b><span className="block truncate text-[12.5px] text-muted">{s.d}</span></span><span className="tabular-nums font-bold">{n3.format(s.v)} €/l</span></li>
                ))}
              </ol>
              <How>Precios publicados por las gasolineras en el MITECO ({F.fecha}). Se cruzan con el municipio por su nombre; si no hay ninguna, se muestra la provincia.</How>
            </div>
          </div>
          </Fold>
    </>
  );
}
