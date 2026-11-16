import Link from "next/link";
import "./cosmic-hero.css";

// Inicio de la portada: fondo de espacio con un túnel
// de líneas, titular cromado y un celular con la reserva detrás del titular.
// Todo es SVG y CSS; el fondo y el celular son decorativos (aria-hidden).

const CX = 600;
const RINGS = 9;
const SPOKES = 24;

// Anillos del túnel: anchos arriba (el horizonte) y cada vez más estrechos y
// juntos hacia la garganta, abajo.
const rings = Array.from({ length: RINGS }, (_, n) => {
  const t = n / (RINGS - 1);
  const rx = 70 + 640 * (1 - t) ** 2.2;
  return { cy: 330 + 330 * t ** 1.25, rx, ry: rx * 0.17 };
});

// Líneas que bajan por el túnel, uniendo el mismo ángulo de cada anillo.
const spokes = Array.from({ length: SPOKES }, (_, n) => {
  const a = (n / SPOKES) * Math.PI * 2;
  return rings
    .map(({ cy, rx, ry }) => `${(CX + rx * Math.cos(a)).toFixed(1)},${(cy + ry * Math.sin(a)).toFixed(1)}`)
    .join(" ");
});

/** Túnel de anillos y rayos. También lo reutiliza el cierre de la portada. */
export function Tunnel({ className = "" }: { className?: string }) {
  return (
    <svg className={`lp-cosmos-tunnel ${className}`.trim()} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g className="lp-cosmos-rings">
        {[1.7, 1.35].map((k) => (
          <ellipse key={k} cx={CX} cy={330} rx={640 * k} ry={110 * k} />
        ))}
        {rings.map(({ cy, rx, ry }) => <ellipse key={cy} cx={CX} cy={cy} rx={rx} ry={ry} />)}
      </g>
      <g className="lp-cosmos-spokes">
        {spokes.map((points) => <polyline key={points} points={points} />)}
      </g>
      <g className="lp-cosmos-flow">
        {spokes.map((points) => <polyline key={points} points={points} />)}
      </g>
      {/* Anillos de luz que caen por el túnel hacia la garganta */}
      <g className="lp-cosmos-pulse">
        {[0, 1, 2].map((n) => (
          <ellipse key={n} cx={CX} cy={330} rx={640} ry={110} style={{ animationDelay: `${n * -1.6}s` }} />
        ))}
      </g>
    </svg>
  );
}

function Phone() {
  return (
    <div className="lp-cosmos-phone">
      <div className="lp-cosmos-screen">
        <span className="lp-cosmos-shop"><i>B</i>Barbería El Bigote</span>
        <span className="lp-cosmos-service"><b>Corte + barba</b><small>50 min · $ 40.000</small></span>
        <span className="lp-cosmos-day">Jueves 13</span>
        <span className="lp-cosmos-hours">
          <i>9:00</i><i className="is-on">10:30</i><i>11:15</i><i>14:00</i><i>15:30</i><i>17:00</i>
        </span>
        <span className="lp-cosmos-book">Reservar</span>
      </div>
    </div>
  );
}

export function CosmicHero() {
  return (
    <section className="lp-cosmos" aria-labelledby="inicio">
      <div className="lp-cosmos-sky" aria-hidden>
        <span className="lp-cosmos-stars" />
        <span className="lp-cosmos-stars lp-cosmos-stars-far" />
        <span className="lp-cosmos-horizon" />
        <span className="lp-cosmos-rim" />
        <Tunnel />
        <span className="lp-cosmos-beam" />
        <Phone />
      </div>

      <div className="lp-cosmos-main">
        <p className="lp-cosmos-side lp-cosmos-left">Barberías<br />y salones</p>
        <h1 id="inicio" className="lp-cosmos-title">
          <span className="lp-mask"><span>Tus clientes</span></span>{" "}
          <span className="lp-mask"><span>reservan solos</span></span>
        </h1>
        <p className="lp-cosmos-side lp-cosmos-right">Online<br />24·7.</p>
      </div>

      <div className="lp-cosmos-foot lp-rise">
        <div className="lp-cosmos-actions">
          <Link href="#como" className="lp-cosmos-btn">Ver cómo funciona</Link>
          <Link href="/registro" className="lp-cosmos-btn lp-cosmos-btn-light">Crear mi negocio gratis</Link>
        </div>
        <p className="lp-cosmos-note">
          Agenda online para barberías, peluquerías, uñas, estética y spa. Tu cliente elige servicio, profesional y
          hora desde el celular, y a ti te llega ordenado.
        </p>
      </div>
    </section>
  );
}
