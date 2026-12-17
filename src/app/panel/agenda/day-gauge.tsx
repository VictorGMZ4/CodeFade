"use client";

import Link from "next/link";
import { useId, useSyncExternalStore } from "react";
import { arcPoint } from "@/lib/day-gauge";

export type GaugeStat = { label: string; value: string; detail: string; href: string };
type Props = {
  /** Ocupación del día (0–100); null si no hay horario. */
  percent: number | null;
  /** Avance de la jornada (0–1) para el sol; null si no es hoy o no hay horario. */
  sun: number | null;
  phrase: string;
  open: string | null;
  close: string | null;
  left: GaugeStat;
  right: GaugeStat;
};

// Preferencia de cada persona en su equipo: mostrar u ocultar el arco.
const STORAGE_KEY = "pnl-gauge-hidden";
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}
function readHidden() {
  try { return window.localStorage.getItem(STORAGE_KEY) === "1"; } catch { return false; }
}
function writeHidden(hidden: boolean) {
  try { window.localStorage.setItem(STORAGE_KEY, hidden ? "1" : "0"); } catch { /* sin almacenamiento: solo esta vez */ }
  listeners.forEach((listener) => listener());
}

const BOX = { cx: 160, cy: 156, r: 128 };
const TRACK = `M ${BOX.cx - BOX.r} ${BOX.cy} A ${BOX.r} ${BOX.r} 0 0 1 ${BOX.cx + BOX.r} ${BOX.cy}`;

/**
 * Medidor de ocupación del día: el arco se llena con la ocupación y el sol
 * marca la hora actual entre la apertura y el cierre. Abajo, ingresos y
 * próxima cita. Se puede ocultar; queda recordado en el equipo.
 */
export function DayGauge({ percent, sun, phrase, open, close, left, right }: Props) {
  const hidden = useSyncExternalStore(subscribe, readHidden, () => false);
  const gradientId = useId();
  const panelId = useId();
  const fillEnd = arcPoint((percent ?? 0) / 100, BOX);
  const sunAt = sun === null ? null : arcPoint(sun, BOX);
  const fillPath = `M ${BOX.cx - BOX.r} ${BOX.cy} A ${BOX.r} ${BOX.r} 0 0 1 ${fillEnd.x} ${fillEnd.y}`;

  return (
    <section className="pnl-arc" data-hidden={hidden ? "" : undefined} aria-label="Ocupación del día">
      <button type="button" className="pnl-arc-toggle press" aria-expanded={!hidden} aria-controls={panelId}
        onClick={() => writeHidden(!hidden)}>
        {hidden ? "Mostrar medidor" : "Ocultar medidor"}
      </button>

      {!hidden && (
        <div id={panelId} className="pnl-arc-figure">
          <p className="pnl-arc-title">Ocupación <strong className="tabular-nums">{percent === null ? "—" : `${percent} %`}</strong></p>
          <svg viewBox="0 0 320 194" role="img"
            aria-label={percent === null ? "Sin horario cargado para medir la ocupación" : `Ocupación del ${percent} %${sun !== null ? `, ${Math.round(sun * 100)} % de la jornada transcurrida` : ""}`}>
            <defs>
              <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="var(--brand)" />
                <stop offset="1" stopColor="var(--accent-ink)" />
              </linearGradient>
            </defs>
            <path d={TRACK} className="pnl-arc-track" />
            {percent !== null && percent > 0 && <path d={fillPath} className="pnl-arc-fill" stroke={`url(#${gradientId})`} />}
            {open && <text x={BOX.cx - BOX.r} y={BOX.cy + 34} className="pnl-arc-edge" textAnchor="middle">{open}</text>}
            {close && <text x={BOX.cx + BOX.r} y={BOX.cy + 34} className="pnl-arc-edge" textAnchor="middle">{close}</text>}
            {sunAt && <g className="pnl-arc-sun" transform={`translate(${sunAt.x} ${sunAt.y})`}>
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i * Math.PI) / 4;
                return <line key={i} x1={Math.cos(a) * 15} y1={Math.sin(a) * 15} x2={Math.cos(a) * 20} y2={Math.sin(a) * 20} />;
              })}
              <circle r="11" />
            </g>}
            <g className="pnl-arc-rays" transform={`translate(${BOX.cx} ${BOX.cy - 22})`} aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => {
                const a = Math.PI * (1 - i / 8);
                return <line key={i} x1={Math.cos(a) * 14} y1={-Math.sin(a) * 14} x2={Math.cos(a) * 30} y2={-Math.sin(a) * 30} />;
              })}
              <line x1="-36" y1="0" x2="36" y2="0" />
            </g>
          </svg>
          <p className="pnl-arc-phrase">{phrase}</p>
        </div>
      )}

      <div className="pnl-arc-stats">
        <Stat stat={left} />
        <Stat stat={right} align="end" />
      </div>
    </section>
  );
}

function Stat({ stat, align }: { stat: GaugeStat; align?: "end" }) {
  return (
    <Link href={stat.href} className="pnl-arc-stat press" data-align={align}>
      <span className="pnl-arc-label">{stat.label}</span>
      <span className="pnl-arc-value tabular-nums">{stat.value}</span>
      <span className="pnl-arc-detail">{stat.detail}</span>
    </Link>
  );
}
