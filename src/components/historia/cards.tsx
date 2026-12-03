"use client";
import type { HistoriaData } from "@/lib/historia";
import type { Profile } from "./profile";
import { DrawLine, GrowBars, PyrMini, Ring } from "./viz";
import { Spiral } from "@/components/v9/Spiral";
import { HeatRise } from "@/components/v10/HeatRise";
import { Reloj } from "@/components/v10/Reloj";
import { Huella } from "@/components/v9/Huella";
import { every } from "@/lib/every";

export type Big = { v: number; d?: number; pre?: string; unit?: string };
export type Card = {
  id: string; bg: [string, string, string]; kicker: string; big?: Big; bigText?: string; line: string; sub?: string;
  viz?: React.ReactNode; src: string; fact?: { l: string; v: string }; final?: boolean;
};
const f = (v: number, d = 0) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" }).format(v);
const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const GENS = [
  { k: "la generación silenciosa", a: 0, b: 1945 }, { k: "los baby boomers", a: 1946, b: 1964 }, { k: "la generación X", a: 1965, b: 1980 },
  { k: "los millennials", a: 1981, b: 1996 }, { k: "la generación Z", a: 1997, b: 2012 }, { k: "la generación alfa", a: 2013, b: 9999 },
];
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1);

/** 100 € del mismo mes de `y` en euros de hoy, encadenando la tasa anual del IPC (mes a mes del mismo calendario). */
export function ipcFactor(s: [string, number][], y: number) {
  const map = new Map(s); const [lk] = s.at(-1)!; const mm = lk.slice(5, 7); const ly = +lk.slice(0, 4);
  const y0 = Math.max(y, +s[0][0].slice(0, 4) - 1); let k = 1;
  for (let yy = y0 + 1; yy <= ly; yy++) { const r = map.get(`${yy}-${mm}`); if (r == null) return null; k *= 1 + r / 100; }
  return { k, from: y0, mm: +mm, ly };
}

