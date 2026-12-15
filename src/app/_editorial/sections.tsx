import Link from "next/link";
import DragGallery from "./drag-gallery";
import { FeatureGroups } from "./features";
import { FRAGMENTS } from "./fragments";
import { LaptopDevice } from "./laptop-device";
import "./sections.css";

const STEPS = [
  {
    n: "001",
    title: "Comparta su enlace.",
    text: "Al crear su negocio recibe una página de reservas con su nombre, lista al instante. Póngala en la bio de Instagram, en su estado de WhatsApp o en su perfil de Google: cada visita puede convertirse en una cita.",
  },
  {
    n: "002",
    title: "Su cliente reserva.",
    text: "Desde el celular, sin crear cuenta ni descargar nada, elige servicio, profesional, día y hora. Solo ve las horas libres de verdad, así no se cruzan citas. La reserva entra sola a su agenda.",
  },
  {
    n: "003",
    title: "Le llega el recordatorio.",
    text: "Antes de la cita, con la antelación que usted elija (por ejemplo 24 horas), el cliente recibe un WhatsApp, y un correo si lo dejó, con el día, la hora y el servicio. Desde ahí puede cambiar o cancelar, y la hora queda libre para otra persona.",
  },
];

function Steps() {
  return (
    <section id="como-funciona" className="ed-steps ed-section" aria-labelledby="ed-steps-title">
      <div className="ed-wrap">
        <h2 id="ed-steps-title" className="ed-kicker">Así funciona</h2>
        <p className="ed-steps-lead">Tres pasos y su agenda se llena sola. Usted atiende; AppTuServicio se encarga de reservar y recordar.</p>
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
          <h2 id="ed-service-title" className="ed-mega ed-section-title ed-service-title" data-slide>Al servicio<br />de su negocio</h2>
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
          <h2 id="ed-benefits-title" className="ed-mega ed-section-title ed-benefits-title">Una agenda que<br />trabaja por usted</h2>
          <p className="ed-benefits-copy">Puede usar su agenda desde el navegador. Algunas funciones dependen del plan.</p>
        </div>
        <FeatureGroups />
        <Link className="ed-pill ed-all-features" href="/funciones">Ver todas las funciones</Link>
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
    </>
  );
}
