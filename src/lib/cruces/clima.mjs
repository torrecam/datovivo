// Calor: días con máxima ≥ 35 °C, ≥ 40 °C y noches tropicales (mínima ≥ 20 °C) en las 52 capitales, 1961-2025.
// Fuente: Open-Meteo Historical Weather API (reanálisis ERA5 de Copernicus C3S). Licencia de los datos: CC BY 4.0.
// Módulo JS puro: lo usa scripts/build-calor.mjs para regenerar src/data/cruces/calor.json (instantánea anual).
// Lista blanca: solo se pide ARCHIVE con estas coordenadas fijas; ningún dato del usuario llega a la URL.
export const ARCHIVE = "https://archive-api.open-meteo.com/v1/archive";
export const FIRST = 1961, LAST = 2025;
/** Capital de cada provincia: [nombre, latitud, longitud] (coordenadas del geocodificador de Open-Meteo, GeoNames). */
export const CAPITALES = {
  "01": ["Vitoria-Gasteiz", 42.84998, -2.67268], "02": ["Albacete", 38.99424, -1.85643], "03": ["Alicante", 38.34517, -0.48149], "04": ["Almería", 36.83814, -2.45974],
  "05": ["Ávila", 40.65724, -4.69951], "06": ["Badajoz", 38.87789, -6.97061], "07": ["Palma", 39.56939, 2.65024], "08": ["Barcelona", 41.38879, 2.15899],
  "09": ["Burgos", 42.34106, -3.70184], "10": ["Cáceres", 39.47649, -6.37224], "11": ["Cádiz", 36.52672, -6.2891], "12": ["Castellón de la Plana", 39.98567, -0.04935],
  "13": ["Ciudad Real", 38.98626, -3.92907], "14": ["Córdoba", 37.89155, -4.77275], "15": ["A Coruña", 43.37135, -8.396], "16": ["Cuenca", 40.06667, -2.13333],
  "17": ["Girona", 41.98311, 2.82493], "18": ["Granada", 37.18817, -3.60667], "19": ["Guadalajara", 40.62862, -3.16185], "20": ["Donostia/San Sebastián", 43.31283, -1.97499],
  "21": ["Huelva", 37.26638, -6.94004], "22": ["Huesca", 42.13615, -0.4087], "23": ["Jaén", 37.76922, -3.79028], "24": ["León", 42.60003, -5.57032],
  "25": ["Lleida", 41.61674, 0.62218], "26": ["Logroño", 42.46615, -2.45115], "27": ["Lugo", 43.00992, -7.55602], "28": ["Madrid", 40.4165, -3.70256],
  "29": ["Málaga", 36.72016, -4.42034], "30": ["Murcia", 37.98704, -1.13004], "31": ["Pamplona/Iruña", 42.81687, -1.64323], "32": ["Ourense", 42.33669, -7.86407],
  "33": ["Oviedo", 43.36029, -5.84476], "34": ["Palencia", 42.00955, -4.52406], "35": ["Las Palmas de Gran Canaria", 28.10178, -15.41573], "36": ["Pontevedra", 42.431, -8.64435],
  "37": ["Salamanca", 40.96882, -5.66388], "38": ["Santa Cruz de Tenerife", 28.46824, -16.25462], "39": ["Santander", 43.46589, -3.80493], "40": ["Segovia", 40.94808, -4.11839],
  "41": ["Sevilla", 37.38283, -5.97317], "42": ["Soria", 41.76401, -2.46883], "43": ["Tarragona", 41.11905, 1.24544], "44": ["Teruel", 40.3456, -1.10646],
  "45": ["Toledo", 39.8581, -4.02263], "46": ["València", 39.47391, -0.37966], "47": ["Valladolid", 41.65541, -4.72353], "48": ["Bilbao", 43.26271, -2.92528],
  "49": ["Zamora", 41.50633, -5.74456], "50": ["Zaragoza", 41.65606, -0.87734], "51": ["Ceuta", 35.88919, -5.32042], "52": ["Melilla", 35.29369, -2.93833],
};
export const archiveUrl = (lat, lon) => `${ARCHIVE}?${new URLSearchParams({ latitude: String(lat), longitude: String(lon), start_date: `${FIRST}-01-01`, end_date: `${LAST}-12-31`, daily: "temperature_2m_max,temperature_2m_min", timezone: "Europe/Madrid" })}`;
/** Respuesta diaria de Open-Meteo → recuentos anuales { d35, d40, n20 } (arrays de FIRST a LAST). */
export function countHeat(json) {
  const d = json?.daily; if (!d?.time?.length) throw new Error("Open-Meteo: respuesta sin datos diarios");
  const n = LAST - FIRST + 1, d35 = Array(n).fill(0), d40 = Array(n).fill(0), n20 = Array(n).fill(0);
  d.time.forEach((t, i) => {
    const y = +t.slice(0, 4) - FIRST; if (y < 0 || y >= n) return;
    const mx = d.temperature_2m_max[i], mn = d.temperature_2m_min[i];
    if (mx != null && mx >= 35) d35[y]++; if (mx != null && mx >= 40) d40[y]++; if (mn != null && mn >= 20) n20[y]++;
  });
  return { d35, d40, n20, elev: json.elevation ?? null };
}
