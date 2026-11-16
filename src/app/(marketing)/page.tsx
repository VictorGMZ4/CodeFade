import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import { CosmicHero } from "../_landing/cosmic-hero";
import { HeroDemo, HomeSections } from "../_landing/home-sections";
import { Reveal } from "../_landing/reveal";
import { TunnelBackdrop } from "../_landing/tunnel-backdrop";

// La portada es estática; solo la comprobación de sesión llega en streaming.
// Si la base de datos falla, la portada se muestra igual, sin redirección.
async function RedirectIfSignedIn() {
  let signedIn = false;
  try {
    signedIn = Boolean(await getUser());
  } catch (error) {
    console.error("[portada] no se pudo comprobar la sesión", error);
  }
  // redirect() lanza una excepción propia de Next, por eso va fuera del try.
  if (signedIn) redirect("/panel");
  return null;
}

export default function Home() {
  return (
    <>
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <Reveal />
      <main>
        <TunnelBackdrop />
        <CosmicHero />
        <section className="lp-wrap lp-cosmos-next" aria-label="Reserva de ejemplo">
          <HeroDemo />
        </section>
        <HomeSections />
      </main>
    </>
  );
}
