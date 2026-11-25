import Link from "next/link";
import { PLAN_IDS, PLANS, TRIAL_DAYS } from "@/lib/billing";
import DragGallery from "./drag-gallery";
import { MonthsScope } from "../_marketing/month-picker";
import { PlanPriceSet } from "../_marketing/plan-price";
import { FeatureGroups } from "./features";
import { FRAGMENTS } from "./fragments";
import { LaptopLayer } from "./laptop-layer";
import "./sections.css";

// Orden de la página: Inicio → Cómo funciona → Al servicio de tu negocio →
// Beneficios → Precios → Preguntas → Cierre (el inicio y el cierre están en page.tsx).

const STEPS = [
  { n: "001", title: "Comparta su enlace.", text: "Su página de reservas, lista para la biografía de Instagram, WhatsApp o Google." },
  { n: "002", title: "El cliente elige y confirma.", text: "Selecciona el servicio, el profesional y un horario disponible. La cita queda registrada en su agenda al instante." },
  { n: "003", title: "Recordatorio automático.", text: "Antes de la cita, el cliente recibe un aviso por WhatsApp o correo, con la anticipación que usted defina, y un enlace para reprogramar o cancelar." },
];

const QUESTIONS = [
  ["¿Necesito instalar algo?", "No. Funciona desde el navegador, en el celular o el computador."],
  ["¿Mis clientes deben crear una cuenta?", "No. Reservan con su nombre y su número de WhatsApp."],
  ["¿Qué ocurre si dos clientes eligen la misma hora?", "El sistema verifica la disponibilidad al confirmar, y solo una reserva queda registrada."],
  ["¿Puedo gestionar varios profesionales?", "Sí, cada uno con su propio horario y agenda, según el plan."],
  ["¿Cómo se envían los recordatorios?", "Por WhatsApp, y también por correo si el cliente lo dejó, con la anticipación que usted configure."],
  ["¿Cuánto dura la prueba?", `${TRIAL_DAYS} días en cualquier plan, sin tarjeta.`],
];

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
          <h2 id="ed-service-title" className="ed-mega ed-service-title" data-slide>AL SERVICIO<br />DE SU NEGOCIO</h2>
          <p className="ed-service-note">Menos tareas administrativas, más tiempo para sus clientes.</p>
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
          <h2 id="ed-benefits-title" className="ed-mega ed-benefits-title">Una agenda que<br />trabaja por usted</h2>
          <p className="ed-benefits-copy">Todo lo necesario para recibir citas en línea, con una página propia para compartir. <em>Sin instalaciones.</em></p>
        </div>
        <FeatureGroups />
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
          <p className="ed-pricing-lead">{TRIAL_DAYS} días de prueba gratuita en cualquier plan. <em>No se requiere tarjeta.</em></p>
        </div>
        <MonthsScope className="ed-pricing-scope">
          <ul className="ed-plans">
            {PLAN_IDS.map((id) => {
              const plan = PLANS[id];
              return (
                <li className="ed-plan" key={id} data-featured={id === "EQUIPO" || undefined}>
                  <h3 className="ed-plan-name">{plan.name}</h3>
                  <PlanPriceSet plan={id} />
                  <p className="ed-plan-team">{teamLabel(plan.maxBarbers)}</p>
                </li>
              );
            })}
          </ul>
        </MonthsScope>
        <Link href="/precios" className="ed-pricing-link">Ver detalles de planes y descuentos <span aria-hidden="true">→</span></Link>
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
