import type { Metadata } from "next";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "Metodología" };

export default function Metodologia() {
  return (
    <Prose>
      <h1>Metodología</h1>
      <h2>Mi inflación personal</h2>
      <p>
        Tomamos la tasa de variación anual de cada uno de los 13 grupos de la clasificación ECOICOP v2 en la provincia elegida
        (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=76141">tabla 76141</a>) y la ponderamos con tus pesos. Por defecto usamos las
        ponderaciones oficiales del año en curso para esa provincia (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=76166">tabla 76166</a>).
        Usamos el último mes en el que todos los grupos tienen dato (el avance del IPC solo publica el índice general nacional).
      </p>
      <p>
        Inflación personal = Σ (peso del grupo × variación anual del grupo) / Σ pesos. Es una aproximación: el IPC oficial agrega
        índices encadenados y las ponderaciones cambian cada enero, por lo que con los pesos oficiales el resultado puede diferir en
        alguna décima del dato publicado. Ejemplo: La Rioja, octubre de 2026, pesos oficiales → 4,64 % frente al 4,6 % publicado.
      </p>
      <h2>Termómetro del alquiler</h2>
      <ul>
        <li>Alquiler: Índice de Precios de Vivienda en Alquiler, municipios de más de 10.000 habitantes (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=59060">tabla 59060</a>, estadística experimental).</li>
        <li>Renta: renta neta media por persona del Atlas de Distribución de Renta de los Hogares (una tabla por provincia; p. ej. <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=31169">31169</a> para La Rioja).</li>
        <li>Vivienda turística: porcentaje de viviendas turísticas sobre el total de viviendas (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=39366">tabla 39366</a>, estadística experimental).</li>
      </ul>
      <p>
        La gráfica pone renta y alquiler en base 100 en el primer año en que hay ambos datos. El indicador de tensión (0–100) suma
        dos componentes: la brecha entre el crecimiento del alquiler y el de la renta en los dos últimos años comunes
        (35 + 3,5 × brecha en puntos, acotado entre 0 y 70) y el porcentaje de viviendas turísticas (6 × %, acotado a 30). Niveles:
        &lt;30 baja, 30–49 moderada, 50–69 alta, ≥70 muy alta. Es un indicador orientativo de elaboración propia.
      </p>
      <h2>Panel por comunidad</h2>
      <p>
        Tasa de paro de la EPA (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=14506">14506</a>), variación anual del IPC por comunidades
        (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=76140">76140</a>) y población residente de la Estadística Continua de Población
        (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=56940">56940</a>). La población se muestra en índice base 100 para comparar con España.
      </p>
      <h2>La pirámide del tiempo</h2>
      <p>
        Población residente por edad simple y sexo a 1 de enero de la Estadística Continua de Población (tabla <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=56934">56934</a>) hasta el último año
        observado, y Proyecciones de Población del INE (tabla <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=36643">36643</a>) desde el año siguiente. Entre 1971 y 1980 el INE solo publica el grupo
        «85 y más»; para dibujar esas barras lo repartimos por edad con la forma de 1990 (el total no cambia). Las dos fuentes parten de bases
        distintas, por lo que puede verse un pequeño salto en el primer año proyectado. Las generaciones se asignan por año de nacimiento aproximado.
      </p>
      <h2>España se mueve y Cara a cara</h2>
      <p>
        Población provincial desde 1971 (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=56945">56945</a>), edad media (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=3199">3199</a>), índice de envejecimiento (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=1489">1489</a>), esperanza de vida al nacer
        (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=1485">1485</a>) y tasa de paro trimestral de la EPA (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=65349">65349</a>). En «Cara a cara», el marcador cuenta en cuántos de cinco indicadores una provincia
        está mejor que la otra; es un recurso divulgativo, no una estadística oficial. Contornos provinciales del Instituto Geográfico Nacional
        («Unidades administrativas», WFS INSPIRE, CC BY 4.0), simplificados con mapshaper; Canarias se desplaza a un recuadro.
      </p>
      <h2>Tu vida en datos</h2>
      <p>
        Personas por edad y provincia (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=56945">56945</a>, último 1 de enero), tablas de mortalidad de España por sexo (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=27153">27153</a>: esperanza de vida y
        supervivientes a cada edad), percentiles de la ganancia anual por comunidad autónoma de la Encuesta Anual de Estructura Salarial (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=28191">28191</a>)
        e IPC general y de vivienda en alquiler (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=24077">24077</a> y <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=24079">24079</a>, desde enero de 2002). El percentil de tu sueldo se aproxima interpolando
        linealmente entre los percentiles publicados (10, 25, 50, 75 y 90). Todo se calcula en tu navegador: no se envía ni se guarda nada.
      </p>
      <h2>¿Cuánto cuesta vivir aquí?</h2>
      <p>
        Cruza, por código de municipio del INE, el alquiler mediano de vivienda colectiva del Sistema Estatal de Referencia del Precio del Alquiler de Vivienda
        (SERPAVI, Ministerio de Vivienda y Agenda Urbana, fichero VDP001, último año publicado) con la renta neta media por hogar del Atlas de Distribución de Renta de los Hogares del INE.
        El esfuerzo es el alquiler dividido entre la renta mensual del hogar medio; el umbral de referencia es el 30 %. Para la compra, el precio se estima
        multiplicando el valor tasado medio de vivienda libre de la provincia (MIVAU, VDP006, último trimestre) por la superficie mediana alquilada del municipio, y la cuota
        con un préstamo francés al Euríbor a un año del Banco de España más un diferencial. Entrada, plazo, diferencial, Euríbor y gastos son editables. Solo aparecen los
        municipios con al menos 10 viviendas alquiladas en SERPAVI y renta publicada.
      </p>
      <h2>Hipoteca contra alquiler</h2>
      <p>
        Para cada provincia y año desde 2011, compara la cuota inicial de una hipoteca nueva (valor tasado medio del año × superficie, menos la entrada, al Euríbor medio del año
        más el diferencial) con el alquiler de una vivienda de la misma superficie (mediana provincial de SERPAVI por m², ponderando los municipios por número de viviendas).
        Después del último año de SERPAVI, el alquiler se actualiza con el IPC de «alquiler de vivienda» del INE; el IPC general sirve para comparar con la subida de los precios.
        No incluye impuestos, gastos, seguros ni el coste de oportunidad de la entrada, que se muestran aparte.
      </p>
      <h2>Ficha de tu municipio y municipio gemelo</h2>
      <p>
        Una página por municipio (<code>/municipio/código-nombre</code>) reúne los cruces de DatoVivo. Paro registrado por municipio del SEPE (CC BY 4.0) de los últimos 24 meses, con su desglose por sexo, edad y sector;
        población del Padrón continuo del INE (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=29005">29005</a>); alquiler de SERPAVI y renta del ADRH; precios de carburantes del MITECO; y, como contexto, la edad y el clima de la provincia y los indicadores de Eurostat de la comunidad.
        Los «parados por cada 100 habitantes» usan toda la población empadronada y no equivalen a la tasa de paro de la EPA. El SEPE oculta los valores inferiores a 5.
        El <strong>municipio gemelo</strong> es el de otra provincia más cercano en distancia euclídea sobre cinco rasgos estandarizados (población en escala logarítmica, renta neta por hogar, alquiler mediano, parados por 100 habitantes y esfuerzo del alquiler), entre los municipios de 1.000 habitantes o más con todos los datos.
        El municipio elegido se recuerda solo en el navegador (localStorage); el servidor no guarda ningún dato personal.
      </p>
      <h2>¿Cuánto te cuesta llenar el depósito?</h2>
      <p>
        Precios de venta al público de gasóleo A y gasolina 95 E5 que las estaciones de servicio comunican al Ministerio para la Transición Ecológica y el Reto Demográfico, consultados desde el servidor
        en su <a href="https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/help">servicio REST</a> cada 30 minutos (con copia de respaldo), reutilizados según su{" "}
        <a href="https://www.datosabiertos.miteco.gob.es/es/aviso-legal.html">aviso legal</a>. Mapa: mediana provincial. Las gasolineras se asignan al municipio por su nombre oficial.
        Los «días de renta» dividen el coste del depósito entre la renta neta media diaria por persona de la provincia (ADRH, ponderada por población).
      </p>
      <h2>Más calor, más mayores</h2>
      <p>
        Temperaturas máximas y mínimas diarias de 1961 a 2025 del reanálisis ERA5 del Copernicus Climate Change Service, servidas por la{" "}
        <a href="https://open-meteo.com/en/docs/historical-weather-api">Historical Weather API de Open-Meteo</a> (<a href="https://open-meteo.com/en/licence">CC BY 4.0</a>; su API gratuita solo se permite para uso no comercial),
        en la celda de cada capital de provincia. Se cuentan los días con máxima ≥ 35 °C y ≥ 40 °C y las noches con mínima ≥ 20 °C, y se comparan las medias de 1961-1990 y 1996-2025.
        La población por edad es la de la Estadística Continua de Población del INE a 1 de enero. «Doble riesgo» = provincia por encima de la mediana en porcentaje de 65 años o más y en días ganados.
        Es una instantánea anual que se regenera con <code>npm run calor:data</code>. Contiene información modificada del Copernicus Climate Change Service; ni la Comisión Europea ni el ECMWF responden de su uso.
      </p>
      <h2>Tu región en Europa</h2>
      <p>
        Cinco indicadores regionales NUTS 2 de Eurostat (nama_10r_2gdp, lfst_r_lfu3rt, demo_r_pjanind2, demo_r_mlifexp y edat_lfse_04), último año disponible de cada uno,
        para las regiones de la UE-27 con los cinco datos. Las «regiones gemelas» son las tres de otros países más cercanas en distancia euclídea sobre los indicadores estandarizados.
      </p>
      <h2>Alertas</h2>
      <p>
        Cada día, a las 9:20 (hora peninsular de invierno; 10:20 en verano), consultamos el calendario oficial de publicaciones del INE.
        Solo revisamos las series cuya publicación es ese día. Si el último periodo con valor es nuevo (o el INE lo ha revisado) avisamos
        a quien tenga una alerta de «nuevo dato», y a quien tenga un umbral si el dato lo cumple. Nunca enviamos dos avisos del mismo periodo.
      </p>
      <h2>Caché y actualización</h2>
      <p>Los datos se piden a la API del INE en tiempo real y se guardan en caché un máximo de 6 horas. Las visualizaciones (pirámide, mapa, cara a cara y tu vida) se regeneran como mucho cada 24 horas; si el INE no responde se usa una copia de los datos incluida en el código, y las edades por provincia, por su tamaño, se actualizan una vez al año desde esa copia.</p>
      <p>Los precios de carburantes (MITECO) se consultan desde el servidor cada 30 minutos. El Euríbor (Banco de España), el valor tasado (MIVAU) y los indicadores de Eurostat se consultan desde el servidor y se renuevan cada 24 horas, con copia de respaldo en el código. SERPAVI, la renta del ADRH, el padrón y el paro registrado del SEPE, por su tamaño (decenas de megas), se sirven desde una copia que se regenera cada mes con <code>npm run cruces:data</code>. El navegador nunca contacta con servidores de terceros.</p>
    </Prose>
  );
}
