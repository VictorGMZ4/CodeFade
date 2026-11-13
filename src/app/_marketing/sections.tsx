import Link from "next/link";
import { Closing } from "../_landing/closing";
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

export function FeatureLinks({ exclude, title = "Todo lo que incluye" }: { exclude?: string; title?: string }) {
  return (
    <section aria-labelledby="funciones-incluidas" className="lp-band-light">
      <div className="lp-wrap">
        <h2 id="funciones-incluidas" className="lp-display lp-display-md">{title}</h2>
        <ul className="lp-feature-links">
          {FEATURES.filter((f) => f.slug !== exclude).map((f) => (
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
      </div>
    </section>
  );
}

export function PageFaq({ items }: { items: [string, string][] }) {
  return (
    <section aria-labelledby="preguntas-pagina" className="lp-wrap lp-section lp-faq">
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

export function StartCta() {
  return (
    <section aria-labelledby="empieza" className="lp-wrap lp-section">
      <div className="lp-card-cta">
        <h2 id="empieza" className="lp-display lp-display-lg lp-volt-text">Empieza hoy</h2>
        <Closing />
      </div>
    </section>
  );
}
