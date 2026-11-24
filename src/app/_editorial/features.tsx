import type { CSSProperties, ReactNode } from "react";
import { FxReveal } from "./fx-reveal";
import "./features.css";

// Funciones de la app en cuatro grupos (sección «Beneficios»). Cada tarjeta
// lleva la lista de lo que la app hace hoy y una mini pantalla de ejemplo.
// Las mini pantallas son decorativas: la información está en las listas.

type Group = { n: string; title: string; items: string[]; screen: ReactNode };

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

function ClientScreen() {
  return (
    <div className="ed-fx-stack">
      <div className="ed-fx-screen ed-fx-client">
        <div className="ed-fx-client-head">
          <span className="ed-fx-avatar">LR</span>
          <p><strong>Laura Ramírez</strong><span>8 visitas · última hoy</span></p>
        </div>
        <p className="ed-fx-note">Nota: prefiere degradado bajo y barba corta.</p>
        <ul className="ed-fx-history">
          <li><span>12 nov</span>Corte + barba</li>
          <li><span>15 oct</span>Corte clásico</li>
        </ul>
      </div>
      <div className="ed-fx-toast">
        <span className="ed-fx-wa" />
        <p><strong>Recordatorio</strong>Hola Laura, te recordamos tu cita el jueves a las 10:30.</p>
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

const GROUPS: Group[] = [
  {
    n: "01",
    title: "Reservas en línea",
    items: ["Página de reservas abierta 24/7", "Enlace para Instagram, WhatsApp y Google", "Galería de sus mejores trabajos", "El cliente reprograma o cancela solo"],
    screen: <BookingScreen />,
  },
  {
    n: "02",
    title: "Agenda y equipo",
    items: ["Agenda del día por profesional", "Horarios, pausas y ausencias", "Citas a mano para quien llama o llega", "Aviso por WhatsApp de cada reserva"],
    screen: <TeamScreen />,
  },
  {
    n: "03",
    title: "Clientes y recordatorios",
    items: ["Ficha con el historial de citas", "Notas y preferencias de cada cliente", "Recordatorios por WhatsApp y correo", "Enlace para confirmar o cambiar la cita"],
    screen: <ClientScreen />,
  },
  {
    n: "04",
    title: "Métricas del negocio",
    items: ["Ingresos realizados y previstos", "Ocupación y clientes nuevos", "Comparación con el periodo anterior", "Filtro por profesional"],
    screen: <MetricsScreen />,
  },
];

export function FeatureGroups() {
  return (
    <>
    <FxReveal />
    <ul className="ed-fx-grid">
      {GROUPS.map((group) => (
        <li className="ed-fx-card" key={group.n}>
          <div className="ed-fx-text">
            <span className="ed-fx-number" aria-hidden="true">{group.n}</span>
            <h3 className="ed-fx-title">{group.title}</h3>
            <ul className="ed-fx-list">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div className="ed-fx-tray" aria-hidden="true">{group.screen}</div>
        </li>
      ))}
    </ul>
    </>
  );
}
