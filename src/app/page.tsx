import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import { PLAN_IDS, PLANS, TRIAL_DAYS } from "@/lib/billing";
import { edFont, edTitle } from "./_editorial/fonts";
import { EditorialFooter } from "./_editorial/footer";
import { GlassLayer } from "./_editorial/glass-layer";
import { EditorialHeader } from "./_editorial/header";
import { HeroPhone } from "./_editorial/hero-phone";
import { EditorialSections } from "./_editorial/sections";
import { SmoothScroll } from "./_editorial/smooth-scroll";
import "./_editorial/editorial.css";

// Portada con estilo editorial claro: titulares gigantes, esferas de vidrio
// que refractan el texto (WebGL) y scroll suave.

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

function Hero() {
  return (
    <section className="ed-hero" aria-labelledby="ed-inicio">
      <HeroPhone />
      <div className="ed-hero-main ed-wrap">
        <h1 id="ed-inicio" className="ed-mega ed-hero-title ed-marquee-title">
          {/* El lector de pantalla oye la frase una vez; las cintas que se mueven son decorativas. */}
          <span className="sr-only">Sus clientes reservan solos</span>
          <MarqueeLine text="Sus clientes" />
          <MarqueeLine text="reservan solos" />
        </h1>
      </div>
      <div className="ed-hero-foot ed-wrap">
        <p className="ed-hero-place">Hecho en Colombia<br />Disponible 24/7</p>
        <div className="ed-hero-cta">
          <p className="ed-hero-note">Agenda en línea con recordatorios por WhatsApp. Para barberías, peluquerías, uñas, estética, spa, cejas y pestañas.</p>
          <Link href="/registro" className="ed-pill">Probar {TRIAL_DAYS} días gratis</Link>
        </div>
      </div>
    </section>
  );
}

// Copias por mitad de la cinta: suficientes para cubrir pantallas muy anchas.
const MARQUEE_COPIES = 8;

/**
 * Una línea del titular como cinta infinita hacia la izquierda. La cinta tiene
 * dos mitades iguales y se desplaza media cinta por vuelta, así el bucle no se nota.
 */
function MarqueeLine({ text }: { text: string }) {
  const half = (key: string) => Array.from({ length: MARQUEE_COPIES }, (_, i) => (
    <span key={`${key}-${i}`} className="ed-marquee-item">{text}</span>
  ));
  return (
    <span className="ed-mask ed-marquee" aria-hidden="true">
      <span>
        <span className="ed-marquee-track">{half("a")}{half("b")}</span>
      </span>
    </span>
  );
}

function PriceStrip() {
  const monthly = Math.min(...PLAN_IDS.map(id => PLANS[id].priceCop));
  return (
    <section className="ed-wrap ed-price-strip" aria-label="Planes">
      <p>Desde ${monthly.toLocaleString("es-CO")} al mes · {TRIAL_DAYS} días gratis, sin tarjeta</p>
      <Link className="ed-pill" href="/precios">Ver planes</Link>
    </section>
  );
}

function Closing() {
  return (
    <section className="ed-end" data-glass-stage="end" aria-labelledby="ed-empieza">
      <div className="ed-end-main ed-wrap">
        <p className="ed-kicker">Su turno</p>
        <h2 id="ed-empieza" className="ed-mega ed-end-title">
          <span data-glass-line>Empiece</span>
          <span data-glass-line>hoy</span>
        </h2>
        <Link href="/registro" className="ed-pill">Probar {TRIAL_DAYS} días gratis</Link>
      </div>
      <GlassLayer stage="end" />
    </section>
  );
}

async function AccountDeletedNotice({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  if ((await searchParams).cuenta !== "borrada") return null;
  return <p role="status" className="ed-wrap py-3">Su cuenta fue borrada.</p>;
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className={`ed ${edFont.variable} ${edTitle.variable}`}>
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <SmoothScroll />
      <EditorialHeader />
      <main>
        <Suspense fallback={null}><AccountDeletedNotice searchParams={searchParams} /></Suspense>
        <Hero />
        <EditorialSections />
        <PriceStrip />
        <Closing />
      </main>
      <EditorialFooter />
    </div>
  );
}
