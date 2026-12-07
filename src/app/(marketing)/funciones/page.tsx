import type { Metadata } from "next";
import { FEATURE_GROUPS } from "../../_marketing/features";
import { FeatureList, StartCta } from "../../_marketing/sections";

export const metadata: Metadata = {
  title: "Todas las funciones",
  description: "Descubra cómo recibir reservas, organizar su agenda y hacer crecer su negocio con AppTuServicio.",
};

export default function FeaturesPage() {
  return (
    <main>
      <header className="lp-wrap lp-page-hero">
        <h1 className="lp-display lp-display-xl">Todas las funciones</h1>
      </header>
      {FEATURE_GROUPS.map(group => (
        <section key={group.title} className="lp-wrap lp-section">
          <h2 className="lp-display lp-display-md">{group.title}</h2>
          <FeatureList features={group.items} />
        </section>
      ))}
      <StartCta />
    </main>
  );
}
