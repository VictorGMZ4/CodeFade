import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import { edFont, edTitle } from "./_editorial/fonts";
import { EditorialFooter } from "./_editorial/footer";
import { GlassLayer } from "./_editorial/glass-layer";
import { PhoneLayer } from "./_editorial/phone-layer";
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

/** Símbolo de la marca: burbuja de cita con una persona y un check calados. */
function BubbleMark() {
  return (
    <svg viewBox="0 0 100 100" width="34" height="34" aria-hidden="true" focusable="false">
      <path d="M30 18H70a16 16 0 0 1 16 16V60a16 16 0 0 1-16 16H46L28 90V76A16 16 0 0 1 14 60V34A16 16 0 0 1 30 18Z" fill="currentColor" />
      <circle cx="50" cy="36" r="7.5" fill="var(--ed-accent)" />
      <path d="M36 55l9 8 19-19" fill="none" stroke="var(--ed-accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Barra flotante de vidrio líquido: menú a los lados y la insignia de la marca en el centro. */
function Header() {
  return (
    <header className="ed-head">
      <nav aria-label="Principal" className="ed-bar">
        <ul className="ed-bar-side">
          <li><Link href="/para/barberias">Negocios</Link></li>
          <li><Link href="#beneficios">Funciones</Link></li>
          <li><Link href="/precios">Precios</Link></li>
        </ul>
        <Link href="/" className="ed-badge" aria-label="AppTuServicio, inicio">
          <BubbleMark />
          <span className="ed-badge-name" aria-hidden="true">apptuservicio</span>
        </Link>
        <ul className="ed-bar-side ed-bar-end">
          <li className="ed-bar-extra"><Link href="#preguntas">Preguntas</Link></li>
          <li className="ed-bar-extra"><Link href="/ingresar">Ingresar</Link></li>
          <li><Link href="/registro" className="ed-pill ed-pill-sm">Crear mi negocio</Link></li>
        </ul>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="ed-hero" aria-labelledby="ed-inicio">
      <PhoneLayer />
      <div className="ed-hero-main ed-wrap">
        <h1 id="ed-inicio" className="ed-mega ed-hero-title">
          <span className="ed-mask"><span>Sus clientes</span></span>
          <span className="ed-mask"><span>reservan solos</span></span>
        </h1>
        <p className="ed-hero-note">Agenda en línea para barberías, peluquerías, salones de uñas, centros de estética y spa.</p>
      </div>
      <div className="ed-hero-foot ed-wrap">
        <p className="ed-hero-place">Hecho en Colombia<br />Disponible 24/7</p>
        <Link href="/registro" className="ed-pill">Comenzar prueba gratuita</Link>
      </div>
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
        <Link href="/registro" className="ed-pill">Comenzar prueba gratuita</Link>
      </div>
      <GlassLayer stage="end" />
    </section>
  );
}

export default function Home() {
  return (
    <div className={`ed ${edFont.variable} ${edTitle.variable}`}>
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <EditorialSections />
        <Closing />
      </main>
      <EditorialFooter />
    </div>
  );
}
