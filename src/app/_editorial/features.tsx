import Link from "next/link";
import { FEATURE_GROUPS } from "../_marketing/features";
import type { CSSProperties } from "react";
import { FxReveal } from "./fx-reveal";
import "./features.css";

// Las mini pantallas ilustran cada grupo y son decorativas.

function BookingScreen() {
  return (
    <div className="ed-fx-screen ed-fx-booking">
      <p className="ed-fx-shop"><span className="ed-fx-logo">B</span>Barbería El Bigote</p>
      <div className="ed-fx-row"><strong>Corte + barba</strong><span>45 min · $ 45.000</span></div>
      <p className="ed-fx-label">Jueves, 12 de noviembre</p>
      <div className="ed-fx-times">
        {["9:00", "9:45", "10:30", "11:15"].map((t) => <span key={t} data-on={t === "10:30" || undefined}>{t}</span>)}
      </div>
      <span className="ed-fx-cta">Reservar</span>
    </div>
  );
}

function TeamScreen() {
  return (
    <div className="ed-fx-stack">
      <div className="ed-fx-toast">
        <span className="ed-fx-wa" />
        <p><strong>Nuevo aviso</strong>Hola Camilo, nueva reserva: Laura Ramírez, Corte + barba, jueves a las 10:30.</p>
      </div>
      <div className="ed-fx-screen ed-fx-agenda">
        <div className="ed-fx-agenda-head"><span /><span>Camilo</span><span>Andrea</span></div>
        {[
          ["10:00", "Nicolás", "Valentina"],
          ["10:30", "Laura", ""],
          ["11:00", "", "Pausa"],
        ].map(([h, a, b]) => (
          <div className="ed-fx-agenda-row" key={h}>
            <span>{h}</span>
            <span data-kind={a ? "cita" : "libre"} data-new={h === "10:30" || undefined}>{a || "Libre"}</span>
            <span data-kind={b === "Pausa" ? "pausa" : b ? "cita" : "libre"}>{b || "Libre"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricsScreen() {
  const bars = [40, 62, 48, 74, 86, 100, 30];
  return (
    <div className="ed-fx-screen ed-fx-metrics">
      <div className="ed-fx-kpis">
        <p><span>Ingresos</span><strong>$ 7,8 M</strong><small>+12 %</small></p>
        <p><span>Ocupación</span><strong>78 %</strong><small>+5 %</small></p>
      </div>
      <div className="ed-fx-bars">
        {bars.map((h, i) => <span key={i} style={{ height: `${h}%`, "--i": i } as CSSProperties} data-on={i === 5 || undefined} />)}
      </div>
    </div>
  );
}

const SCREENS = {
  "Reciba reservas": <BookingScreen />,
  "Organice su negocio": <TeamScreen />,
  "Haga crecer su negocio": <MetricsScreen />,
};

export function FeatureGroups() {
  return (
    <>
      <FxReveal />
      <ul className="ed-fx-grid">
        {FEATURE_GROUPS.map((group, index) => (
          <li className="ed-fx-card" key={group.title}>
            <div className="ed-fx-text">
              <span className="ed-fx-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="ed-fx-title">{group.title}</h3>
              <ul className="ed-fx-list">
                {group.items.map(feature => (
                  <li key={feature.slug}><Link href={`/funciones/${feature.slug}`}>{feature.name}</Link></li>
                ))}
              </ul>
            </div>
            <div className="ed-fx-tray" aria-hidden="true">{SCREENS[group.title]}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
