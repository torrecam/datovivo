import Link from "next/link";
import { LazyMount } from "./LazyMount";
import { BarRace } from "@/components/v9/BarRace";
import { Spiral } from "@/components/v9/Spiral";
import { Stream } from "./Stream";
import { Reloj } from "./Reloj";
import { HeatRise } from "./HeatRise";
import { raceData, getIpc } from "@/lib/cruces/v9-data";
import { getEmpleo, getReloj } from "@/lib/cruces/v10-data";
import { getCalor } from "@/lib/cruces/calor";

const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });

/** Escaparate «En movimiento»: previsualizaciones animadas en vivo (bucle, sin controles) que llevan a cada vista. */
export async function LiveRail() {
  const [ipc, E, R] = await Promise.all([getIpc(), getEmpleo(), getReloj()]);
  const race = raceData(""); const K = getCalor(); const ks = Object.values(K.prov);
  const mean = ks[0].series.map((_, i) => Math.round((ks.reduce((s, x) => s + (x.series[i] ?? 0), 0) / ks.length) * 10) / 10);
  const cards = [
    { href: "/explorar/carrera", title: "La carrera", sub: "Las provincias, de 1996 a hoy", c: "#818cf8", viz: <BarRace years={race.years} items={race.items} top={6} label="Población por provincia" mini /> },
    { href: "/explorar/reloj", title: "El reloj de la población", sub: "España, ahora mismo", c: "#fb7185", viz: <Reloj name="España" m={R.m} b={R.b["00"]} d={R.d["00"]} mini /> },
    { href: "/explorar/espiral", title: "La espiral de los precios", sub: `IPC desde 1962 · hoy ${n1.format(ipc.s.at(-1)![1])} %`, c: "#f97316", viz: <Spiral s={ipc.s} mini /> },
    { href: "/explorar/empleo", title: "El río del empleo", sub: "Ocupados por sector desde 2008", c: "#22d3ee", viz: <Stream q={E.q} s={E.s["00"]} name="España" mini /> },
    { href: "/explorar/calor", title: "El calor sube", sub: "Días de 35 °C, media de las capitales", c: "#ef4444", viz: <HeatRise series={mean} first={K.first} cap="las capitales de provincia" mini /> },
  ];
  return (
    <ul className="dv-rail" aria-label="Gráficas animadas">
      {cards.map((x) => (
        <li key={x.href}>
          <Link href={x.href} className="dv-live h-full" style={{ "--c": x.c } as React.CSSProperties}>
            <LazyMount className="dv-live-viz" minH="13.5rem">{x.viz}</LazyMount>
            <span className="flex items-end justify-between gap-2 p-4 pt-3">
              <span><span className="dv-badge-anim"><i aria-hidden="true">▶</i>animada</span><span className="font-display mt-1.5 block text-xl font-bold leading-tight">{x.title}</span><span className="text-[13.5px] text-muted">{x.sub}</span></span>
              <span className="dv-go font-bold text-accent" aria-hidden="true"><span>→</span></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
