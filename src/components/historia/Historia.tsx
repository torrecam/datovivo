"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { HistoriaData } from "@/lib/historia";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { getPlace, setPlace } from "@/lib/place";
import { buildCards } from "./cards";
import { createPortal } from "react-dom";
import { Stories } from "./Stories";
import { EMPTY, forgetProfile, loadProfile, saveProfile, thisYear, type Profile } from "./profile";

const QUICK: [string, string][] = [["28079", "Madrid"], ["08019", "Barcelona"], ["46250", "València"], ["41091", "Sevilla"], ["50297", "Zaragoza"]];
const STEPS = ["muni", "edad", "casa", "sit", "kids"] as const;
type Step = (typeof STEPS)[number];

function Opt({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={`dv-ob-opt ${on ? "on" : ""}`}>{children}</button>;
}

/** «Tu historia»: una pregunta por pantalla y, después, el recorrido en tarjetas. Todo se calcula en el navegador. */
export function Historia() {
  const [P, setPr] = useState<Profile>(EMPTY); const [k, setK] = useState(0); const [dir, setDir] = useState(1);
  const [ageMode, setAgeMode] = useState(false); const [ageTxt, setAgeTxt] = useState(""); const [byTxt, setByTxt] = useState(""); const [rentTxt, setRentTxt] = useState("");
  const [D, setD] = useState<HistoriaData | null>(null); const [err, setErr] = useState(""); const [play, setPlay] = useState(false); const [saved, setSaved] = useState(false);
  const h = useRef<HTMLHeadingElement>(null);
  const set = (x: Partial<Profile>) => setPr((p) => ({ ...p, ...x }));

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search); const m = sp.get("m");
    const stored = loadProfile();
    if (stored) { setPr(stored); setSaved(true); if (stored.by) setByTxt(String(stored.by)); if (stored.rent) setRentTxt(String(stored.rent)); }
    else { const pl = getPlace(); if (pl) setPr((p) => ({ ...p, m: pl.m, n: pl.n })); }
    if (m && /^\d{5}$/.test(m)) setPr((p) => (p.m === m ? p : { ...p, m, n: "" }));
  }, []);
  // Datos públicos del municipio (solo el código viaja al servidor)
  useEffect(() => {
    if (!P.m) return; let alive = true; setErr("");
    fetch(`/api/historia?m=${P.m}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((j: HistoriaData) => { if (!alive) return; setD(j); setPr((p) => (p.n ? p : { ...p, n: j.name })); })
      .catch(() => alive && setErr("No hemos podido cargar los datos de ese municipio."));
    return () => { alive = false; };
  }, [P.m]);
  useEffect(() => { if (k > 0) h.current?.focus(); }, [k]);

  const step: Step = STEPS[k];
  const next = () => { setDir(1); if (k < STEPS.length - 1) setK(k + 1); else start(); };
  const back = () => { setDir(-1); setK(Math.max(0, k - 1)); };
  const start = () => { saveProfile(P); if (P.remember) setPlace({ m: P.m, n: P.n, p: P.m.slice(0, 2) }); setPlay(true); };
  const cards = useMemo(() => (D && play ? buildCards(D, P) : []), [D, P, play]);
  const parseBy = (v: string) => { const n = +v; return Number.isInteger(n) && n >= 1920 && n <= thisYear() ? n : null; };
  const canNext = step === "muni" ? !!P.m && !!D : true;

  // Portal al <body>: el contenedor de la página usa container queries, que crean un bloque contenedor para position:fixed.
  if (play && D && cards.length) return createPortal(<Stories cards={cards} code={D.code} name={D.name} by={P.by} onClose={() => setPlay(false)} />, document.body);

  return (
    <div className="dv-ob">
      <div className="dv-ob-head">
        <div className="dv-ob-steps" aria-hidden="true">{STEPS.map((s, j) => <i key={s} className={j <= k ? "on" : ""} />)}</div>
        <p className="text-[13px] font-semibold text-muted" aria-live="polite">Paso {k + 1} de {STEPS.length}</p>
      </div>
      <section key={step} className={`dv-ob-card ${dir > 0 ? "in-next" : "in-prev"}`} aria-labelledby="ob-q">
        {step === "muni" ? <>
          <p className="dv-eyebrow">Tu historia en datos</p>
          <h1 id="ob-q" ref={h} tabIndex={-1} className="dv-ob-q">¿Dónde vives?</h1>
          <p className="dv-ob-help">Elige tu municipio. Con él cargamos los datos oficiales; lo demás que nos cuentes se queda en tu navegador.</p>
          <div className="mt-6"><MuniSearch current={P.n} label="Tu municipio" remember={false} autoFocus={!P.m} onPick={(it) => { setD(null); set({ m: it.code, n: it.name }); }} /></div>
          <div className="mt-4 flex flex-wrap gap-2">{QUICK.map(([c, n]) => <Opt key={c} on={P.m === c} onClick={() => { setD(null); set({ m: c, n }); }}>{n}</Opt>)}</div>
          {P.m ? <p className="mt-4 text-[15px]" aria-live="polite">{D ? <>✓ <b>{D.name}</b> · {D.provName}</> : err || "Cargando datos…"}</p> : null}
        </> : null}
        {step === "edad" ? <>
          <h1 id="ob-q" ref={h} tabIndex={-1} className="dv-ob-q">{ageMode ? "¿Cuántos años tienes?" : "¿En qué año naciste?"}</h1>
          <p className="dv-ob-help">Para contarte cómo era {P.n || "tu municipio"} entonces y quién es tu quinta.</p>
          {ageMode
            ? <input inputMode="numeric" className="dv-ob-input" aria-label="Edad" placeholder="48" value={ageTxt} onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 3); setAgeTxt(v); set({ by: v ? parseBy(String(thisYear() - +v)) : null }); }} onKeyDown={(e) => e.key === "Enter" && next()} autoFocus />
            : <input inputMode="numeric" className="dv-ob-input" aria-label="Año de nacimiento" placeholder="1978" value={byTxt} onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 4); setByTxt(v); set({ by: parseBy(v) }); }} onKeyDown={(e) => e.key === "Enter" && next()} autoFocus />}
          <button type="button" className="mt-3 text-[14px] font-semibold text-accent underline" onClick={() => setAgeMode((v) => !v)}>{ageMode ? "Prefiero decir el año" : "Prefiero decir mi edad"}</button>
          {(byTxt.length === 4 || ageTxt) && !P.by ? <p className="mt-2 text-[14px] text-danger">Escribe un año entre 1920 y {thisYear()}.</p> : null}
        </> : null}
        {step === "casa" ? <>
          <h1 id="ob-q" ref={h} tabIndex={-1} className="dv-ob-q">¿Vives de alquiler o en propiedad?</h1>
          <p className="dv-ob-help">Lo compararemos con lo que cuesta vivir en {P.n || "tu municipio"}.</p>
          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            <Opt on={P.viv === "alquiler"} onClick={() => set({ viv: "alquiler" })}>🔑 Alquiler</Opt>
            <Opt on={P.viv === "propiedad"} onClick={() => set({ viv: "propiedad", rent: null })}>🏠 Propiedad</Opt>
            <Opt on={P.viv === "otra"} onClick={() => set({ viv: "otra", rent: null })}>👪 Otra situación</Opt>
          </div>
          {P.viv === "alquiler" ? <label className="mt-5 block text-[15px] font-semibold">¿Cuánto pagas al mes? <span className="font-normal text-muted">(opcional)</span>
            <span className="mt-2 flex items-center gap-2"><input inputMode="numeric" className="dv-ob-input !mt-0 max-w-[12rem]" placeholder="650" value={rentTxt} onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 5); setRentTxt(v); set({ rent: v && +v > 0 ? +v : null }); }} onKeyDown={(e) => e.key === "Enter" && next()} /> <span className="text-xl font-bold">€/mes</span></span></label> : null}
        </> : null}
        {step === "sit" ? <>
          <h1 id="ob-q" ref={h} tabIndex={-1} className="dv-ob-q">¿A qué te dedicas?</h1>
          <p className="dv-ob-help">Cambia cómo te contamos el empleo de tu zona.</p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <Opt on={P.sit === "trabajo"} onClick={() => set({ sit: "trabajo" })}>💼 Trabajo</Opt>
            <Opt on={P.sit === "estudio"} onClick={() => set({ sit: "estudio" })}>📚 Estudio</Opt>
            <Opt on={P.sit === "jubilado"} onClick={() => set({ sit: "jubilado" })}>🌅 Jubilado/a</Opt>
            <Opt on={P.sit === "otra"} onClick={() => set({ sit: "otra" })}>✨ Otra</Opt>
          </div>
        </> : null}
        {step === "kids" ? <>
          <h1 id="ob-q" ref={h} tabIndex={-1} className="dv-ob-q">¿Tienes hijos?</h1>
          <p className="dv-ob-help">Opcional. Solo cambia una frase de la historia.</p>
          <div className="mt-6 grid grid-cols-3 gap-2">
            <Opt on={P.kids === true} onClick={() => set({ kids: true })}>Sí</Opt>
            <Opt on={P.kids === false} onClick={() => set({ kids: false })}>No</Opt>
            <Opt on={P.kids === null} onClick={() => set({ kids: null })}>Prefiero no decirlo</Opt>
          </div>
          <label className="dv-ob-consent mt-6">
            <input type="checkbox" checked={P.remember} onChange={(e) => { set({ remember: e.target.checked }); if (!e.target.checked) { forgetProfile(); setSaved(false); } }} />
            <span><b>Recordar mis respuestas en este navegador.</b> Se guardan solo aquí (localStorage), nunca en nuestro servidor. Puedes borrarlas cuando quieras. <Link href="/privacidad" className="text-accent underline">Privacidad</Link></span>
          </label>
          {saved ? <button type="button" className="mt-2 text-[13px] text-muted underline" onClick={() => { forgetProfile(); set({ remember: false }); setSaved(false); }}>Borrar mis respuestas guardadas</button> : null}
        </> : null}
      </section>
      <div className="dv-ob-nav">
        {k > 0 ? <button type="button" className="btn-ghost" onClick={back}>← Atrás</button> : <Link href="/explorar" className="text-[14px] text-muted underline">Prefiero explorar sin responder</Link>}
        <span className="ml-auto flex items-center gap-3">
          {k > 0 && step !== "kids" ? <button type="button" className="text-[15px] font-semibold text-muted underline" onClick={() => { if (step === "edad") set({ by: null }); if (step === "casa") set({ viv: null, rent: null }); if (step === "sit") set({ sit: null }); next(); }}>Saltar</button> : null}
          <button type="button" className="dv-ob-next" disabled={!canNext} onClick={next}>{step === "kids" ? "Empezar mi historia ✨" : "Siguiente →"}</button>
        </span>
      </div>
    </div>
  );
}
