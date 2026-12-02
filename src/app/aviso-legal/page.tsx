import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { TABLES } from "@/lib/catalog";

export const metadata: Metadata = { title: "Aviso legal y fuentes" };

export default function AvisoLegal() {
  const owner = process.env.NEXT_PUBLIC_OWNER_NAME || "la persona responsable de DatoVivo";
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const tables = Object.values(TABLES);
  return (
    <Prose>
      <h1>Aviso legal y fuentes</h1>
      <h2>Titular</h2>
      <p>
        Este sitio web lo mantiene {owner}{contact ? <> (<a href={`mailto:${contact}`}>{contact}</a>)</> : null} como proyecto personal,
        divulgativo y <strong>sin fines comerciales</strong>: no vende productos ni servicios, no muestra publicidad y no cobra por las alertas.
      </p>
      <h2>Origen de los datos</h2>
      <p>
        <strong>Elaboración propia con datos extraídos del sitio web del INE: <a href="https://www.ine.es" rel="noopener noreferrer">www.ine.es</a>.</strong>{" "}
        Los datos se obtienen de la API JSON pública del Instituto Nacional de Estadística y se reutilizan conforme a sus condiciones de
        uso y a la licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" rel="noopener noreferrer">Creative Commons Reconocimiento 4.0 (CC BY 4.0)</a>.
        Cada vista indica la tabla de origen, su fecha de última actualización y el enlace a la tabla oficial.
      </p>
      <p>Tablas utilizadas: {tables.map((t, i) => <span key={t}>{i ? ", " : ""}<a href={`https://www.ine.es/jaxiT3/Tabla.htm?t=${t}`} rel="noopener noreferrer">{t}</a></span>)} y las tablas provinciales del Atlas de Distribución de Renta de los Hogares.</p>
      <h2>Otras fuentes</h2>
      <ul>
        <li>Ministerio de Vivienda y Agenda Urbana: SERPAVI y valor tasado (<a href="https://www.mivau.gob.es/ministerio/aviso-legal" rel="noopener noreferrer">aviso legal</a>).</li>
        <li>Banco de España: Euríbor a un año (<a href="https://www.bde.es/wbe/es/pie/aviso-legal/" rel="noopener noreferrer">aviso legal</a>).</li>
        <li>SEPE: paro registrado por municipios (<a href="https://creativecommons.org/licenses/by/4.0/deed.es" rel="noopener noreferrer">CC BY 4.0</a>).</li>
        <li>Eurostat: indicadores regionales (<a href="https://ec.europa.eu/eurostat/help/copyright-notice" rel="noopener noreferrer">aviso de copyright</a>).</li>
        <li>Ministerio para la Transición Ecológica y el Reto Demográfico: precios de carburantes (<a href="https://www.datosabiertos.miteco.gob.es/es/aviso-legal.html" rel="noopener noreferrer">aviso legal</a>).</li>
        <li>Open-Meteo.com, con datos ERA5 del Copernicus Climate Change Service: temperaturas diarias (<a href="https://open-meteo.com/en/licence" rel="noopener noreferrer">CC BY 4.0</a>; API gratuita solo para uso no comercial, <a href="https://open-meteo.com/en/terms" rel="noopener noreferrer">condiciones</a>). Contiene información modificada del Copernicus Climate Change Service.</li>
        <li>Instituto Geográfico Nacional: contornos provinciales (CC BY 4.0).</li>
      </ul>
      <h2>Sin relación con el INE ni con los demás organismos</h2>
      <p>
        El Instituto Nacional de Estadística <strong>no participa, no patrocina ni respalda</strong> DatoVivo, ni los cálculos, cruces e
        indicadores que aquí se publican (por ejemplo, la inflación personal o el indicador de tensión del alquiler), que son
        responsabilidad exclusiva de DatoVivo. Tampoco participan ni patrocinan esta web los demás organismos citados. Este sitio no usa logotipos ni signos distintivos del INE.
      </p>
      <h2>Exactitud</h2>
      <p>
        Mostramos los datos tal y como los publica el INE, sin alterarlos. Los indicadores derivados son aproximaciones explicadas en la
        página de <a href="/metodologia">metodología</a>. Los datos pueden ser provisionales y el INE puede revisarlos; ante cualquier
        duda, prevalece siempre la tabla oficial.
      </p>
    </Prose>
  );
}
