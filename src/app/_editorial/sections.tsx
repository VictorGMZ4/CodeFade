import Link from "next/link";
import { PLAN_IDS, PLANS, TRIAL_DAYS } from "@/lib/billing";
import DragGallery from "./drag-gallery";
import { FRAGMENTS } from "./fragments";
import { LaptopLayer } from "./laptop-layer";
import "./sections.css";

// Orden de la página: Inicio → Cómo funciona → Al servicio de tu negocio →
// Beneficios → Precios → Preguntas → Cierre (el inicio y el cierre están en page.tsx).

const STEPS = [
  { n: "001", title: "Compartes tu enlace.", text: "Tu página de reservas, en la bio de Instagram o en un mensaje de WhatsApp. Así de cerca." },
  { n: "002", title: "Tu cliente elige y confirma.", text: "Servicio, profesional y hora disponible. La cita queda en tu agenda, lista para atender." },
  { n: "003", title: "Le llega el recordatorio.", text: "Un WhatsApp antes de la cita, con la antelación que elijas. Tú sigues con lo tuyo." },
];

const BENEFITS = [
  { n: "01", title: "Reservas las 24 horas", text: "Tus clientes eligen servicio, profesional y hora desde tu página, también de noche y en domingo. Sin llamadas." },
  { n: "02", title: "Recordatorios por WhatsApp", text: "Un mensaje antes de cada cita, con la antelación que elijas. Menos sillas vacías por olvidos." },
  { n: "03", title: "Cada profesional con su agenda", text: "Horarios, descansos y servicios propios para cada persona de tu equipo, en un mismo lugar." },
  { n: "04", title: "Tus números a la vista", text: "Reservas, ingresos y clientes de la semana de un vistazo, para decidir con datos." },
];

const QUESTIONS = [
  ["¿Tengo que instalar algo?", "No, funciona en el navegador."],
  ["¿Mis clientes necesitan una cuenta?", "No, reservan con nombre y WhatsApp."],
  ["¿Y si dos eligen la misma hora?", "Solo uno se la lleva; se comprueba al confirmar."],
  ["¿Puedo tener varios profesionales?", "Sí, cada uno con su horario y agenda."],
  ["¿Cómo llega el recordatorio?", "Por WhatsApp, con las horas de antelación que elijas."],
];

const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

function teamLabel(maxBarbers: number | null) {
  if (maxBarbers === null) return "Profesionales ilimitados";
  return maxBarbers === 1 ? "1 profesional" : `Hasta ${maxBarbers} profesionales`;
}

function Steps() {
  return (
    <section id="como-funciona" className="ed-steps ed-section" aria-labelledby="ed-steps-title">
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
  );
}

function Service() {
  return (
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
  );
}

function Benefits() {
  return (
    <section id="beneficios" className="ed-benefits ed-section" aria-labelledby="ed-benefits-title">
      <div className="ed-wrap">
        <div className="ed-benefits-head">
          <h2 id="ed-benefits-title" className="ed-mega ed-benefits-title">Tu agenda trabaja<br />mientras atiendes</h2>
          <p className="ed-benefits-copy">Todo lo que tu negocio necesita para recibir citas, con tu propia página para compartir en Instagram. <em>Sin instalar nada.</em></p>
        </div>
        <ul className="ed-benefits-grid">
          {BENEFITS.map((benefit) => (
            <li className="ed-benefit" key={benefit.n}>
              <span className="ed-benefit-number" aria-hidden="true">{benefit.n}</span>
              <h3 className="ed-benefit-title">{benefit.title}</h3>
              <p className="ed-benefit-copy">{benefit.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="precios" className="ed-pricing ed-section" aria-labelledby="ed-pricing-title">
      <div className="ed-wrap">
        <div className="ed-pricing-head">
          <h2 id="ed-pricing-title" className="ed-kicker">Precios</h2>
          <p className="ed-pricing-lead">{TRIAL_DAYS} días gratis en cualquier plan. <em>Sin tarjeta para empezar.</em></p>
        </div>
        <ul className="ed-plans">
          {PLAN_IDS.map((id) => {
            const plan = PLANS[id];
            return (
              <li className="ed-plan" key={id} data-featured={id === "EQUIPO" || undefined}>
                <h3 className="ed-plan-name">{plan.name}</h3>
                <p className="ed-plan-price"><strong>{cop.format(plan.priceCop)}</strong><span> / mes</span></p>
                <p className="ed-plan-team">{teamLabel(plan.maxBarbers)}</p>
              </li>
            );
          })}
        </ul>
        <Link href="/precios" className="ed-pricing-link">Ver todos los detalles y descuentos <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section id="preguntas" className="ed-faq ed-section" aria-labelledby="ed-faq-title">
      <div className="ed-wrap ed-faq-layout">
        <h2 id="ed-faq-title" className="ed-kicker">Preguntas</h2>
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
  );
}

export function EditorialSections() {
  return (
    <>
      <Steps />
      <Service />
      <Benefits />
      <Pricing />
      <Questions />
    </>
  );
}
