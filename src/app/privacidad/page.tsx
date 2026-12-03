import type { Metadata } from "next";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "Política de privacidad" };

export default function Privacidad() {
  const owner = process.env.NEXT_PUBLIC_OWNER_NAME || "la persona responsable de Powstats";
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <Prose>
      <h1>Política de privacidad</h1>
      <p>Última actualización: 2 de diciembre de 2026.</p>
      <h2>Quién trata tus datos</h2>
      <p>
        Responsable: {owner}{contact ? <> · contacto: <a href={`mailto:${contact}`}>{contact}</a></> : null}. Powstats es un proyecto
        personal sin fines comerciales.
      </p>
      <h2>Qué datos tratamos y para qué</h2>
      <ul>
        <li><strong>Consultar la web:</strong> no pedimos registro, no usamos cookies de seguimiento ni analítica de terceros. Solo guardamos en tu navegador (localStorage) si prefieres el modo claro u oscuro.</li>
        <li><strong>Tu historia en datos:</strong> las respuestas del recorrido (municipio, año de nacimiento o edad, si vives de alquiler o en propiedad y cuánto pagas, a qué te dedicas y si tienes hijos) se procesan solo en tu navegador. Al servidor únicamente se le pide el municipio elegido, para descargar sus datos públicos; el resto nunca sale de tu dispositivo. Solo si marcas «Recordar mis respuestas», se guardan en el almacenamiento local de tu navegador (localStorage, clave <code>pw-perfil</code>), y puedes borrarlas desde el último paso del recorrido o limpiando los datos del sitio. La imagen para compartir también se genera en tu navegador. El enlace que compartes solo incluye el código del municipio, nunca tus respuestas.</li>
        <li><strong>Municipio guardado:</strong> si eliges un municipio en el buscador de la ficha, se recuerda en tu navegador (localStorage) para ofrecerte volver a él; puedes olvidarlo con el botón «Olvidar».</li>
        <li><strong>Alertas por email:</strong> tu dirección de email, la serie y la condición de la alerta, la fecha y versión del consentimiento, y la fecha del último aviso. Sirven únicamente para enviarte los avisos que pides.</li>
      </ul>
      <h2>Base jurídica</h2>
      <p>Tu consentimiento (art. 6.1.a RGPD), que das al marcar la casilla y confirmas desde el email (doble confirmación). Puedes retirarlo en cualquier momento.</p>
      <h2>Cuánto tiempo</h2>
      <ul>
        <li>Alertas sin confirmar: se borran automáticamente a los 7 días.</li>
        <li>Alertas confirmadas: hasta que te des de baja. La baja borra la alerta de forma definitiva.</li>
      </ul>
      <h2>Encargados del tratamiento</h2>
      <p>
        Alojamiento web: Vercel Inc. Base de datos: Supabase (región de la UE recomendada). Envío de emails: Resend. Pueden implicar
        transferencias internacionales amparadas en cláusulas contractuales tipo o en el Marco de Privacidad de Datos UE-EE. UU.
        No cedemos ni vendemos tus datos a nadie.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo al contacto
        indicado. Para darte de baja basta con el enlace de cualquier aviso. También puedes reclamar ante la Agencia Española de
        Protección de Datos (<a href="https://www.aepd.es" rel="noopener noreferrer">www.aepd.es</a>).
      </p>
    </Prose>
  );
}
