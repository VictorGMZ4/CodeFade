// Pantallas de la app dentro de los aparatos de la portada (sin 3D). Son HTML
// decorativo con datos de ejemplo: la reserva que ve el cliente en el celular
// y la agenda del día que ve el dueño en el panel. Todos los tamaños van en
// cqw (ancho del aparato) para que escalen con él; los estilos están en
// devices.css.

const TIMES = ["9:00", "9:45", "10:30", "11:15", "12:00", "12:45"];

/** Página de reservas del negocio en el celular, con la hora elegida y la confirmación. */
export function BookingPhoneScreen() {
  return (
    <div className="ed-dev-phone-screen">
      <div className="ed-dev-status"><span>9:41</span><span className="ed-dev-island" /><span>•••</span></div>
      <div className="ed-dev-shop"><span className="ed-dev-logo">B</span><b>Barbería El Bigote</b></div>
      <p className="ed-dev-kicker">Elige tu hora</p>
      <div className="ed-dev-service"><b>Corte + barba</b><span>Camilo · 45 min · $ 45.000</span></div>
      <p className="ed-dev-date">Jueves</p>
      <div className="ed-dev-times">
        {TIMES.map((t) => <span key={t} data-on={t === "10:30" || undefined}>{t}</span>)}
      </div>
      <span className="ed-dev-cta">Reservar</span>
      <div className="ed-dev-toast">
        <span className="ed-dev-check">✓</span>
        <p><b>¡Reserva confirmada!</b>Jueves 10:30 con Camilo. Te llega por WhatsApp.</p>
      </div>
    </div>
  );
}

type Slot = { time: string; camilo?: [string, string, "done" | "booked" | "new"]; andrea?: [string, string, "done" | "booked" | "new"] };

const SLOTS: Slot[] = [
  { time: "9:00", camilo: ["Mateo Rojas", "Corte clásico", "done"], andrea: ["Sofía Gómez", "Manicure", "done"] },
  { time: "10:00", camilo: ["Nicolás Díaz", "Diseño de barba", "booked"], andrea: ["Valentina Cruz", "Cejas", "booked"] },
  { time: "10:30", camilo: ["Laura Ramírez", "Corte + barba", "new"] },
  { time: "11:30", andrea: ["Mariana López", "Uñas en gel", "booked"] },
  { time: "12:00", camilo: ["Juan Pérez", "Corte + barba", "booked"] },
];

const STATUS = { done: "Atendida", booked: "Reservada", new: "Nueva" } as const;

function Booking({ cell }: { cell?: Slot["camilo"] }) {
  if (!cell) return <span className="ed-dev-free">Libre</span>;
  const [name, service, kind] = cell;
  return (
    <span className="ed-dev-appt" data-kind={kind}>
      <b>{name}</b>
      <span>{service}</span>
      <i>{STATUS[kind]}</i>
    </span>
  );
}

/** Agenda del día en el panel del dueño, con la reserva nueva y su aviso. */
export function PanelAgendaScreen() {
  return (
    <div className="ed-dev-panel">
      <div className="ed-dev-panel-bar">
        <span className="ed-dev-logo">B</span>
        <b>Barbería El Bigote</b>
        <nav><span data-on>Agenda</span><span>Clientes</span><span>Métricas</span><span>Equipo</span></nav>
        <span className="ed-dev-bell">Avisos<i>1</i></span>
      </div>
      <div className="ed-dev-panel-body">
        <section className="ed-dev-agenda">
          <div className="ed-dev-agenda-head">
            <p><b>Hoy</b> · jueves</p>
            <span>7 citas · $ 285.000 previstos</span>
          </div>
          <div className="ed-dev-agenda-grid">
            <span /><b>Camilo</b><b>Andrea</b>
            {SLOTS.map((s) => (
              <div key={s.time} className="ed-dev-agenda-row">
                <span className="ed-dev-time">{s.time}</span>
                <Booking cell={s.camilo} />
                <Booking cell={s.andrea} />
              </div>
            ))}
          </div>
        </section>
        <aside className="ed-dev-side">
          <p className="ed-dev-side-head">Avisos</p>
          <div className="ed-dev-notice" data-new>
            <span className="ed-dev-dot" />
            <p><b>Nueva reserva</b>Laura Ramírez · Corte + barba · 10:30<small>ahora</small></p>
          </div>
          <div className="ed-dev-notice">
            <span className="ed-dev-dot ed-dev-dot-wa" />
            <p><b>Recordatorio enviado</b>WhatsApp a Nicolás Díaz · 10:00<small>hace 1 h</small></p>
          </div>
          <div className="ed-dev-kpis">
            <p><span>Ocupación</span><b>78 %</b></p>
            <p><span>Ingresos hoy</span><b>$ 120.000</b></p>
          </div>
        </aside>
      </div>
    </div>
  );
}
