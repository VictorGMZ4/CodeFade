import type { Metadata } from "next";
import Link from "next/link";
import { MONTH_OPTIONS, PLAN_IDS, PLANS, TRIAL_DAYS, VOLUME_DISCOUNT, type PlanId } from "@/lib/billing";
import { MarketingIcon } from "../../_marketing/icons";
import { MonthsScope } from "../../_marketing/month-picker";
import { COMPARISON_ROWS } from "../../_marketing/plan-comparison";
import { PLAN_CONTENT } from "../../_marketing/plan-content";
import { PlanSeatsPrice } from "../../_marketing/plan-seats-price";
import { PageFaq, Points, StartCta } from "../../_marketing/sections";

export const metadata: Metadata = {
  title: "Precios",
  description: `Planes en pesos colombianos, sin comisiones ni cobros por mensaje. Prueba gratis de ${TRIAL_DAYS} días.`,
};

const FAQ: [string, string][] = [
  ["¿Necesito instalar algo?", "Puede usar AppTuServicio desde el navegador de su celular o computador."],
  ["¿Mis clientes deben crear una cuenta?", "No. Reservan con su nombre y su WhatsApp."],
  ["¿Qué pasa si dos clientes eligen la misma hora?", "Al confirmar se verifica la disponibilidad. Solo uno puede reservar esa hora con el mismo profesional."],
  ["¿Puedo tener varios profesionales?", "Sí. En Básico (hasta 6), Equipo (hasta 15) y Pro (hasta 20), cada profesional tiene su horario y su agenda. Usted elige cuántos paga: cada plan incluye 2 y cada profesional adicional suma un valor fijo al mes."],
  ["¿Cómo llegan los recordatorios?", "Por WhatsApp y, si el cliente dejó su correo, también por email. Usted elige con cuánta anticipación se envían."],
  ["¿Puedo descargar o borrar mis datos?", "Sí. En Ajustes puede descargar archivos que se abren en Excel. Para eliminar su cuenta y todos los datos del negocio, confirme con su contraseña."],
  [`¿Qué pasa cuando terminan los ${TRIAL_DAYS} días gratis?`, "Su página deja de recibir reservas nuevas hasta que active un plan. Las citas ya hechas se respetan y no se borra nada de su negocio."],
  ["¿Cómo pago?", "Desde «Mi plan» en su panel, con tarjeta, PSE, Nequi o botón Bancolombia a través de Wompi. El plan se activa solo en cuanto se aprueba el pago."],
  ["¿Hay permanencia o cobros automáticos?", "No. Usted paga los meses que elija (1, 3, 6 o 12) y antes de vencer le avisamos para renovar. Si no renueva, no se le cobra nada."],
  ["¿Puedo cambiar de plan?", "Sí. Si le quedan días pagados, se convierten por su valor al plan nuevo: no pierde dinero al subir ni al bajar de plan."],
  ["¿Cobran comisión por reserva o por mensaje?", "No. El precio del plan incluye todas las reservas y todos los recordatorios."],
  ["¿Necesito tarjeta para la prueba gratis?", "No. Cree su negocio con su correo y empiece a recibir reservas al momento."],
];

const teamText = (id: PlanId) => {
  const { minBarbers, maxBarbers } = PLANS[id];
  return minBarbers === maxBarbers ? (maxBarbers === 1 ? "1 profesional" : `${maxBarbers} profesionales`) : `De ${minBarbers} a ${maxBarbers} profesionales`;
};

export default function PricingPage() {
  return (
    <main>
      <section className="lp-wrap lp-page-hero">
        <p className="lp-eyebrow"><span className="lp-eyebrow-icon"><MarketingIcon name="tag" size={18} /></span>{TRIAL_DAYS} días gratis, sin tarjeta</p>
        <h1 className="lp-display lp-display-xl">Precios claros, en pesos</h1>
        <p className="lp-lead">Elija el plan según su equipo y lo que necesita. Sin comisiones ni cobros por mensaje.</p>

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
                  <PlanSeatsPrice plan={id} />
                  <Link href="/registro" className={featured ? "lp-pill lp-pill-volt" : "lp-pill lp-pill-outline"}>Empezar gratis</Link>
                  {content.base && <p className="lp-plan-base">{content.base}</p>}
                  <Points items={content.includes} />
                </li>
              );
            })}
          </ul>
        </MonthsScope>
      </section>

      <section aria-labelledby="adquirir" className="lp-wrap lp-section">
        <h2 id="adquirir" className="lp-display lp-display-md">Cómo adquirir su plan</h2>
        <ol className="lp-cards">
          <li className="lp-card"><span className="lp-card-num">1</span><h3 className="lp-card-title">Cree su negocio gratis</h3><p>Regístrese con su correo, sin tarjeta.</p></li>
          <li className="lp-card"><span className="lp-card-num">2</span><h3 className="lp-card-title">Pruebe todas las funciones</h3><p>Tiene {TRIAL_DAYS} días para recibir reservas y probar el panel con su equipo.</p></li>
          <li className="lp-card"><span className="lp-card-num">3</span><h3 className="lp-card-title">Elija su plan y los meses</h3><p>En «Mi plan», pague en línea con Wompi mediante tarjeta, PSE, Nequi o botón Bancolombia. Su plan se activa al aprobarse el pago.</p></li>
        </ol>
        <p className="lp-lead">Descuentos por duración · {MONTH_OPTIONS.filter(m => VOLUME_DISCOUNT[m] > 0).map(m => `${m} meses −${VOLUME_DISCOUNT[m]} %`).join(" · ")}</p>
      </section>

      <section aria-labelledby="comparar" className="lp-wrap lp-section">
        <h2 id="comparar" className="lp-display lp-display-md">Compare los planes</h2>
        <div className="lp-comparison" role="region" aria-labelledby="comparar" tabIndex={0}>
          <table>
            <caption className="sr-only">Profesionales y funciones incluidos en cada plan</caption>
            <thead><tr>
              <th scope="col">Por plan</th>
              {PLAN_IDS.map(id => <th scope="col" key={id}>{PLANS[id].name}</th>)}
            </tr></thead>
            <tbody>
              <tr>
                <th scope="row">Profesionales</th>
                {PLAN_IDS.map(id => <td key={id}>{teamText(id)}</td>)}
              </tr>
              {COMPARISON_ROWS.map(row => (
                <tr key={`${"feature" in row ? row.feature : "base"}-${row.label}`}>
                  <th scope="row">{row.label}</th>
                  {row.included.map((included, i) => (
                    <td key={PLAN_IDS[i]}>
                      <span aria-hidden="true">{included ? "✓" : "—"}</span>
                      <span className="sr-only">{included ? "Incluido" : "No incluido"}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <PageFaq items={FAQ} />
      <StartCta />
    </main>
  );
}
