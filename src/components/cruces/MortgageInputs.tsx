"use client";
import { useEffect, useId, useState } from "react";
import type { Supuestos } from "@/lib/cruces/mortgage";

const FIELDS: { k: keyof Supuestos; label: string; unit: string; min: number; max: number; step: number; help: string }[] = [
  { k: "entrada", label: "Entrada", unit: "% del precio", min: 0, max: 80, step: 1, help: "Lo que pagas de tu bolsillo; el banco suele financiar hasta el 80 %." },
  { k: "plazo", label: "Plazo", unit: "años", min: 5, max: 40, step: 1, help: "Años para devolver el préstamo." },
  { k: "euribor", label: "Euríbor", unit: "%", min: -1, max: 10, step: 0.01, help: "Último dato del Banco de España; cámbialo para simular otro escenario." },
  { k: "diferencial", label: "Diferencial", unit: "puntos", min: 0, max: 5, step: 0.05, help: "Lo que el banco suma al Euríbor." },
  { k: "gastos", label: "Gastos e impuestos", unit: "% del precio", min: 0, max: 20, step: 0.5, help: "Impuestos, notaría y registro: hay que pagarlos al contado." },
];

/** Supuestos editables de la hipoteca (accesibles: etiqueta, unidad y ayuda asociadas a cada campo). */
export function MortgageInputs({ value, onChange, base }: { value: Supuestos; onChange: (v: Supuestos) => void; base: Supuestos }) {
  const id = useId();
  const changed = FIELDS.some((f) => value[f.k] !== base[f.k]);
  return (
    <fieldset className="card p-4">
      <legend className="px-1 text-sm font-semibold">Supuestos de la hipoteca <span className="font-normal text-muted">(editables)</span></legend>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {FIELDS.map((f) => (
          <div key={f.k}>
            <label htmlFor={`${id}-${f.k}`} className="block text-sm text-muted">{f.label} <span className="text-faint">({f.unit})</span></label>
            <NumField id={`${id}-${f.k}`} f={f} v={value[f.k]} onValue={(v) => onChange({ ...value, [f.k]: v })} />
            <p id={`${id}-${f.k}-h`} className="mt-1 text-[12px] leading-snug text-faint">{f.help}</p>
          </div>
        ))}
      </div>
      {changed ? <button type="button" className="btn-ghost mt-3 text-sm" onClick={() => onChange(base)}>Volver a los supuestos por defecto</button> : null}
    </fieldset>
  );
}

/** Campo numérico con texto propio: se puede borrar y escribir sin que el valor salte; acepta coma decimal. */
function NumField({ id, f, v, onValue }: { id: string; f: (typeof FIELDS)[number]; v: number; onValue: (v: number) => void }) {
  const [txt, setTxt] = useState(String(v).replace(".", ","));
  useEffect(() => { setTxt((t) => (Number(t.replace(",", ".")) === v ? t : String(v).replace(".", ","))); }, [v]);
  const n = Number(txt.replace(",", "."));
  const bad = txt.trim() === "" || !Number.isFinite(n) || n < f.min || n > f.max;
  return (
    <input id={id} type="text" inputMode="decimal" className="dv-field mt-1 tabular-nums" value={txt} aria-invalid={bad || undefined}
      aria-describedby={`${id}-h`}
      onChange={(e) => { setTxt(e.target.value); const x = Number(e.target.value.replace(",", ".")); if (e.target.value.trim() !== "" && Number.isFinite(x) && x >= f.min && x <= f.max) onValue(x); }} />
  );
}
