import { Bento } from "./bento";
import { Closing } from "./closing";
import { DemoBooking } from "./demo-booking";
import { ServicesDemo } from "./services-demo";
import { Steps } from "./steps";
import { Switches } from "./switches";

// Bloques de la portada compartidos por la portada (/) y la prueba de diseño
// del inicio (/prueba-inicio), para que ambas tengan la misma estructura.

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

/** Todo lo que va después del inicio: servicios, pasos, bento, funciones, preguntas y cierre. */
export function HomeSections() {
  return (
    <>
      <section aria-labelledby="servicios" className="lp-band-light">
        <div className="lp-wrap lp-two">
          <div data-reveal>
            <h2 id="servicios" className="lp-display lp-display-md">Escribes y se reserva</h2>
            <p className="lp-lead">
              Escribe tus servicios con su duración y su precio. Tu página de reservas queda lista al instante, con tu
              nombre y tus horarios.
            </p>
          </div>
          <div className="lp-card-dark" data-reveal>
            <ServicesDemo />
          </div>
        </div>
      </section>
      <section aria-labelledby="como" className="lp-wrap lp-section">
        <h2 id="como" className="lp-display lp-display-md" data-reveal>Así funciona</h2>
        <Steps />
      </section>
      <section aria-labelledby="todo" className="lp-band-light">
        <div className="lp-wrap">
          <h2 id="todo" className="lp-display lp-display-md" data-reveal>Todo en un solo lugar</h2>
          <p className="lp-lead" data-reveal>Así se ve AppTuServicio dentro de tu negocio: todo incluido, sin complementos.</p>
          <Bento />
        </div>
      </section>
      <section aria-labelledby="funciones" className="lp-band-dark">
        <div className="lp-wrap">
          <h2 id="funciones" className="lp-display lp-display-lg lp-volt-text" data-reveal>
            Tu agenda trabaja sola
          </h2>
          <p className="lp-lead lp-on-dark" data-reveal>Enciende cada función y mira qué cambia para tu negocio.</p>
        </div>
        <Switches />
      </section>
      <Faq />
      <section aria-labelledby="empieza" className="lp-wrap lp-section">
        <div className="lp-card-cta">
          <h2 id="empieza" className="lp-display lp-display-lg lp-volt-text" data-reveal>Empieza hoy</h2>
          <Closing />
        </div>
      </section>
    </>
  );
}

function Faq() {
  return (
    <section aria-labelledby="preguntas" className="lp-wrap lp-section lp-faq">
      <h2 id="preguntas" className="lp-display lp-display-md lp-faq-head" data-reveal>Preguntas frecuentes</h2>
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
    </section>
  );
}
