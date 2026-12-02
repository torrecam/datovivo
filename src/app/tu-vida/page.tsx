import type { Metadata } from "next";
import { LifeInData } from "@/components/viz/LifeInData";
import { fixName } from "@/components/viz/indicators";
import { VizSource } from "@/components/viz/VizSource";
import { getLifeBase, getProvAges, getProvincial, getTableInfos, PROV_CCAA, T } from "@/lib/viz/data";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "Tu vida en datos",
  description: "Con tu año de nacimiento, sexo, provincia y sueldo: tu generación, tu esperanza de vida, tu lugar en el reparto salarial y lo que ha subido tu euro. Se calcula en tu navegador.",
};

export default async function TuVidaPage() {
  const [ages, life, prov, tables] = await Promise.all([
    getProvAges(), getLifeBase(), getProvincial(), getTableInfos([T.popProv, T.mort, T.sal, T.ipc, T.ipcAlq]),
  ]);
  const provinces = prov.provinces.filter((p) => p.code !== "00").map((p) => ({ code: p.code, name: fixName(p.name) })).sort((a, b) => a.name.localeCompare(b.name, "es"));
  const fetchedAt = [ages.fetchedAt, life.fetchedAt].sort()[0];
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/tu-vida" title="Tu vida en datos:" highlight="contada por la estadística oficial"
        lead="Cinco datos sobre ti y cuatro tarjetas: cuántos sois en tu quinta, cuánto te queda de media, dónde está tu sueldo y cuánto ha encogido tu euro. Nada sale de tu navegador." />
      <div>
        <LifeInData ages={ages} provinces={provinces} provCcaa={PROV_CCAA}
          life={{ ex: life.ex, sv: life.sv, mortYear: life.mortYear, salaries: life.salaries, salYear: life.salYear, ipc: life.ipc, ipcAlq: life.ipcAlq }} />
      </div>
      <NextSteps from="/tu-vida" />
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
