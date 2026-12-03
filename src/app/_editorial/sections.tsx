import Link from "next/link";
import { PLAN_IDS, PLANS, TRIAL_DAYS } from "@/lib/billing";
import DragGallery from "./drag-gallery";
import { MonthsScope } from "../_marketing/month-picker";
import { PLAN_CONTENT } from "../_marketing/plan-content";
import { PlanPriceSet } from "../_marketing/plan-price";
import { FeatureGroups } from "./features";
import { FRAGMENTS } from "./fragments";
import { LaptopDevice } from "./laptop-device";
import "./sections.css";

// Orden de la página: Inicio → Cómo funciona → Al servicio de tu negocio →
// Beneficios → Precios → Preguntas → Cierre (el inicio y el cierre están en page.tsx).

const STEPS = [
  { n: "001", title: "Comparta su enlace.", text: "En Instagram, WhatsApp o Google." },
  { n: "002", title: "Su cliente reserva.", text: "Elige servicio, profesional y hora. Queda en su agenda." },
  { n: "003", title: "Le llega el recordatorio.", text: "Por WhatsApp o correo, con enlace para cambiar o cancelar." },
];

const QUESTIONS = [
  ["¿Necesito instalar algo?", "No. Funciona en el navegador del celular o del computador."],
  ["¿Mis clientes deben crear una cuenta?", "No. Reservan con su nombre y su WhatsApp."],
  ["¿Y si dos clientes eligen la misma hora?", "Solo una reserva queda: se verifica al confirmar."],
  ["¿Puedo tener varios profesionales?", "Sí, cada uno con su horario y su agenda, según el plan."],
  ["¿Cómo llegan los recordatorios?", "Por WhatsApp o correo, con la anticipación que usted elija."],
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
          <p className="ed-service-note">Agenda, clientes y cifras en un solo panel.</p>
        </div>
        <div className="ed-service-device"><LaptopDevice /></div>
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
          <p className="ed-benefits-copy">Todo en un solo lugar. <em>Sin instalar nada.</em> Algunas funciones dependen del plan.</p>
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
          <p className="ed-pricing-lead">{TRIAL_DAYS} días gratis. <em>Sin tarjeta.</em></p>
        </div>
        <MonthsScope className="ed-pricing-scope">
          <ul className="ed-plans">
            {PLAN_IDS.map((id) => {
              const plan = PLANS[id];
              const content = PLAN_CONTENT[id];
              return (
                <li className="ed-plan" key={id} data-featured={id === "EQUIPO" || undefined}>
                  <h3 className="ed-plan-name">{plan.name}</h3>
                  <p className="ed-plan-audience">{content.audience}</p>
                  <PlanPriceSet plan={id} />
                  <p className="ed-plan-team">{teamLabel(plan.maxBarbers)}</p>
                  {content.base && <p className="ed-plan-base">{content.base}</p>}
                  <ul className="ed-plan-list">{content.includes.map((item) => <li key={item}>{item}</li>)}</ul>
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
