"use client";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, Cell, ReferenceLine,
} from "recharts";

import { useEffect, useState } from "react";
import { useElementSize } from "@/lib/use-element-size";

/** Animar al montar salvo con «reducir movimiento» (en el servidor no se dibuja nada: ResponsiveContainer necesita medir). */
function useAnim() {
  const [a, setA] = useState(false);
  useEffect(() => { setA(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  return a;
}

const nf = (d: number) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d });

type Row = Record<string, string | number | null>;

export function CompareLineChart({
  data, xKey, series, unit, decimals = 1, ariaLabel, height = 300, zeroLine,
}: {
  data: Row[]; xKey: string; series: { key: string; name: string; color: string; dashed?: boolean }[];
  unit?: string; decimals?: number; ariaLabel: string; height?: number; zeroLine?: boolean;
}) {
  const f = nf(decimals); const anim = useAnim();
  const [box, { w }] = useElementSize();
  const h = Math.round(Math.min(560, Math.max(220, w ? Math.max(height, w * 0.28) : height)));
  return (
    <figure ref={box} role="img" aria-label={ariaLabel} className="w-full min-w-0">
      <div style={{ height: h }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: "var(--muted)" }} minTickGap={24} stroke="var(--border)" />
            <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} width={52} stroke="var(--border)" domain={["auto", "auto"]}
              tickFormatter={(v: number) => f.format(v)} />
            {zeroLine ? <ReferenceLine y={0} stroke="var(--muted)" /> : null}
            <Tooltip formatter={(v) => (typeof v === "number" ? `${f.format(v)}${unit ? ` ${unit}` : ""}` : String(v))} />
            <Legend wrapperStyle={{ color: "var(--text)" }} />
            {series.map((s) => (
              <Line key={s.key} type="linear" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.5}
                strokeDasharray={s.dashed ? "6 4" : undefined} dot={false} connectNulls isAnimationActive={anim} animationDuration={900} animationEasing="ease-out" activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--surface)" }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

export function ContributionBars({ data, ariaLabel }: { data: { name: string; rate: number; contribution: number }[]; ariaLabel: string }) {
  const f = nf(2); const anim = useAnim();
  const [box, { w }] = useElementSize();
  return (
    <figure ref={box} role="img" aria-label={ariaLabel} className="w-full min-w-0">
      <div style={{ height: Math.max(320, data.length * 30, w ? Math.min(640, w * 0.2) : 0) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 8 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12, fill: "var(--muted)" }} tickFormatter={(v: number) => f.format(v)} stroke="var(--border)" />
            <YAxis type="category" dataKey="name" width={170} tick={{ fontSize: 12, fill: "var(--muted)" }} stroke="var(--border)" />
            <ReferenceLine x={0} stroke="var(--muted)" />
            <Tooltip formatter={(v) => (typeof v === "number" ? `${f.format(v)} puntos` : String(v))} />
            <Bar dataKey="contribution" name="Aportación a tu inflación" isAnimationActive={anim} animationDuration={700} radius={[0, 6, 6, 0]}>
              {data.map((d) => <Cell key={d.name} fill={d.contribution >= 0 ? "var(--series-a)" : "var(--series-b)"} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
