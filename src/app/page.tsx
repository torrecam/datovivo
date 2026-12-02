import Link from "next/link";

const FEATURES = [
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

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-accent-soft/60 p-6 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">Estadística oficial, sin pelearte con tablas</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">
          Los datos oficiales, cruzados y explicados para tu caso.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          DatoVivo junta series que se publican por separado, las adapta a ti y te avisa cuando cambian. Proyecto sin fines
          comerciales que reutiliza los datos abiertos publicados en www.ine.es.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/inflacion" className="btn-primary no-underline">Calcular mi inflación</Link>
          <Link href="/alertas" className="btn-ghost no-underline">Crear una alerta</Link>
        </div>
      </section>

      <section aria-labelledby="que-hay">
        <h2 id="que-hay" className="text-2xl font-bold">Qué puedes hacer</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <li key={f.href}>
              <Link href={f.href} className="card block h-full p-5 no-underline transition hover:border-accent">
                <h3 className="text-lg font-semibold text-text">{f.title}</h3>
                <p className="mt-2 text-muted">{f.text}</p>
                <span className="mt-3 inline-block font-semibold text-accent">Abrir →</span>
              </Link>
            </li>
          ))}
        </ul>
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
