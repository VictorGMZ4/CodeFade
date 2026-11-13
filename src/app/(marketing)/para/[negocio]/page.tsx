import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BUSINESSES, businessBySlug } from "../../../_marketing/businesses";
import { MarketingIcon } from "../../../_marketing/icons";
import { BookingPreview } from "../../../_marketing/previews";
import { FeatureLinks, PageFaq, Points, StartCta } from "../../../_marketing/sections";

export function generateStaticParams() {
  return BUSINESSES.map((b) => ({ negocio: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/para/[negocio]">): Promise<Metadata> {
  const business = businessBySlug((await params).negocio);
  if (!business) return {};
  return {
    title: `Agenda online para ${business.name.toLowerCase()}`,
    description: business.intro,
  };
}

const COMMON = [
  "Tus clientes reservan sin crear cuenta ni descargar nada.",
  "Recordatorios por WhatsApp sin cobros extra por mensaje.",
  "Precio claro en pesos, sin comisiones por reserva.",
  "Listo en minutos: el registro ya trae un horario de ejemplo.",
];

// El contenido depende de la URL: va dentro de Suspense para que la cabecera
// y el pie se muestren al instante al navegar.
export default function BusinessPage(props: PageProps<"/para/[negocio]">) {
  return (
    <Suspense fallback={<main className="min-h-svh" />}>
      <BusinessPageContent {...props} />
    </Suspense>
  );
}

async function BusinessPageContent({ params }: PageProps<"/para/[negocio]">) {
  const business = businessBySlug((await params).negocio);
  if (!business) notFound();

  return (
    <main>
      <section className="lp-wrap lp-page-hero">
        <div className="lp-page-hero-grid">
          <div>
            <span className="lp-hero-icon ai-trigger" aria-hidden><MarketingIcon name={business.icon} size={44} mode="once" /></span>
            <p className="lp-eyebrow">
              <span className="lp-eyebrow-icon"><MarketingIcon name={business.icon} size={18} /></span>
              Agenda online para {business.name.toLowerCase()}
            </p>
            <h1 className="lp-display lp-display-xl">{business.title}</h1>
            <p className="lp-lead">{business.intro}</p>
            <div className="lp-actions">
              <Link href="/registro" className="lp-pill lp-pill-volt">Crear mi negocio gratis</Link>
              <Link href="/b/demo" className="lp-textlink">Ver una reserva de ejemplo</Link>
            </div>
          </div>
          <div className="lp-page-stage">
            <BookingPreview business={business} />
          </div>
        </div>
      </section>

      <section aria-labelledby="resuelve" className="lp-band-light">
        <div className="lp-wrap">
          <h2 id="resuelve" className="lp-display lp-display-md">Hecho para tu día a día</h2>
          <ul className="lp-cards">
            {business.wins.map((w, i) => (
              <li key={w.title} className="lp-card">
                <span className="lp-card-num">{i + 1}</span>
                <h3 className="lp-card-title">{w.title}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="por-que" className="lp-wrap lp-section">
        <div className="lp-two">
          <h2 id="por-que" className="lp-display lp-display-md">Simple de verdad</h2>
          <Points items={COMMON} />
        </div>
      </section>

      <FeatureLinks />
      <PageFaq items={business.faq} />
      <StartCta />
    </main>
  );
}
