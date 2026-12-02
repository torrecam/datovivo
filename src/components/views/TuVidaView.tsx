import { LifeInData } from "@/components/viz/LifeInData";
import { fixName } from "@/components/viz/indicators";
import { VizSource } from "@/components/viz/VizSource";
import { getLifeBase, getProvAges, getProvincial, getTableInfos, PROV_CCAA, T } from "@/lib/viz/data";


/** Tu quinta: tu generación, esperanza de vida, sueldo y euro. `lock` fija la provincia (ficha). */
export async function TuVidaView({ lock }: { lock?: string } = {}) {
  const [ages, life, prov, tables] = await Promise.all([
    getProvAges(), getLifeBase(), getProvincial(), getTableInfos([T.popProv, T.mort, T.sal, T.ipc, T.ipcAlq]),
  ]);
  const provinces = prov.provinces.filter((p) => p.code !== "00").map((p) => ({ code: p.code, name: fixName(p.name) })).sort((a, b) => a.name.localeCompare(b.name, "es"));
  const fetchedAt = [ages.fetchedAt, life.fetchedAt].sort()[0];
  return (
    <div>
      <div>
        <LifeInData ages={ages} provinces={provinces} provCcaa={PROV_CCAA} lock={lock}
          life={{ ex: life.ex, sv: life.sv, mortYear: life.mortYear, salaries: life.salaries, salYear: life.salYear, ipc: life.ipc, ipcAlq: life.ipcAlq }} />
      </div>
      <VizSource tables={tables} fetchedAt={fetchedAt} live={life.live}
        notes={[
          `Personas por edad y provincia a ${ages.date ? new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${ages.date}T00:00:00Z`)) : "1 de enero"} (Estadística Continua de Población, copia anual incluida en DatoVivo). La última edad agrupa 100 años o más.`,
          "Esperanza de vida y supervivencia: tablas de mortalidad de España por sexo; son medias nacionales, no una predicción individual.",
          "Percentil del sueldo aproximado: el INE publica los percentiles 10, 25, 50, 75 y 90 de la ganancia anual por comunidad autónoma; DatoVivo interpola linealmente entre ellos y extrapola las colas. Ceuta y Melilla usan el dato nacional.",
          "IPC general y de vivienda en alquiler, nacional, base 2021; las series enlazadas solo están disponibles desde enero de 2002.",
          "Todos los cálculos se hacen en tu navegador y no se guardan.",
        ]} />
    </div>
  );
}
