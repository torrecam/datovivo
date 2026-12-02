"use client";
import Link from "next/link";
import { useState } from "react";
import { ProvincePicker } from "./ProvincePicker";

/** Portada: elige tu provincia una vez y salta a cualquier vista ya filtrada. No se guarda nada. */
export function QuickStart({ provinces }: { provinces: { code: string; name: string }[] }) {
  const [p, setP] = useState("26");
  const rival = p === "28" ? "08" : "28";
  const name = provinces.find((x) => x.code === p)?.name ?? "";
  const rivalName = provinces.find((x) => x.code === rival)?.name ?? "";
  const links = [
    { href: `/mapa?p=${p}`, t: "Verla en el mapa", s: "Su puesto entre 52 provincias en cinco indicadores" },
    { href: `/cara-a-cara?a=${p}&b=${rival}`, t: `Ponerla frente a ${rivalName}`, s: "Seis indicadores, marcador y evolución desde 1971" },
    { href: `/tu-vida?p=${p}`, t: "Tu vida en datos", s: "Cuántos sois en tu quinta, tu sueldo frente a los demás" },
    { href: `/hipoteca?p=${p}`, t: "Hipoteca o alquiler", s: "Qué sale más barato al mes en tu provincia, desde 2011" },
  ];
  return (
    <section aria-labelledby="empieza" className="card p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[0.9fr_2fr] lg:items-center">
        <div>
          <p className="dv-eyebrow">Empieza aquí</p>
          <h2 id="empieza" className="font-display mt-1 text-2xl font-bold tracking-tight">¿De dónde eres?</h2>
          <ProvincePicker label="Tu provincia" options={provinces} value={p} onChange={setP} className="mt-3" size="lg" />
          <p className="mt-2 text-[12.5px] text-faint">Solo sirve para abrir las vistas ya filtradas; no se guarda.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {links.map((l) => (
            <li key={l.t}>
              <Link href={l.href} className="group flex h-full items-start justify-between gap-3 rounded-xl border border-border p-4 no-underline transition hover:border-accent">
                <span>
                  <b className="font-display block text-[17px] text-text">{l.t}{l.href.startsWith("/mapa") ? <span className="sr-only"> ({name})</span> : null}</b>
                  <span className="text-[13.5px] text-muted">{l.s}</span>
                </span>
                <span aria-hidden="true" className="text-accent transition group-hover:translate-x-0.5">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
