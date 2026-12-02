"use client";
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type * as C from "./charts";

/** Gráficas de Recharts cargadas aparte (code splitting): la pantalla pinta primero y la librería (~140 kB) llega después.
 *  No se pierde nada en el servidor: ResponsiveContainer necesita medir y solo dibuja en el navegador. */
const Line = dynamic(() => import("./charts").then((m) => m.CompareLineChart), { ssr: false, loading: () => <div className="dv-skel h-full w-full" /> });
const Bars = dynamic(() => import("./charts").then((m) => m.ContributionBars), { ssr: false, loading: () => <div className="dv-skel h-full w-full" /> });

export function CompareLineChart(p: ComponentProps<typeof C.CompareLineChart>) {
  return <div style={{ minHeight: p.height ?? 300 }} className="flex flex-col [&>*]:flex-1"><Line {...p} /></div>;
}
export function ContributionBars(p: ComponentProps<typeof C.ContributionBars>) {
  return <div style={{ minHeight: Math.max(320, p.data.length * 30) }} className="flex flex-col [&>*]:flex-1"><Bars {...p} /></div>;
}
