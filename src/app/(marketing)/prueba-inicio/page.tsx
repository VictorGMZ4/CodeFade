import type { Metadata } from "next";
import { CosmicHero } from "../../_landing/cosmic-hero";
import { HeroDemo, HomeSections } from "../../_landing/home-sections";
import { Reveal } from "../../_landing/reveal";

// Prueba de diseño: la portada completa con el inicio estilo espacio y cromado,
// para compararla con la actual. No aparece en buscadores.
export const metadata: Metadata = {
  title: "Prueba de diseño del inicio",
  robots: { index: false, follow: false },
};

export default function PruebaInicio() {
  return (
    <>
      <Reveal />
      <main>
        <CosmicHero />
        <section className="lp-wrap lp-cosmos-next" aria-label="Reserva de ejemplo">
          <HeroDemo />
        </section>
        <HomeSections />
      </main>
    </>
  );
}
