import { fichaMeta, loadFicha, resolve, type SlugParams, n1 } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import Link from "next/link";
import { How } from "@/components/ui";
import { Stage } from "@/components/v10/Stage";
import { HeatRise } from "@/components/v10/HeatRise";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "clima"); }

export default async function Clima({ params }: Props) {
  const { slug } = await params;
  const { base, code } = resolve(slug, "clima");
  const { K, prov, k } = await loadFicha(code);
  return (
    <>
      <BlockHead id="clima" base={base} lead="Cómo ha cambiado el calor desde 1961." />
        {k ? (
          <>
          <Stage title={`El calor sube en ${k.cap}`} source={`Open-Meteo / Copernicus ERA5 (CC BY 4.0), ${K.first}–${K.last}`} color="#ef4444" hero className="mb-5"><HeatRise series={k.series} first={K.first} cap={k.cap} /></Stage>
          <div className="card p-5">
            <p className="text-[15px]">En <b>{k.cap}</b>, de <b>{n1.format(k.d35a)}</b> días de 35 °C al año (1961-1990) a <b className="text-danger">{n1.format(k.d35b)}</b> (1996-2025). Noches tropicales: {n1.format(k.n20a)} → <b>{n1.format(k.n20b)}</b>.</p>
            <p className="mt-2 text-sm font-semibold"><Link href={`/explorar/calor?p=${prov}`} className="text-accent">Calor y población mayor en las 52 provincias →</Link></p>
            <How>Temperaturas diarias del reanálisis ERA5 (Copernicus) en la celda de la capital de provincia, vía Open-Meteo. Es un dato de rejilla (unos 25 km), no de una estación: los valores absolutos pueden diferir de los de AEMET; la tendencia es comparable.</How>
          </div>
          </>
        ) : <p className="card p-5 text-muted">Sin serie de temperatura para esta provincia.</p>}
    </>
  );
}
