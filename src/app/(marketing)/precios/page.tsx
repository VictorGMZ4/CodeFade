import type { Metadata } from "next";
import Link from "next/link";
import { PLAN_IDS, PLANS, TRIAL_DAYS } from "@/lib/billing";
import { MarketingIcon } from "../../_marketing/icons";
import { MonthsScope } from "../../_marketing/month-picker";
import { PLAN_CONTENT } from "../../_marketing/plan-content";
import { PlanPriceSet } from "../../_marketing/plan-price";
import { FeatureLinks, PageFaq, Points, StartCta } from "../../_marketing/sections";

export const metadata: Metadata = {
  title: "Precios",
  description: `Planes en pesos colombianos, sin comisiones ni cobros por mensaje. Prueba gratis de ${TRIAL_DAYS} días.`,
};

const INCLUDED = [
  "Reservas online ilimitadas, sin comisión por reserva.",
  "Recordatorios por WhatsApp (y por correo si el cliente lo deja), sin cobro por mensaje.",
  "Agenda del día y clientes con historial.",
  "Tu enlace de reservas con tu logo y tu portada.",
  `${TRIAL_DAYS} días de prueba con todas las funciones, en cualquier plan.`,
];

const FAQ: [string, string][] = [
  [`¿Qué pasa cuando terminan los ${TRIAL_DAYS} días gratis?`, "Tu página deja de recibir reservas nuevas hasta que actives un plan. Las citas ya hechas se respetan y no se borra nada de tu negocio."],
  ["¿Cómo pago?", "Desde «Mi plan» en tu panel, con tarjeta, PSE, Nequi o botón Bancolombia a través de Wompi. El plan se activa solo en cuanto se aprueba el pago."],
  ["¿Hay permanencia o cobros automáticos?", "No. Pagas los meses que elijas (1, 3, 6 o 12) y antes de vencer te avisamos para renovar. Si no renuevas, no se te cobra nada."],
  ["¿Puedo cambiar de plan?", "Sí. Si te quedan días pagados, se convierten por su valor al plan nuevo: no pierdes dinero al subir ni al bajar de plan."],
  ["¿Cobran comisión por reserva o por mensaje?", "No. El precio del plan incluye todas las reservas y todos los recordatorios."],
  ["¿Necesito tarjeta para la prueba gratis?", "No. Creas tu negocio con tu correo y empiezas a recibir reservas al momento."],
];

const teamText = (max: number | null) => (max === null ? "Profesionales sin límite" : max === 1 ? "1 profesional" : `Hasta ${max} profesionales`);

export default function PricingPage() {
  return (
    <main>
      <section className="lp-wrap lp-page-hero">
        <p className="lp-eyebrow"><span className="lp-eyebrow-icon"><MarketingIcon name="tag" size={18} /></span>{TRIAL_DAYS} días gratis, sin tarjeta</p>
        <h1 className="lp-display lp-display-xl">Precios claros, en pesos</h1>
        <p className="lp-lead">Elige el plan según tu equipo y lo que necesitas. Sin comisiones ni cobros por mensaje.</p>

        <MonthsScope className="lp-plans-scope">
          <ul className="lp-plans">
            {PLAN_IDS.map((id) => {
              const plan = PLANS[id];
              const content = PLAN_CONTENT[id];
              const featured = id === "EQUIPO";
              return (
                <li key={id} className={featured ? "lp-plan lp-plan-featured" : "lp-plan"}>
                  {featured && <span className="lp-plan-badge">El más elegido</span>}
                  <h2 className="lp-card-title">{plan.name}</h2>
                  <p className="lp-plan-audience">{content.audience}</p>
                  <PlanPriceSet plan={id} />
                  <p className="lp-plan-team">{teamText(plan.maxBarbers)}</p>
                  <Link href="/registro" className={featured ? "lp-pill lp-pill-volt" : "lp-pill lp-pill-outline"}>Empezar gratis</Link>
                  {content.base && <p className="lp-plan-base">{content.base}</p>}
                  <Points items={content.includes} />
                </li>
              );
            })}
          </ul>
        </MonthsScope>
      </section>

      <section aria-labelledby="incluye" className="lp-wrap lp-section">
        <div className="lp-two">
          <h2 id="incluye" className="lp-display lp-display-md">Todos los planes incluyen</h2>
          <Points items={INCLUDED} />
        </div>
      </section>

      <FeatureLinks title="Conoce cada función" />
      <PageFaq items={FAQ} />
      <StartCta />
    </main>
  );
}
