import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FEATURES, featureBySlug } from "../../../_marketing/features";
import { MarketingIcon } from "../../../_marketing/icons";
import { FeaturePreview } from "../../../_marketing/previews";
import { FeatureLinks, Points, StartCta } from "../../../_marketing/sections";

export function generateStaticParams() {
  return FEATURES.map((f) => ({ funcion: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/funciones/[funcion]">): Promise<Metadata> {
  const feature = featureBySlug((await params).funcion);
  if (!feature) return {};
  return { title: `${feature.name} para su negocio`, description: feature.intro };
}

// El contenido depende de la URL: va dentro de Suspense para que la cabecera
// y el pie se muestren al instante al navegar.
export default function FeaturePage(props: PageProps<"/funciones/[funcion]">) {
  return (
    <Suspense fallback={<main className="min-h-svh" />}>
      <FeaturePageContent {...props} />
    </Suspense>
  );
}

async function FeaturePageContent({ params }: PageProps<"/funciones/[funcion]">) {
  const feature = featureBySlug((await params).funcion);
  if (!feature) notFound();

  return (
    <main>
      <section className="lp-wrap lp-page-hero lp-page-hero-center">
        <span className="lp-hero-icon ai-trigger" aria-hidden><MarketingIcon name={feature.icon} size={44} mode="once" /></span>
        <p className="lp-eyebrow">
          <span className="lp-eyebrow-icon"><MarketingIcon name={feature.icon} size={18} /></span>
          {feature.group} · {feature.name}
        </p>
        <h1 className="lp-display lp-display-xl">{feature.title}</h1>
        <p className="lp-lead">{feature.intro}</p>
        <div className="lp-actions">
          <Link href="/registro" className="lp-pill lp-pill-volt">Crear mi negocio gratis</Link>
          <Link href="/precios" className="lp-textlink">Ver precios</Link>
        </div>
        <div className="lp-page-stage">
          <FeaturePreview preview={feature.preview} />
        </div>
      </section>

      <section aria-labelledby="como-funciona" className="lp-band-light">
        <div className="lp-wrap">
          <h2 id="como-funciona" className="lp-display lp-display-md">Así funciona</h2>
          <ol className="lp-cards">
            {feature.steps.map((s, i) => (
              <li key={s.title} className="lp-card">
                <span className="lp-card-num">{i + 1}</span>
                <h3 className="lp-card-title">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="detalles" className="lp-wrap lp-section">
        <div className="lp-two">
          <h2 id="detalles" className="lp-display lp-display-md">Los detalles</h2>
          <div>
            <Points items={feature.points} />
            {feature.preview === "privacy" && <Link className="lp-textlink" href="/privacidad">Leer el aviso de privacidad</Link>}
          </div>
        </div>
      </section>

      <FeatureLinks exclude={feature.slug} title="Más funciones" />
      <StartCta />
    </main>
  );
}
