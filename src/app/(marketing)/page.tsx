import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import { HeroDemo, HomeSections } from "../_landing/home-sections";
import { Reveal } from "../_landing/reveal";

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
        <Hero />
        <HomeSections />
      </main>
    </>
  );
}

function Hero() {
  return (
    <section className="lp-hero">
      <div className="lp-wrap lp-hero-copy">
        <h1 className="lp-display lp-display-xl">
          <span className="lp-mask"><span>Tus clientes</span></span>
          <span className="lp-mask"><span>reservan solos</span></span>
        </h1>
        <p className="lp-lead lp-rise">
          Agenda online para barberías, peluquerías, uñas, estética y spa. Tu cliente elige servicio, profesional y hora
          desde el celular, y a ti te llega ordenado.
        </p>
        <div className="lp-actions lp-rise">
          <Link href="/registro" className="lp-pill lp-pill-volt">Crear mi negocio gratis</Link>
          <Link href="/b/demo" className="lp-textlink">Ver una reserva de ejemplo</Link>
        </div>
      </div>
      <div className="lp-wrap">
        <HeroDemo />
      </div>
    </section>
  );
}
