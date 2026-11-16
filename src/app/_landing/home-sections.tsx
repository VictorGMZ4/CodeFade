import { Bento } from "./bento";
import { Closing } from "./closing";
import { Tunnel } from "./cosmic-hero";
import { DemoBooking } from "./demo-booking";
import { ServicesDemo } from "./services-demo";
import { Steps } from "./steps";
import { Switches } from "./switches";
import { Thread } from "./thread";
import "./home-sections.css";

// Bloques de la portada (/) que van después del inicio.

const FAQ = [
  ["¿Tengo que instalar algo?", "No. AppTuServicio funciona en el navegador del celular o del computador, para ti y para tus clientes."],
  ["¿Mis clientes necesitan una cuenta?", "No. Reservan con su nombre y su WhatsApp, y reciben un enlace para ver, cambiar o cancelar la cita."],
  ["¿Y si dos eligen la misma hora?", "Solo uno se la lleva. La hora se comprueba al confirmar y al otro cliente se le pide que elija otra."],
  ["¿Puedo tener varios profesionales?", "Sí. Cada uno tiene su horario y su agenda, y el cliente elige con quién o deja que le toque el primero libre."],
  ["¿El cliente puede cambiar la hora?", "Sí, desde el enlace de su cita, hasta dos veces y con la antelación que tú definas. Al profesional le llega el aviso."],
  ["¿Y la hora del almuerzo?", "Cada día admite varias franjas, por ejemplo de 9:00 a 13:00 y de 14:00 a 19:00. En la pausa no se puede reservar."],
  ["¿Cómo llega el recordatorio?", "Por WhatsApp y, si el cliente dejó su correo, también por email. Tú decides con cuántas horas de antelación."],
  ["¿En qué países funciona?", "En cualquiera. Al crear el negocio eliges el país, y la agenda usa su hora, su moneda y su prefijo telefónico."],
];

/** La demo «Pruébalo como tu cliente». */
export function HeroDemo() {
  return (
    <div className="lp-hero-stage lp-rise">
      <div className="lp-hero-note">
        <p className="lp-display lp-display-sm">Pruébalo como tu cliente</p>
        <p>Elige servicio, profesional y hora. Nada se guarda: es la reserva de un negocio de ejemplo.</p>
      </div>
      <DemoBooking />
    </div>
  );
}

/** Etiqueta numerada encima de cada título, en letra monoespaciada como el inicio. */
function Kicker({ n, children }: { n: string; children: string }) {
  return (
    <p className="lp-kicker" data-reveal>
      <span>{n}</span>
      {children}
    </p>
  );
}

/** Todo lo que va después del inicio: cada sección es un panel de vidrio dentro del túnel. */
export function HomeSections() {
  return (
    <>
      <section aria-labelledby="servicios" className="lp-stop lp-joint">
        <Thread tone="dark" />
        <div className="lp-wrap">
          <div className="lp-panel lp-two">
            <div data-reveal>
              <Kicker n="01">Tus servicios</Kicker>
              <h2 id="servicios" className="lp-display lp-display-md lp-chrome">Escribes y se reserva</h2>
              <p className="lp-lead">
                Escribe tus servicios con su duración y su precio. Tu página de reservas queda lista al instante, con tu
                nombre y tus horarios.
              </p>
            </div>
            <div className="lp-card-dark" data-reveal>
              <ServicesDemo />
            </div>
          </div>
        </div>
      </section>
      <section aria-labelledby="como" className="lp-stop lp-joint">
        <Thread tone="dark" />
        <div className="lp-wrap">
          <div className="lp-panel">
            <Kicker n="02">Paso a paso</Kicker>
            <h2 id="como" className="lp-display lp-display-md lp-chrome" data-reveal>Así funciona</h2>
            <Steps />
          </div>
        </div>
      </section>
      <section aria-labelledby="todo" className="lp-stop lp-joint">
        <Thread tone="dark" />
        <div className="lp-wrap">
          <div className="lp-panel">
            <Kicker n="03">Tu panel</Kicker>
            <h2 id="todo" className="lp-display lp-display-md lp-chrome" data-reveal>Todo en un solo lugar</h2>
            <p className="lp-lead" data-reveal>Así se ve AppTuServicio dentro de tu negocio: todo incluido, sin complementos.</p>
            <Bento />
          </div>
        </div>
      </section>
      <section aria-labelledby="funciones" className="lp-stop lp-joint lp-orbits">
        <Thread tone="dark" />
        <div className="lp-wrap">
          <div className="lp-panel">
            <Kicker n="04">Automático</Kicker>
            <h2 id="funciones" className="lp-display lp-display-lg lp-chrome" data-reveal>
              Tu agenda trabaja sola
            </h2>
            <p className="lp-lead lp-on-dark" data-reveal>Enciende cada función y mira qué cambia para tu negocio.</p>
            <Switches />
          </div>
        </div>
      </section>
      <Faq />
      <End />
    </>
  );
}

/** Cierre: la portada vuelve al espacio, con el túnel invertido y el pie oscuro debajo. */
function End() {
  return (
    <section aria-labelledby="empieza" className="lp-end lp-joint">
      <div className="lp-end-sky" aria-hidden>
        <span className="lp-cosmos-stars" />
        <span className="lp-cosmos-stars lp-cosmos-stars-far" />
        <span className="lp-end-glow" />
        <Tunnel className="lp-end-tunnel" />
      </div>
      <Thread tone="dark" />
      <div className="lp-wrap lp-end-in">
        <Kicker n="06">Tu turno</Kicker>
        <h2 id="empieza" className="lp-display lp-display-xl lp-chrome" data-reveal>Empieza hoy</h2>
        <Closing />
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section aria-labelledby="preguntas" className="lp-stop lp-joint">
      <Thread tone="dark" />
      <div className="lp-wrap">
      <div className="lp-panel lp-faq">
      <div className="lp-faq-head">
        <Kicker n="05">Dudas</Kicker>
        <h2 id="preguntas" className="lp-display lp-display-md lp-chrome" data-reveal>Preguntas frecuentes</h2>
      </div>
      <div className="lp-faq-list">
        {FAQ.map(([q, a]) => (
          <details key={q} name="faq" className="lp-tile" data-reveal>
            <summary>
              {q}
              <span className="lp-plus" aria-hidden />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      </div>
      </div>
    </section>
  );
}
