import type { Metadata } from "next";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "Metodología", description: "Cómo calcula DatoVivo cada cifra: fuentes, tablas del INE, cruces con otros organismos y limitaciones.", alternates: { canonical: "/metodologia" } };

export default function Metodologia() {
  return (
    <Prose>
      <h1>Metodología</h1>
      <h2>Cómo está organizada la web</h2>
      <p>
        Todo parte de la <strong>ficha de tu municipio</strong> (<code>/municipio/código-nombre</code>), con siete pestañas, cada una en su propia pantalla:
        Resumen (la de entrada), Vivienda (Alquilar · Comprar · Evolución · Tensión · Turismo), Precios (Depósito · Mi inflación · Calendario), Trabajo, Población (Pirámide · Tu quinta · Vaciado · Migraciones), Clima y Comparar (Huella). Cada bloque abre con una gráfica animada: la línea de vida del municipio (Resumen), alquiler en movimiento de su provincia (Vivienda), la espiral del IPC (Precios), el río del empleo de su provincia (Trabajo), el reloj de la población (Población), el calor que sube (Clima) y su huella (Comparar).
        Cada pestaña y subpestaña tiene su dirección (<code>/municipio/código-nombre/vivienda/comprar</code>…) y solo carga lo que necesita.
        Las direcciones de la versión anterior (<code>/municipio/código-nombre/comprar</code>…) redirigen (301) a la nueva. Lo que no depende de un municipio está en <strong>Explorar España</strong>
        (arriba, «En movimiento» con las gráficas animadas; debajo, todo por temas: Población, Vivienda, Precios, Trabajo y Clima, con el distintivo ▶ en las animadas) y en <strong>Comparar</strong> (cara a cara entre provincias, municipio gemelo y tu región en Europa).
        Las direcciones antiguas (<code>/cuanto-cuesta</code>, <code>/hipoteca</code>, <code>/alquiler</code>, <code>/deposito</code>, <code>/inflacion</code>, <code>/tu-vida</code>,
        <code>/panel</code>, <code>/piramide</code>, <code>/calor</code>, <code>/mapa</code>, <code>/cara-a-cara</code>, <code>/europa</code>, <code>/duelo</code> y <code>/radar</code>)
        redirigen de forma permanente (301) a su nuevo sitio conservando los parámetros.
      </p>
      <h2>Hoy en los datos (portada)</h2>
      <p>
        Las tarjetas de la portada se calculan en el servidor con el último dato disponible y se renuevan cada 30 minutos: mediana nacional del gasóleo A (MITECO) multiplicada por 50 litros y las provincias con la mediana más baja y más alta;
        tasa de paro de la EPA y su cambio frente al mismo trimestre del año anterior; IPC general y su cambio frente al mes anterior; capital con más días de 35 °C (ERA5) y la media de las 52 capitales;
        mediana del esfuerzo del alquiler (alquiler mediano de SERPAVI ÷ renta neta media por hogar del ADRH / 12) entre los municipios con ambos datos y el máximo entre los de 50.000 habitantes o más;
        el día del último año completo con más ventas del comercio minorista de grandes empresas (CDMGE, ver «Calendario del gasto»);
        y población residente de España (Estadística Continua de Población).
      </p>
      <h2>Mi inflación personal <small>(ficha · Precios)</small></h2>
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
      <h2>Evolución y tensión del alquiler <small>(ficha · Vivienda)</small></h2>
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
      <h2>Tu comunidad <small>(Explorar España)</small></h2>
      <p>
        Tasa de paro de la EPA (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=14506">14506</a>), variación anual del IPC por comunidades
        (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=76140">76140</a>) y población residente de la Estadística Continua de Población
        (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=56940">56940</a>). La población se muestra en índice base 100 para comparar con España.
      </p>
      <h2>La pirámide del tiempo <small>(Explorar España y ficha · Población)</small></h2>
      <p>
        Población residente por edad simple y sexo a 1 de enero de la Estadística Continua de Población (tabla <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=56934">56934</a>) hasta el último año
        observado, y Proyecciones de Población del INE (tabla <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=36643">36643</a>) desde el año siguiente. Entre 1971 y 1980 el INE solo publica el grupo
        «85 y más»; para dibujar esas barras lo repartimos por edad con la forma de 1990 (el total no cambia). Las dos fuentes parten de bases
        distintas, por lo que puede verse un pequeño salto en el primer año proyectado. Las generaciones se asignan por año de nacimiento aproximado.
      </p>
      <h2>España se mueve y Cara a cara <small>(Explorar España y Comparar)</small></h2>
      <p>
        Población provincial desde 1971 (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=56945">56945</a>), edad media (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=3199">3199</a>), índice de envejecimiento (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=1489">1489</a>), esperanza de vida al nacer
        (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=1485">1485</a>) y tasa de paro trimestral de la EPA (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=65349">65349</a>). En «Cara a cara», el marcador cuenta en cuántos de cinco indicadores una provincia
        está mejor que la otra; es un recurso divulgativo, no una estadística oficial. Contornos provinciales del Instituto Geográfico Nacional
        («Unidades administrativas», WFS INSPIRE, CC BY 4.0), simplificados con mapshaper; Canarias se desplaza a un recuadro.
      </p>
      <h2>Tu quinta <small>(ficha · Población)</small></h2>
      <p>
        Personas por edad y provincia (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=56945">56945</a>, último 1 de enero), tablas de mortalidad de España por sexo (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=27153">27153</a>: esperanza de vida y
        supervivientes a cada edad), percentiles de la ganancia anual por comunidad autónoma de la Encuesta Anual de Estructura Salarial (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=28191">28191</a>)
        e IPC general y de vivienda en alquiler (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=24077">24077</a> y <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=24079">24079</a>, desde enero de 2002). El percentil de tu sueldo se aproxima interpolando
        linealmente entre los percentiles publicados (10, 25, 50, 75 y 90). Todo se calcula en tu navegador: no se envía ni se guarda nada.
      </p>
      <h2>Alquilar: ¿cuánto cuesta vivir aquí? <small>(ficha · Vivienda)</small></h2>
      <p>
        Cruza, por código de municipio del INE, el alquiler mediano de vivienda colectiva del Sistema Estatal de Referencia del Precio del Alquiler de Vivienda
        (SERPAVI, Ministerio de Vivienda y Agenda Urbana, fichero VDP001, último año publicado) con la renta neta media por hogar del Atlas de Distribución de Renta de los Hogares del INE.
        El esfuerzo es el alquiler dividido entre la renta mensual del hogar medio; el umbral de referencia es el 30 %. Para la compra, el precio se estima
        multiplicando el valor tasado medio de vivienda libre de la provincia (MIVAU, VDP006, último trimestre) por la superficie mediana alquilada del municipio, y la cuota
        con un préstamo francés al Euríbor a un año del Banco de España más un diferencial. Entrada, plazo, diferencial, Euríbor y gastos son editables. Solo aparecen los
        municipios con al menos 10 viviendas alquiladas en SERPAVI y renta publicada.
      </p>
      <h2>Comprar: hipoteca contra alquiler <small>(ficha · Vivienda)</small></h2>
      <p>
        Para cada provincia y año desde 2011, compara la cuota inicial de una hipoteca nueva (valor tasado medio del año × superficie, menos la entrada, al Euríbor medio del año
        más el diferencial) con el alquiler de una vivienda de la misma superficie (mediana provincial de SERPAVI por m², ponderando los municipios por número de viviendas).
        Después del último año de SERPAVI, el alquiler se actualiza con el IPC de «alquiler de vivienda» del INE; el IPC general sirve para comparar con la subida de los precios.
        No incluye impuestos, gastos, seguros ni el coste de oportunidad de la entrada, que se muestran aparte.
      </p>
      <h2>Ficha de tu municipio y municipio gemelo <small>(ficha · Comparar)</small></h2>
      <p>
        Una página por municipio (<code>/municipio/código-nombre</code>) reúne los cruces de DatoVivo. Paro registrado por municipio del SEPE (CC BY 4.0) de los últimos 24 meses, con su desglose por sexo, edad y sector;
        población del Padrón continuo del INE (<a href="https://www.ine.es/jaxiT3/Tabla.htm?t=29005">29005</a>); alquiler de SERPAVI y renta del ADRH; precios de carburantes del MITECO; y, como contexto, la edad y el clima de la provincia y los indicadores de Eurostat de la comunidad.
        Los «parados por cada 100 habitantes» usan toda la población empadronada y no equivalen a la tasa de paro de la EPA. El SEPE oculta los valores inferiores a 5.
        El <strong>municipio gemelo</strong> es el de otra provincia más cercano en distancia euclídea sobre cinco rasgos estandarizados (población en escala logarítmica, renta neta por hogar, alquiler mediano, parados por 100 habitantes y esfuerzo del alquiler), entre los municipios de 1.000 habitantes o más con todos los datos.
        El municipio elegido se recuerda solo en el navegador (localStorage); el servidor no guarda ningún dato personal.
      </p>
      <h2>Depósito: ¿cuánto te cuesta llenarlo? <small>(ficha · Precios)</small></h2>
      <p>
        Precios de venta al público de gasóleo A y gasolina 95 E5 que las estaciones de servicio comunican al Ministerio para la Transición Ecológica y el Reto Demográfico, consultados desde el servidor
        en su <a href="https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/help">servicio REST</a> cada 30 minutos (con copia de respaldo), reutilizados según su{" "}
        <a href="https://www.datosabiertos.miteco.gob.es/es/aviso-legal.html">aviso legal</a>. Mapa: mediana provincial. Las gasolineras se asignan al municipio por su nombre oficial.
        Los «días de renta» dividen el coste del depósito entre la renta neta media diaria por persona de la provincia (ADRH, ponderada por población).
      </p>
      <h2>Más calor, más mayores <small>(Explorar España y ficha · Clima)</small></h2>
      <p>
        Temperaturas máximas y mínimas diarias de 1961 a 2025 del reanálisis ERA5 del Copernicus Climate Change Service, servidas por la{" "}
        <a href="https://open-meteo.com/en/docs/historical-weather-api">Historical Weather API de Open-Meteo</a> (<a href="https://open-meteo.com/en/licence">CC BY 4.0</a>; su API gratuita solo se permite para uso no comercial),
        en la celda de cada capital de provincia. Se cuentan los días con máxima ≥ 35 °C y ≥ 40 °C y las noches con mínima ≥ 20 °C, y se comparan las medias de 1961-1990 y 1996-2025.
        La población por edad es la de la Estadística Continua de Población del INE a 1 de enero. «Doble riesgo» = provincia por encima de la mediana en porcentaje de 65 años o más y en días ganados.
        Es una instantánea anual que se regenera con <code>npm run calor:data</code>. Contiene información modificada del Copernicus Climate Change Service; ni la Comisión Europea ni el ECMWF responden de su uso.
      </p>
      <h2>Calendario del gasto <small>(ficha · Precios · Calendario)</small></h2>
      <p>
        <strong>Sustitución declarada.</strong> El INE no publica el gasto con tarjeta por provincia ni por semana o día: su estadística experimental de pagos con tarjeta solo cubre a visitantes extranjeros, por comunidad y trimestre.
        La serie provincial mensual de pagos con tarjeta que difunde Dataestur (SEGITTUR) procede de un proveedor privado y su{" "}
        <a href="https://www.dataestur.es/aviso-legal/">aviso legal</a> prohíbe la reproducción sin autorización expresa, así que no se usa.
        En su lugar: (1) la estadística experimental del INE <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=37808">Comercio diario al por menor de grandes empresas</a> (tabla 37808, nacional y diaria desde 2019),
        que da el porcentaje acumulado de las ventas del mes a cada día; la diferencia entre días consecutivos es la cuota de cada día, que se multiplica por el nivel del mes
        (Índice de Comercio al por Menor nacional, cifra de negocio a precios corrientes sin estaciones de servicio, serie original) y se expresa frente al día medio de su año (=100).
        El último día de cada mes cierra el acumulado al 100 % e incluye ajustes del mes (un salto de unas tres veces un día normal): se sustituye por la media de ese mismo día de la semana en el mes y no entra en el podio.
        (2) El <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=74015">ICM por comunidades autónomas</a> (tabla 74015), mes a mes frente a la media de su año, para la comunidad del municipio.
        Ninguna de las dos es un dato municipal ni provincial (salvo en las comunidades uniprovinciales, como La Rioja, donde comunidad y provincia coinciden).
      </p>
      <h2>Huella del turismo <small>(ficha · Vivienda · Turismo y Explorar España)</small></h2>
      <p>
        Viviendas turísticas por municipio y su porcentaje sobre el total de viviendas: estadística experimental del INE <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=39363">Medición del número de viviendas turísticas en España</a>
        (tablas 39363 y 39366, semestral desde agosto de 2020), elaborada con los anuncios de grandes plataformas. Alquiler: mediana de vivienda colectiva de SERPAVI (MIVAU, 2011–último año).
        La nube compara la variación de viviendas turísticas de agosto de 2020 a agosto de 2024 con la del alquiler de 2020 a 2024 en los municipios con al menos 10 viviendas turísticas en ambas fechas;
        «¿Suben juntos?» es la correlación de rangos de Spearman en los que tienen 50 o más. El INE publica también el dato por distritos, pero solo como fichero descargable: aquí se usa el municipio.
      </p>
      <h2>Termómetro del vaciado <small>(ficha · Población · Vaciado)</small></h2>
      <p>
        Población de cada municipio año a año desde 1996 según las <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=29005">cifras oficiales de la revisión del padrón</a> (tabla 29005; 1997 no existe porque no hubo revisión).
        Los 100 puntos representan la población máxima de la serie; cada punto apagado es un 1 % de ese máximo que ya no está.
        <strong> Sustitución declarada:</strong> no existe un histórico abierto, municipio a municipio y con licencia de reutilización, de aperturas y cierres de farmacias, colegios o gasolineras.
        Se usa lo que sí existe: las empresas activas por municipio y sección de actividad del <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=4721">Directorio Central de Empresas</a> (DIRCE, tabla 4721, desde 2012:
        total, «comercio, transporte y hostelería» —secciones G a I— y «educación y sanidad» —P y Q—) por cada 1.000 habitantes del mismo año, y el número de gasolineras que publican precio hoy en el MITECO.
        El DIRCE cuenta empresas con sede en el municipio, no establecimientos; en municipios pequeños el INE omite secciones por secreto estadístico.
      </p>
      <h2>Gráficas animadas <small>(Explorar España y ficha)</small></h2>
      <p>
        Todas se dibujan con SVG propio y <code>requestAnimationFrame</code> (sin librerías de gráficos), arrancan al entrar en pantalla, tienen botón de play/pausa y deslizador,
        y con «reducir movimiento» activado muestran directamente el último fotograma. Entre dos años, los valores se interpolan linealmente solo para la animación; las cifras que se leen son las publicadas.
      </p>
      <p>
        <strong>La carrera</strong>: población de cada provincia (suma de sus municipios) o de los 40 mayores municipios de una provincia según las cifras oficiales del padrón (INE, tabla 29005), 1996–último año.
        <strong> De dónde viene la gente</strong>: diagrama de flujos con los cambios de residencia entre provincias de la <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=69742">Estadística de Migraciones y Cambios de Residencia</a> (INE, tabla 69742, ambos sexos, desde 2021; no incluye el extranjero). Se muestran las 7 provincias con más flujo y el resto agrupado; la serie anterior a 2021 (Estadística de Migraciones) tiene otro método y no se mezcla.
        <strong> La espiral de los precios</strong>: tasa de variación anual del IPC general nacional de cada mes desde 1962 (INE, serie IPC290750): el ángulo es el mes y la distancia al centro, la tasa.
        <strong> Alquiler en movimiento</strong>: habitantes (padrón, escala logarítmica) frente al alquiler mediano de vivienda colectiva (SERPAVI, MIVAU) de cada municipio, 2011–último año; si falta un año se mantiene el valor más cercano.
        <strong> Huella</strong> (ficha · Comparar): percentil del municipio entre todos los de España en renta por hogar, alquiler, esfuerzo del alquiler, paro registrado por 100 habitantes, % de viviendas turísticas, variación del padrón desde 1996 y empresas por 1.000 habitantes.
        Sustituciones: la pirámide animada y el mapa provincial animado ya existían (La pirámide del tiempo, España se mueve), así que no se duplican; no hay un mapa municipal de La Rioja porque DatoVivo no incluye geometrías municipales con licencia verificada.
      </p>
      <p>
        <strong>v10 · España, punto a punto</strong>: cada municipio es un punto (área proporcional a los habitantes, color según el cambio frente a 1996) con el padrón de cada año (INE, tabla 29005).
        Las coordenadas son las de Wikidata (propiedades P625 y P772, dominio público CC0), proyectadas igual que los límites provinciales del IGN (CC BY 4.0). Para que el mapa pese poco, el navegador recibe el padrón del último año exacto
        y, para los demás años, la proporción frente a él redondeada (error máximo ±1,6 %); los recuentos que se leen («municipios con menos habitantes que en 1996») se calculan en el servidor con las cifras exactas.
        <strong> El río del empleo</strong>: ocupados por sector económico (agricultura, industria, construcción y servicios) de la Encuesta de Población Activa, por provincia y trimestre desde 2008 (INE, tabla 65354), como un stream graph centrado.
        <strong> El reloj de la población</strong>: nacimientos de la Estimación Mensual de Nacimientos (INE, tabla 46682) y defunciones de la Estimación del número de defunciones (EDeS, tabla 62278) de los últimos 12 meses publicados,
        repartidos de forma uniforme en el tiempo: «nace un bebé cada…» es el ritmo medio, no un registro en directo; «hoy» cuenta desde las 0:00 de Madrid.
        <strong> La línea de vida</strong> (ficha · Resumen): padrón desde 1996, alquiler SERPAVI desde 2011, paro registrado de los últimos 24 meses y empresas del DIRCE; cada capítulo se dibuja al ritmo del desplazamiento.
        <strong> El calor sube</strong> (ficha · Clima y Explorar · calor): los días de 35 °C de cada año aparecen uno a uno con la media de los 30 años anteriores. El paro de la ficha · Trabajo se dibuja ahora en el tiempo (índice 100 = primer mes).
        Todas las animadas tienen modo <em>Presentación</em> (pantalla completa) e <em>Imagen</em> (PNG con título y fuente, generado en tu navegador), se montan solo al acercarse a la pantalla y se detienen fuera de ella.
        Copias de respaldo con <code>npm run v10:data</code>; la EPA y las estimaciones mensuales se consultan con revalidación diaria y se guardan reducidas porque las tablas superan los 2 MB.
      </p>
      <h2>Tu región en Europa <small>(Comparar)</small></h2>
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
      <p>Los precios de carburantes (MITECO) se consultan desde el servidor cada 30 minutos. El Euríbor (Banco de España), el valor tasado (MIVAU) y los indicadores de Eurostat se consultan desde el servidor y se renuevan cada 24 horas, con copia de respaldo en el código. SERPAVI, la renta del ADRH, el padrón y el paro registrado del SEPE, por su tamaño (decenas de megas), se sirven desde una copia que se regenera cada mes con <code>npm run cruces:data</code>. Los cruces del calendario del gasto, la huella del turismo y el termómetro del vaciado piden sus series a la API del INE desde el servidor con revalidación diaria (24 horas) y, si falla, usan la copia del código que regenera <code>npm run v8:data</code> (el ranking y la nube nacional del turismo y el desglose sectorial del DIRCE salen siempre de esa copia). Las migraciones entre provincias y el IPC desde 1962 se consultan con revalidación diaria (las migraciones, reducidas antes de guardarse en caché porque la tabla supera los 2 MB) y tienen copia en el código que regenera <code>npm run v9:data</code>. El navegador nunca contacta con servidores de terceros.</p>
    </Prose>
  );
}
