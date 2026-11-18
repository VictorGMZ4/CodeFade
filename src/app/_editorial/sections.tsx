import DragGallery from "./drag-gallery";
import { FRAGMENTS, MetricsFragment, ReminderFragment } from "./fragments";
import { LaptopLayer } from "./laptop-layer";
import "./sections.css";

const STEPS = [
  { n: "001", title: "Compartes tu enlace.", text: "Tu página de reservas, en la bio de Instagram o en un mensaje de WhatsApp. Así de cerca." },
  { n: "002", title: "Tu cliente elige y confirma.", text: "Servicio, profesional y hora disponible. La cita queda en tu agenda, lista para atender." },
  { n: "003", title: "Le llega el recordatorio.", text: "Un WhatsApp antes de la cita, con la antelación que elijas. Tú sigues con lo tuyo." },
];

const QUESTIONS = [
  ["¿Tengo que instalar algo?", "No, funciona en el navegador."],
  ["¿Mis clientes necesitan una cuenta?", "No, reservan con nombre y WhatsApp."],
  ["¿Y si dos eligen la misma hora?", "Solo uno se la lleva; se comprueba al confirmar."],
  ["¿Puedo tener varios profesionales?", "Sí, cada uno con su horario y agenda."],
  ["¿Cómo llega el recordatorio?", "Por WhatsApp, con las horas de antelación que elijas."],
];

export function EditorialSections() {
  return (
    <>
      <section className="ed-service ed-section" aria-labelledby="ed-service-title">
        <div className="ed-wrap ed-service-intro">
          <div className="ed-service-copy">
            <h2 id="ed-service-title" className="ed-mega ed-service-title" data-slide>AL SERVICIO<br />DE TU NEGOCIO</h2>
            <p className="ed-service-note">Menos pendientes. Más tiempo para hacer lo tuyo.</p>
          </div>
          <div className="ed-service-device"><LaptopLayer /></div>
        </div>
        <DragGallery items={FRAGMENTS} />
      </section>

      <section id="manifiesto" className="ed-manifesto ed-section" data-glass-stage="manifesto" aria-label="Manifiesto">
        <div className="ed-wrap ed-manifesto-layout">
          <p className="ed-manifesto-statement" data-glass-text>TU AGENDA — LLENA, ORDENADA Y SIN LLAMADAS — TRABAJA MIENTRAS TÚ ATIENDES: TUS CLIENTES ELIGEN SERVICIO, PROFESIONAL Y HORA, Y A TI TE LLEGA TODO LISTO.</p>
          <div className="ed-manifesto-reminder"><ReminderFragment /></div>
          <div className="ed-manifesto-metrics"><MetricsFragment /></div>
          <p className="ed-manifesto-copy">Reservas online las 24 horas, recordatorios por WhatsApp, cada profesional con su agenda y tu propia página para compartir en Instagram. Sin instalar nada.</p>
        </div>
      </section>

      <section className="ed-steps ed-section" aria-labelledby="ed-steps-title">
        <div className="ed-wrap">
          <h2 id="ed-steps-title" className="ed-kicker">Así funciona</h2>
          <ol className="ed-steps-list">
            {STEPS.map((step) => (
              <li className="ed-step" key={step.n}>
                <span className="ed-step-number" aria-hidden="true">{step.n}</span>
                <h3 className="ed-step-title">{step.title}</h3>
                <p className="ed-step-copy">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="preguntas" className="ed-faq ed-section" aria-labelledby="ed-faq-title">
        <div className="ed-wrap ed-faq-layout">
          <h2 id="ed-faq-title" className="ed-kicker">PREGUNTAS</h2>
          <div className="ed-faq-list">
            {QUESTIONS.map(([question, answer]) => (
              <details className="ed-faq-item" name="faq" key={question}>
                <summary><span>{question}</span><span className="ed-faq-sign" aria-hidden="true">+</span></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
