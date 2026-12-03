import Link from "next/link";
import { getRadar } from "@/lib/cruces/data";
import { MyPlaceLink } from "@/components/cruces/MyPlaceLink";

export const revalidate = 86400;
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });

/** Portada mínima: una sola acción. El contenido anterior vive en /hoy (modo explorador). */
export default function Home() {
  const total = Object.keys(getRadar().munis).length;
  return (
    <section className="dv-home dv-glow dv-pagehead" aria-labelledby="hero-t">
      <div className="dv-hero max-w-4xl px-2">
        <p className="dv-eyebrow">{n0.format(total)} municipios · datos oficiales</p>
        <h1 id="hero-t" className="dv-display mt-4 text-[3.2rem] leading-[.92] sm:text-8xl">Tu vida, <span className="dv-grad dv-grad-anim">en datos</span>.</h1>
        <p className="dv-one mx-auto mt-5 text-[1.15rem]">Cinco preguntas y una historia en tarjetas: de cómo era tu municipio cuando naciste a cómo es hoy.</p>
        <div className="mt-9"><Link href="/tu-historia" className="dv-cta">Descubre tu municipio en datos <span aria-hidden="true">→</span></Link></div>
        <p className="mt-3 text-[13px] text-muted">Unos 2 minutos · tus respuestas no salen de tu navegador</p>
        <p className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[14.5px]">
          <Link href="/hoy" className="font-semibold text-muted underline-offset-4 hover:text-text hover:underline">Explorar todo</Link>
          <MyPlaceLink className="font-semibold text-muted underline-offset-4 hover:text-text hover:underline" />
        </p>
      </div>
    </section>
  );
}
