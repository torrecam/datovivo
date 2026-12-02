import Link from "next/link";
import { Pyramid } from "@/components/viz/Pyramid";
import { QuickStart } from "@/components/viz/QuickStart";
import { nameMap } from "@/components/viz/indicators";
import { getProvincial, getPyramid } from "@/lib/viz/data";

export const revalidate = 86400;

const FEATURES = [
  {
    href: "/piramide",
    title: "La pirámide del tiempo",
    text: "España de 1971 a 2076, año a año: observa cómo envejece el país y dónde está tu generación.",
  },
  {
    href: "/mapa",
    title: "España se mueve",
    text: "Mapa provincial de población, edad media, envejecimiento, esperanza de vida y paro, con su evolución en el tiempo.",
  },
  {
    href: "/cara-a-cara",
    title: "Cara a cara",
    text: "Pon dos provincias frente a frente en seis indicadores oficiales y en medio siglo de población.",
  },
  {
    href: "/tu-vida",
    title: "Tu vida en datos",
    text: "Con tu año de nacimiento, sexo y provincia: tu cohorte, tu esperanza de vida, tu salario frente a los demás y tu IPC.",
  },
  {
    href: "/inflacion",
    title: "Mi inflación personal",
    text: "El IPC es una media. Ajusta cuánto gastas en cada grupo y descubre cuánto te sube la vida a ti, en tu provincia.",
  },
  {
    href: "/alquiler",
    title: "Termómetro del alquiler",
    text: "Para municipios de más de 10.000 habitantes: alquiler frente a renta y peso de las viviendas turísticas, en una sola vista.",
  },
  {
    href: "/panel",
    title: "Panel por comunidad",
    text: "Paro, IPC y población de tu comunidad autónoma comparados con España desde 2015.",
  },
  {
    href: "/alertas",
    title: "Alertas por email",
    text: "Te avisamos el mismo día en que se publica un dato nuevo o cuando una serie cruza el umbral que elijas.",
  },
];

export default async function Home() {
  const [pyr, prov] = await Promise.all([getPyramid(), getProvincial()]);
  const names = nameMap(prov);
  const provinces = prov.provinces.filter((p) => p.code !== "00").map((p) => ({ code: p.code, name: names[p.code] }));
  const hero = { ...pyr, years: pyr.years.filter((y) => y <= pyr.obsLast) };
  hero.men = pyr.men.slice(0, hero.years.length);
  hero.women = pyr.women.slice(0, hero.years.length);
  return (
    <div className="space-y-10">
      <section className="dv-glow -mx-4 -mt-8 px-4 pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:pt-6">
            <p className="dv-eyebrow">Estadística oficial, sin pelearte con tablas</p>
            <h1 className="dv-display mt-3 text-4xl sm:text-6xl">
              {hero.years[0]} → {pyr.obsLast}: <span className="dv-grad">así ha envejecido España</span>
            </h1>
            <p className="mt-4 text-lg text-muted">
              Medio siglo de población en una pirámide animada. DatoVivo cruza estadísticas oficiales que se publican por separado, las adapta a tu caso y te avisa cuando cambian. Sin fines comerciales.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/tu-vida" className="btn-primary no-underline">Ver mi vida en datos</Link>
              <Link href="/mapa" className="btn-ghost no-underline">Explorar el mapa</Link>
            </div>
            <p className="mt-4 text-xs text-faint">Datos: INE, Estadística Continua de Población, a 1 de enero de cada año. El INE no participa ni patrocina esta web.</p>
          </div>
          <div className="card p-4 sm:p-5"><Pyramid data={hero} variant="hero" projUntil={pyr.years[pyr.years.length - 1]} /></div>
        </div>
      </section>

      <QuickStart provinces={provinces} />

      <section aria-labelledby="que-hay">
        <h2 id="que-hay" className="font-display text-2xl font-bold tracking-tight">Qué puedes hacer</h2>
        {[["Explorar", "Visualizaciones para entender cómo cambia España", FEATURES.slice(0, 4)], ["Herramientas", "Cálculos a tu medida y avisos cuando sale un dato nuevo", FEATURES.slice(4)]].map(([g, sub, list]) => (
        <div key={g as string} className="mt-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-accent">{g as string}</h3>
        <p className="text-sm text-muted">{sub as string}</p>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(list as typeof FEATURES).map((f) => (
            <li key={f.href}>
              <Link href={f.href} className="card block h-full p-5 no-underline transition hover:border-accent">
                <h4 className="font-display text-lg font-bold tracking-tight text-text">{f.title}</h4>
                <p className="mt-2 text-muted">{f.text}</p>
                <span className="mt-3 inline-block font-semibold text-accent">Abrir →</span>
              </Link>
            </li>
          ))}
        </ul>
        </div>
        ))}
      </section>

      <section className="card p-5 text-sm text-muted">
        <h2 className="text-base font-semibold text-text">Sobre los datos</h2>
        <p className="mt-2">
          Elaboración propia con datos extraídos del sitio web del INE: www.ine.es. Cada vista enlaza a la tabla oficial e
          indica su fecha de actualización. El INE no participa ni patrocina esta web.
        </p>
      </section>
    </div>
  );
}
