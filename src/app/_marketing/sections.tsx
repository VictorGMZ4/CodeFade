import Link from "next/link";
import { GlassLayer } from "../_editorial/glass-layer";
import { FEATURES } from "./features";
import { MarketingIcon } from "./icons";

// Bloques compartidos por las páginas de negocios, funciones y precios.

export function Points({ items }: { items: string[] }) {
  return (
    <ul className="lp-points">
      {items.map((item) => (
        <li key={item}><MarketingIcon name="check" size={20} /><span>{item}</span></li>
      ))}
    </ul>
  );
}

export function FeatureList({ features }: { features: typeof FEATURES }) {
  return (
    <ul className="lp-feature-links">
      {features.map((f) => (
        <li key={f.slug}>
          <Link href={`/funciones/${f.slug}`} className="lp-feature-link ai-trigger">
            <span className="lp-mega-icon"><MarketingIcon name={f.icon} mode="hover" /></span>
            <span className="grid">
              <span className="lp-mega-name">{f.name}</span>
              <span className="lp-mega-note">{f.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FeatureLinks({ exclude, title = "Todo lo que incluye" }: { exclude?: string; title?: string }) {
  return (
    <section aria-labelledby="funciones-incluidas" className="lp-band-light">
      <div className="lp-wrap">
        <h2 id="funciones-incluidas" className="lp-display lp-display-md">{title}</h2>
        <FeatureList features={FEATURES.filter(f => f.slug !== exclude)} />
      </div>
    </section>
  );
}

export function PageFaq({ items }: { items: [string, string][] }) {
  return (
    <section id="preguntas" aria-labelledby="preguntas-pagina" className="lp-wrap lp-section lp-faq">
      <h2 id="preguntas-pagina" className="lp-display lp-display-md lp-faq-head">Preguntas frecuentes</h2>
      <div className="lp-faq-list">
        {items.map(([q, a]) => (
          <details key={q} name="faq-pagina" className="lp-tile">
            <summary>{q}<span className="lp-plus" aria-hidden /></summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** Cierre como el de la portada: «Empiece hoy» gigante con las esferas de vidrio. */
export function StartCta() {
  return (
    <section className="ed-end" data-glass-stage="end" aria-labelledby="empieza">
      <div className="ed-end-main ed-wrap">
        <p className="ed-kicker">Su turno</p>
        <h2 id="empieza" className="ed-mega ed-end-title">
          <span data-glass-line>Empiece</span>
          <span data-glass-line>hoy</span>
        </h2>
        <Link href="/registro" className="ed-pill">Crear mi negocio gratis</Link>
      </div>
      <GlassLayer stage="end" />
    </section>
  );
}
