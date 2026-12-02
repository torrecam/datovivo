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
      <h2>Sin relación con el INE</h2>
      <p>
        El Instituto Nacional de Estadística <strong>no participa, no patrocina ni respalda</strong> DatoVivo, ni los cálculos, cruces e
        indicadores que aquí se publican (por ejemplo, la inflación personal o el indicador de tensión del alquiler), que son
        responsabilidad exclusiva de DatoVivo. Este sitio no usa logotipos ni signos distintivos del INE.
      </p>
      <h2>Exactitud</h2>
      <p>
        Mostramos los datos tal y como los publica el INE, sin alterarlos. Los indicadores derivados son aproximaciones explicadas en la
        página de <a href="/metodologia">metodología</a>. Los datos pueden ser provisionales y el INE puede revisarlos; ante cualquier
        duda, prevalece siempre la tabla oficial.
      </p>
      <h2>Código</h2>
      <p>El código fuente está publicado en <a href="https://github.com/torrecam/datovivo" rel="noopener noreferrer">github.com/torrecam/datovivo</a>.</p>
    </Prose>
  );
}
