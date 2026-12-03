import { Stage } from "./Stage";
import { Reloj } from "./Reloj";
import { CrossSource } from "@/components/cruces/CrossSource";
import { getReloj, provName } from "@/lib/cruces/v10-data";

const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const mL = (k: string) => `${MES[+k.slice(5) - 1]} de ${k.slice(0, 4)}`;

/** Reloj de la población de España o de una provincia (nacimientos EMN y defunciones EDeS del INE). */
export async function RelojView({ p = "00", hero = false, sources = true }: { p?: string; hero?: boolean; sources?: boolean }) {
  const R = await getReloj(); const c = R.b[p] ? p : "00"; const name = provName(c); const L = R.m.length - 1;
  return (
    <>
      <Stage title={`El reloj de la población · ${name}`} source={`INE, Estimación Mensual de Nacimientos y Estimación de Defunciones (EDeS), ${mL(R.m[0])}–${mL(R.m[L])}`} color="#fb7185" hero={hero}>
        <Reloj name={name} m={R.m} b={R.b[c]} d={R.d[c]} />
      </Stage>
      {sources ? <RelojFuentes /> : null}
    </>
  );
}

/** Atribución del reloj (para usarla al final de la página cuando el reloj va arriba como héroe). */
export async function RelojFuentes() {
  const R = await getReloj(); const L = R.m.length - 1;
  return <CrossSource sources={[
        { key: "ine", name: "Estimación Mensual de Nacimientos (tabla 46682)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=46682", period: `${mL(R.m[0])} a ${mL(R.m[L])}`, fetchedAt: R.fetchedAt, live: R.live },
        { key: "ine", name: "Estimación del número de defunciones (EDeS), mensual (tabla 62278)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=62278", period: `${mL(R.m[0])} a ${mL(R.m[L])}`, fetchedAt: R.fetchedAt, live: R.live },
      ]} notes={[`El reloj reparte los nacimientos y las defunciones de los 12 últimos meses publicados (hasta ${mL(R.m[L])}) de forma uniforme en el tiempo: es el ritmo medio, no un registro en directo.`, "Estimaciones provisionales del INE (se revisan al publicarse el Movimiento Natural de la Población). Consultadas con revalidación diaria; copia con npm run v10:data."]} />;
}
