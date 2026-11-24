import type { GalleryItem } from "./drag-gallery";

export function AgendaFragment() {
  return (
    <div className="ed-frag ed-frag-agenda">
      <header className="ed-frag-heading"><span>Agenda del día</span><span>JUE / 12</span></header>
      <p className="ed-frag-title">Todo a su hora.</p>
      <div className="ed-agenda-grid" role="table" aria-label="Citas de Camilo y Andrea">
        <div className="ed-agenda-row ed-agenda-professionals" role="row">
          <span role="columnheader">Hora</span><span role="columnheader">Camilo</span><span role="columnheader">Andrea</span>
        </div>
        {[
          ["9:00", "Mateo", "Corte clásico", "Sofía", "Manicure"],
          ["10:00", "Nicolás", "Diseño de barba", "Valentina", "Cejas"],
          ["11:00", "Juan", "Corte + barba", "Mariana", "Uñas en gel"],
          ["12:00", "", "Disponible", "Lucía", "Pestañas"],
          ["13:00", "", "Almuerzo", "", "Almuerzo"],
        ].map(([hour, first, firstService, second, secondService]) => (
          <div className="ed-agenda-row" role="row" key={hour}>
            <span className="ed-agenda-time" role="rowheader">{hour}</span>
            <div role="cell" className={first ? "ed-agenda-booking" : "ed-agenda-empty"}>
              {first && <strong>{first}</strong>}<span>{firstService}</span>
            </div>
            <div role="cell" className={second ? "ed-agenda-booking" : "ed-agenda-empty"}>
              {second && <strong>{second}</strong>}<span>{secondService}</span>
            </div>
          </div>
        ))}
      </div>
      <p className="ed-frag-footnote">Dos profesionales. Un mismo lugar.</p>
    </div>
  );
}

export function BookingFragment() {
  return (
    <div className="ed-frag ed-frag-booking">
      <div className="ed-phone">
        <div className="ed-phone-status" aria-hidden="true"><span>9:41</span><span>••• ▰</span></div>
        <header className="ed-frag-heading">Reserva en el celular</header>
        <p className="ed-phone-brand">Tu próximo<br />buen corte.</p>
        <div className="ed-phone-service"><strong>Corte + barba</strong><span>Camilo · 45 min · $ 45.000</span></div>
        <p className="ed-phone-date">Jueves, 12 de noviembre</p>
        <div className="ed-phone-times" aria-label="Horarios de ejemplo">
          {["9:00", "9:45", "10:30", "11:15", "12:00", "12:45"].map((hour) => (
            <span key={hour} className={hour === "10:30" ? "ed-phone-time ed-phone-time--active" : "ed-phone-time"}>
              {hour}{hour === "10:30" && <span className="ed-sr-only">, seleccionada</span>}
            </span>
          ))}
        </div>
        {/* Es una muestra visual, sin controles de reserva reales. */}
        <span className="ed-phone-reserve">Reservar <span aria-hidden="true">↗</span></span>
        <span className="ed-phone-home" aria-hidden="true" />
      </div>
    </div>
  );
}

export function ReminderFragment() {
  return (
    <div className="ed-frag ed-frag-reminder">
      <header className="ed-frag-heading"><span>Recordatorio por WhatsApp</span><span aria-hidden="true">↗</span></header>
      <div className="ed-message">
        <p>Hola, Laura, te recordamos tu cita en Barbería El Bigote el jueves 12 de noviembre a las 10:30. Gestiónala aquí: apptuservicio.vercel.app/cita/…</p>
        <span className="ed-message-time">10:30 <span aria-label="Entregado">✓✓</span></span>
      </div>
      <p className="ed-frag-footnote">Un mensaje. Una cita presente.</p>
    </div>
  );
}

export function MetricsFragment() {
  const days = [
    { day: "L", label: "Lunes", value: 24 },
    { day: "M", label: "Martes", value: 31 },
    { day: "X", label: "Miércoles", value: 26 },
    { day: "J", label: "Jueves", value: 35 },
    { day: "V", label: "Viernes", value: 39 },
    { day: "S", label: "Sábado", value: 43 },
    { day: "D", label: "Domingo", value: 16 },
  ];
  return (
    <div className="ed-frag ed-frag-metrics">
      <header className="ed-frag-heading"><span>Métricas</span><span>ESTA SEMANA</span></header>
      <p className="ed-frag-title">Su negocio,<br />en cifras.</p>
      <dl className="ed-metrics-values">
        <div><dt>Reservas</dt><dd>214</dd></div>
        <div><dt>Ingresos</dt><dd>$ 7.840.000</dd></div>
        <div><dt>Ocupación</dt><dd>78 %</dd></div>
      </dl>
      <div className="ed-metrics-chart" role="img" aria-label={`Reservas por día: ${days.map(({ label, value }) => `${label}, ${value}`).join("; ")}.`}>
        {days.map(({ day, value }) => (
          <div className="ed-metrics-day" key={day} aria-hidden="true">
            <div className="ed-metrics-bar-track"><span className={day === "J" ? "ed-metrics-bar ed-metrics-bar--active" : "ed-metrics-bar"} style={{ height: `${(value / 43) * 100}%` }} /></div>
            <span>{day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClientsFragment() {
  return (
    <div className="ed-frag ed-frag-clients">
      <header className="ed-frag-heading"><span>Clientes</span><span>04 / RECIENTES</span></header>
      <p className="ed-frag-title">Historial de cada cliente.</p>
      <ul className="ed-clients-list">
        {[
          ["LR", "Laura Ramírez", "Hoy"],
          ["SM", "Santiago Mora", "Ayer"],
          ["VC", "Valentina Cruz", "10 nov"],
          ["JP", "Juan Pérez", "8 nov"],
        ].map(([initials, name, date]) => (
          <li key={initials}>
            <span className="ed-client-avatar" aria-hidden="true">{initials}</span>
            <span className="ed-client-name">{name}<small>Última visita</small></span>
            <span className="ed-client-date">{date}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const FRAGMENTS: GalleryItem[] = [
  { n: "001", title: "Agenda del día", size: "lg", align: "top", content: <AgendaFragment /> },
  { n: "002", title: "Reserva en el celular", size: "sm", align: "bottom", content: <BookingFragment /> },
  { n: "003", title: "Recordatorio por WhatsApp", size: "md", align: "middle", content: <ReminderFragment /> },
  { n: "004", title: "Métricas", size: "lg", align: "top", content: <MetricsFragment /> },
  { n: "005", title: "Clientes", size: "md", align: "bottom", content: <ClientsFragment /> },
];
