/** Visuales decorativos de la portada: evocar cada vista sin cargar las gráficas pesadas. */

export function VizHoy() {
  return (
    <div className="dv-lv dv-lv-hoy">
      <p className="day">Hoy</p>
      <p className="sub">en los datos</p>
      <ul>
        <li><i /><span>Precios</span><b /></li>
        <li><i /><span>Trabajo</span><b /></li>
        <li><i /><span>Clima</span><b /></li>
      </ul>
    </div>
  );
}

export function VizCarrera() {
  const rows = [
    ["Madrid", 94], ["Barcelona", 80], ["València", 58], ["Sevilla", 46], ["Zaragoza", 34],
  ] as const;
  return (
    <div className="dv-lv dv-lv-race">
      {rows.map(([n, w], i) => (
        <div key={n} className="row">
          <span>{n}</span>
          <i style={{ ["--w" as string]: `${w}%`, animationDelay: `${0.12 + i * 0.18}s` }} />
        </div>
      ))}
    </div>
  );
}

export function VizMig() {
  return (
    <div className="dv-lv dv-lv-mig">
      <svg viewBox="0 0 320 160" aria-hidden="true">
        <path className="arc" d="M46 118 C 90 20, 170 20, 274 50" fill="none" />
        <path className="arc late" d="M70 40 C 120 140, 200 140, 280 110" fill="none" />
        <path className="arc mid" d="M50 80 C 140 60, 180 110, 250 86" fill="none" />
        <circle className="dot" cx="46" cy="118" r="7" />
        <circle className="dot" cx="70" cy="40" r="6" />
        <circle className="dot" cx="274" cy="50" r="8" />
        <circle className="dot" cx="280" cy="110" r="6" />
        <circle className="fly" r="4"><animateMotion dur="3.2s" repeatCount="indefinite" path="M46 118 C 90 20, 170 20, 274 50" /></circle>
        <circle className="fly" r="3.5"><animateMotion dur="4s" begin="0.8s" repeatCount="indefinite" path="M70 40 C 120 140, 200 140, 280 110" /></circle>
        <circle className="fly" r="3"><animateMotion dur="3.6s" begin="1.4s" repeatCount="indefinite" path="M50 80 C 140 60, 180 110, 250 86" /></circle>
      </svg>
    </div>
  );
}

export function VizTurismo() {
  const tour = new Set([2, 5, 8, 11, 14, 16, 19, 22]);
  return (
    <div className="dv-lv dv-lv-tur">
      <div className="grid">
        {Array.from({ length: 24 }, (_, i) => <i key={i} className={tour.has(i) ? "t" : ""} style={{ animationDelay: `${(i % 8) * 0.15}s` }} />)}
      </div>
    </div>
  );
}

export function VizReloj() {
  return (
    <div className="dv-lv dv-lv-clock">
      <div className="face">
        <i className="ring birth" />
        <span>nace</span>
      </div>
      <div className="face">
        <i className="ring death" />
        <span>muere</span>
      </div>
    </div>
  );
}
