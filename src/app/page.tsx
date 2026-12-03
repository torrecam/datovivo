import Link from "next/link";
import { getRadar } from "@/lib/cruces/data";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { MyPlaceLink } from "@/components/cruces/MyPlaceLink";
import { StoryPreview } from "@/components/landing/StoryPreview";
import { VizHoy, VizCarrera, VizMig, VizTurismo, VizReloj } from "@/components/landing/FeatVisuals";

export const revalidate = 86400;
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });

/** Portada tipo lanzamiento: «Tu historia» es la opción protagonista y hay exactamente 6 features más. */
export default function Home() {
  const total = Object.keys(getRadar().munis).length;
  return (
    <div className="dv-land">
      <section className="dv-land-hero dv-glow" aria-labelledby="hero-t">
        <div className="dv-land-copy dv-hero">
          <p className="dv-eyebrow">{n0.format(total)} municipios · datos oficiales</p>
          <h1 id="hero-t" className="dv-display">Tu vida, <span className="dv-grad dv-grad-anim">en datos</span>.</h1>
          <p className="lead">Cinco preguntas y una historia en tarjetas: cómo era tu municipio cuando naciste y cómo es hoy.</p>
          <div className="mt-8"><Link href="/tu-historia" className="dv-cta">Empieza tu historia <span aria-hidden="true">→</span></Link></div>
          <p className="note">Unos 2 minutos · tus respuestas no salen de tu navegador</p>
        </div>
        <Link href="/tu-historia" className="dv-land-preview" tabIndex={-1} aria-hidden="true">
          <StoryPreview />
        </Link>
      </section>

      <section className="dv-land-more" aria-labelledby="mas-t">
        <p className="dv-eyebrow">El producto</p>
        <h2 id="mas-t" className="dv-display">Seis formas más de mirar España.</h2>
        <p className="lead">La misma base oficial, otras entradas. El resto está en Explorar.</p>
        <ul className="dv-land-feats">
          <li>
            <Link href="/hoy" className="dv-land-feat" style={{ "--c": "#0d9488" } as React.CSSProperties}>
              <VizHoy />
              <h3>Hoy en los datos</h3>
              <p>Lo último publicado por el INE, los ministerios y el SEPE, en una sola pantalla.</p>
            </Link>
          </li>
          <li>
            <article className="dv-land-feat" style={{ "--c": "#14b8a6" } as React.CSSProperties}>
              <div className="dv-lv dv-lv-muni">
                <MuniSearch current="" path="/municipio" label="Busca tu municipio" compact />
                <p className="mt-3"><MyPlaceLink className="text-[13px] font-semibold text-muted underline-offset-4 hover:text-text hover:underline" /></p>
              </div>
              <h3><Link href="/municipio" className="text-inherit no-underline">Tu municipio</Link></h3>
              <p>Una búsqueda, una ficha: vivienda, precios, trabajo, población y clima.</p>
            </article>
          </li>
          <li>
            <Link href="/explorar/carrera" className="dv-land-feat" style={{ "--c": "#818cf8" } as React.CSSProperties}>
              <VizCarrera />
              <h3>La carrera</h3>
              <p>Provincias y municipios, de 1996 a hoy, adelantándose en pantalla.</p>
            </Link>
          </li>
          <li>
            <Link href="/explorar/migraciones" className="dv-land-feat" style={{ "--c": "#22d3ee" } as React.CSSProperties}>
              <VizMig />
              <h3>De dónde viene la gente</h3>
              <p>Quién llega y quién se va, provincia a provincia, año a año.</p>
            </Link>
          </li>
          <li>
            <Link href="/explorar/turismo" className="dv-land-feat" style={{ "--c": "#ec4899" } as React.CSSProperties}>
              <VizTurismo />
              <h3>Huella del turismo</h3>
              <p>Pisos turísticos y alquiler, municipio a municipio.</p>
            </Link>
          </li>
          <li>
            <Link href="/explorar/reloj" className="dv-land-feat" style={{ "--c": "#fb7185" } as React.CSSProperties}>
              <VizReloj />
              <h3>El reloj de la población</h3>
              <p>Cada cuánto nace un bebé y muere una persona, en vivo.</p>
            </Link>
          </li>
        </ul>
      </section>

      <p className="dv-land-ine">
        Elaboración propia con datos extraídos del sitio web del{" "}
        <a href="https://www.ine.es" rel="noopener noreferrer">INE</a>
        {" "}y de los organismos citados en cada vista. Ninguno participa, patrocina ni avala esta web.
      </p>
    </div>
  );
}