/** El hilo: de tu nacimiento a hoy. Cada tarjeta sale de un dato real; si falta, se salta. */
export function buildCards(D: HistoriaData, P: Profile): Card[] {
  const out: Card[] = []; const by = P.by; const name = D.name; const prov = D.provName;
  const age = by ? new Date().getFullYear() - by : null;

  out.push({ id: "hola", bg: ["#7c3aed", "#db2777", "#f59e0b"], kicker: "Tu historia en datos", bigText: name, line: by ? `Desde ${by} hasta hoy, contado con datos oficiales.` : "Tu municipio, contado con datos oficiales.", sub: "Toca o usa las flechas para avanzar. Mantén pulsado para pausar.", src: "Powstats" });

  // 1. Naciste / 1996
  if (D.pop) {
    const yrs = D.pop.years; const vals = D.pop.v; const first = yrs[0];
    const y = by && by >= first ? (yrs.includes(by) ? by : yrs.find((x) => x >= by)!) : first; const i = yrs.indexOf(y); const v = vals[i];
    if (v != null) {
      const before = by != null && by < first;
      out.push({ id: "naciste", bg: ["#0ea5e9", "#6366f1", "#a855f7"], kicker: before ? `${first}: el primer padrón continuo` : by ? `${y}: llegaste tú` : `${first}`,
        big: { v, unit: "vecinos" }, line: before ? `Cuando tenías ${first - by!} años, ${name} tenía ${f(v)} habitantes.` : by ? `El año en que naciste, ${name} tenía ${f(v)} habitantes.` : `En ${first}, ${name} tenía ${f(v)} habitantes.`,
        sub: before ? `El padrón municipal continuo empieza en ${first}; antes no hay cifra comparable por municipio.` : undefined,
        viz: <DrawLine v={vals} labels={yrs.map(String)} upto={i} label={`Padrón de ${name} de ${first} a ${y}`} />, src: `${D.pop.src} (${first}–${yrs.at(-1)})` });
      // 2. Hoy
      const lastI = vals.length - 1 - [...vals].reverse().findIndex((x) => x != null); const now = vals[lastI]!; const ch = (now / v - 1) * 100;
      const mx = Math.max(...vals.filter((x): x is number => x != null)); const ym = yrs[vals.indexOf(mx)];
      out.push({ id: "hoy", bg: ["#f43f5e", "#e11d48", "#7c3aed"], kicker: `Hoy · padrón ${yrs[lastI]}`, big: { v: now, unit: "vecinos" },
        line: `${ch >= 0 ? "Sois" : "Quedáis"} ${f(Math.abs(now - v))} ${ch >= 0 ? "más" : "menos"} que en ${y}: ${ch >= 0 ? "+" : "−"}${f(Math.abs(ch), 1)} %.`,
        sub: ym === yrs[lastI] ? "Nunca había tenido tantos habitantes." : `Su máximo fue en ${ym}, con ${f(mx)}.`,
        viz: <DrawLine v={vals} labels={yrs.map(String)} mark={i} label={`Padrón de ${name} de ${first} a ${yrs[lastI]}`} />, src: D.pop.src,
        fact: { l: `vecinos en ${name}`, v: f(now) } });
    }
  }

  // 3. Tu quinta
  if (D.ages && by) {
    const dy = +(D.ages.date ?? "").slice(0, 4) || new Date().getFullYear(); const a = dy - by - 1;
    if (a >= 0 && a < D.ages.H.length - 1) {
      const n = D.ages.H[a] + D.ages.M[a]; const tot = D.ages.H.reduce((s, x) => s + x, 0) + D.ages.M.reduce((s, x) => s + x, 0);
      const older = D.ages.H.slice(a + 1).reduce((s, x) => s + x, 0) + D.ages.M.slice(a + 1).reduce((s, x) => s + x, 0); const g = GENS.find((x) => by >= x.a && by <= x.b)!;
      out.push({ id: "quinta", bg: ["#14b8a6", "#0891b2", "#4f46e5"], kicker: `Tu quinta · ${prov}`, big: { v: n, unit: "personas" },
        line: `Nacisteis en ${by} y hoy sois ${f(n)} en ${prov}. Sois ${g.k}.`, sub: `El ${f((older / tot) * 100, 0)} % de la provincia es mayor que tú.`,
        viz: <PyrMini H={D.ages.H} M={D.ages.M} age={a} label={`Pirámide de ${prov} con tu edad (${a} años a 1 de enero) resaltada`} />,
        src: `${D.ages.src}, 1 ene ${dy}`, fact: { l: `de tu quinta en ${prov}`, v: f(n) } });
    }
  }

  // 4. Lo que cuesta vivir
  if (D.rent) {
    const R = D.rent; const share = R.renta ? (R.med / (R.renta / 12)) * 100 : null;
    const mine = P.viv === "alquiler" && P.rent ? P.rent : null; const vs = mine ? (mine / R.med - 1) * 100 : null;
    const salPct = mine && D.sal ? (mine / (D.sal.med / 12)) * 100 : D.sal ? (R.med / (D.sal.med / 12)) * 100 : null;
    const years = Object.keys(R.hist ?? {}).sort(); const hv = years.map((y) => R.hist![y]);
    out.push({ id: "alquiler", bg: ["#6366f1", "#8b5cf6", "#ec4899"], kicker: `Lo que cuesta vivir · ${R.year}`, big: { v: R.med, unit: "€/mes" },
      line: mine ? `Tú pagas ${f(mine)} €: ${f(Math.abs(vs!), 0)} % ${vs! >= 0 ? "más" : "menos"} que el alquiler mediano de ${name}.` : `Es el alquiler mediano de una vivienda en ${name}${P.viv === "propiedad" ? ", si hoy tuvieras que alquilar" : ""}.`,
      sub: [share ? `Se lleva el ${f(share, 0)} % de lo que ingresa un hogar medio de aquí.` : "", salPct && D.sal ? `${mine ? "Tu alquiler" : "Equivale al"} ${f(salPct, 0)} % del sueldo bruto mediano mensual de la comunidad (${D.sal.year}).` : ""].filter(Boolean).join(" ") || undefined,
      viz: hv.length >= 4 ? <DrawLine v={hv} labels={years} label={`Alquiler mediano en ${name} de ${years[0]} a ${years.at(-1)}`} /> : undefined,
      src: `${R.src}${D.sal && salPct ? `; ${D.sal.src}` : ""}`, fact: { l: "alquiler mediano", v: `${f(R.med)} €` } });
  }

  // 5. Precios desde que naciste
  const yP = by ?? 2000; const k = ipcFactor(D.ipc.s, yP);
  if (k) {
    const s = D.ipc.s.filter(([m]) => +m.slice(0, 4) >= k.from);
    out.push({ id: "precios", bg: ["#f97316", "#ef4444", "#be123c"], kicker: by ? `Tus euros desde ${k.from}` : `Tus euros desde ${k.from}`, big: { v: 100 * k.k, unit: "€" },
      line: `Lo que costaba 100 € en ${MES[k.mm - 1]} de ${k.from} cuesta hoy ${f(100 * k.k)} €.`, sub: `Los precios se han multiplicado por ${f(k.k, 1)}. Cada vuelta de la espiral es un año de inflación.`,
      viz: <div className="mx-auto w-[min(100%,22rem)]"><Spiral s={s} mini /></div>, src: `${D.ipc.src}, encadenada de ${MES[k.mm - 1]} a ${MES[k.mm - 1]}`, fact: { l: `valen hoy 100 € de ${k.from}`, v: `${f(100 * k.k)} €` } });
  }

  // 6. Trabajo
  if (D.paro) {
    const p = D.paro; const [yy, mm] = p.month.split("-"); const when = `${MES[+mm - 1]} de ${yy}`;
    const line = P.sit === "trabajo" ? `Tú trabajas; en ${name}, ${f(p.v)} personas buscan empleo.` : P.sit === "estudio" ? `Cuando acabes de estudiar, estos serán tus competidores: ${f(p.v)} personas buscan empleo en ${name}.` : P.sit === "jubilado" ? `Ya te jubilaste; hoy ${f(p.v)} personas buscan empleo en ${name}.` : `${f(p.v)} personas buscan empleo en ${name}.`;
    out.push({ id: "trabajo", bg: ["#2563eb", "#0ea5e9", "#14b8a6"], kicker: `Trabajo · ${when}`, big: { v: p.v, unit: "parados" }, line,
      sub: [p.per100 != null ? `${f(p.per100, 1)} por cada 100 vecinos (España: ${f(p.es100, 1)}).` : "", p.yoy != null ? `${p.yoy <= 0 ? "Un" : "Un"} ${f(Math.abs(p.yoy), 1)} % ${p.yoy <= 0 ? "menos" : "más"} que hace un año.` : ""].filter(Boolean).join(" "),
      viz: <DrawLine v={p.s} labels={p.months.map((m) => `${MES[+m.slice(5) - 1].slice(0, 3)} ${m.slice(0, 4)}`)} label={`Paro registrado en ${name}, últimos meses`} />, src: p.src, fact: { l: "personas en paro", v: f(p.v) } });
  }

  // 7. De dónde viene la gente
  if (D.mig && D.mig.top.length >= 3) {
    const m = D.mig; const net = m.tin - m.tout;
    out.push({ id: "gente", bg: ["#10b981", "#059669", "#0e7490"], kicker: `De dónde viene la gente · ${m.year}`, big: { v: m.tin, unit: "llegadas" },
      line: `${f(m.tin)} personas se mudaron a ${prov} desde otra provincia. La mayoría, desde ${m.top[0][0]}.`, sub: `Se fueron ${f(m.tout)}: saldo ${net >= 0 ? "+" : "−"}${f(Math.abs(net))}.`,
      viz: <GrowBars items={m.top.map(([l, v], i) => ({ l, v, hi: i === 0 }))} label={`Principales provincias de origen de quienes llegaron a ${prov} en ${m.year}`} />, src: m.src, fact: { l: `llegaron a ${prov} en ${m.year}`, v: f(m.tin) } });
  }

  // 8. Calor desde que naciste
  if (D.heat) {
    const h = D.heat; const n = h.series.length; const y0 = by ? Math.max(by, h.first) : h.first; const i0 = y0 - h.first;
    const firstDec = h.series.slice(i0, i0 + 10); const lastDec = h.series.slice(n - 10);
    const canCmp = by != null && i0 + 10 <= n - 10;
    const a = canCmp ? mean(firstDec) : h.d35a, b = canCmp ? mean(lastDec) : h.d35b;
    out.push({ id: "calor", bg: ["#facc15", "#f97316", "#dc2626"], kicker: `Calor en ${h.cap}`, big: { v: b, d: 1, unit: "días de 35 °C" },
      line: canCmp ? `Al año, de media, en la última década. En tus primeros diez años (${y0}–${y0 + 9}) eran ${f(a, 1)}.` : `Al año, de media, en 1996–${h.first + n - 1}. En 1961–1990 eran ${f(a, 1)}.`,
      sub: b > a ? `${f(b / Math.max(a, 0.1), 1)} veces más.` : undefined,
      viz: <HeatRise series={h.series.slice(i0)} first={y0} cap={h.cap} mini />, src: `${h.src}, capital de provincia`, fact: { l: `días de 35 °C al año en ${h.cap}`, v: f(b, 1) } });
  }

  // 9. Reloj de la población
  if (D.reloj) {
    const R = D.reloj; const B = R.b.slice(-12).reduce<number>((s, x) => s + (x ?? 0), 0); const Dd = R.d.slice(-12).reduce<number>((s, x) => s + (x ?? 0), 0);
    if (B > 0) out.push({ id: "reloj", bg: ["#fb7185", "#f472b6", "#8b5cf6"], kicker: `Reloj de la población · ${prov}`, bigText: `cada ${every((365.2425 * 86400) / B)}`,
      line: P.kids ? `Como un día tus hijos, nace un bebé en ${prov}. ${f(B)} en los últimos 12 meses.` : `Nace un bebé en ${prov}. ${f(B)} en los últimos 12 meses.`,
      sub: `Y murieron ${f(Dd)}: ${B >= Dd ? "nacen más de los que mueren" : "mueren más de los que nacen"}.`,
      viz: <Reloj name={prov} m={R.m} b={R.b} d={R.d} mini />, src: R.src, fact: { l: `nacimientos al año en ${prov}`, v: f(B) } });
  }

  // 10. Tu gemelo
  if (D.twin) out.push({ id: "gemelo", bg: ["#0ea5e9", "#22d3ee", "#a3e635"], kicker: "Tu municipio gemelo", bigText: D.twin.name,
    line: `En otra provincia (${D.twin.provName}) hay un sitio que se parece a ${name} en tamaño, renta, alquiler y paro.`, sub: `Parecido del ${D.twin.sim} %.`,
    viz: <Ring pct={D.twin.sim} label={`${D.twin.name} se parece un ${D.twin.sim} % a ${name}`} />, src: D.twin.src, fact: { l: "tu gemelo", v: D.twin.name } });

  // 11. Tu huella
  if (D.huella) {
    const H = D.huella; const ix = H.v.map((v, i) => ({ v, i })).filter((x) => x.v != null).sort((a, b) => b.v! - a.v!);
    const hi = ix[0], lo = ix.at(-1)!;
    out.push({ id: "huella", bg: ["#a855f7", "#6366f1", "#0f766e"], kicker: "Tu huella", big: { v: hi.v!, unit: "de 100" },
      line: `Donde más destaca ${name}: ${H.axes[hi.i].toLowerCase()} (${H.raw[hi.i]}). Donde menos: ${H.axes[lo.i].toLowerCase()}.`, sub: `Percentil ${hi.v} de 100 entre los municipios de España: por encima del ${hi.v} % de ellos. La línea discontinua es la mediana.`,
      viz: <div className="dv-st-huella"><Huella axes={H.axes} me={{ id: D.code, n: name, v: H.v, raw: H.raw }} others={[{ id: "es", n: "Mediana de España", v: H.axes.map(() => 50), raw: H.med }]} /></div>, src: H.src });
  }

  out.push({ id: "final", bg: ["#111827", "#7c3aed", "#db2777"], kicker: age != null ? `${name} · ${by}` : name, line: "Tu historia en datos", src: "Powstats", final: true });
  return out;
}
