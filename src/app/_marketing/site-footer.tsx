import Link from "next/link";
import { BogotaClock } from "../_landing/clock";
import { BUSINESSES } from "./businesses";
import { FEATURES } from "./features";

/** Pie de las páginas públicas: negocios, funciones y enlaces de la empresa. */
export function SiteFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap lp-footer-grid">
        <div>
          <p className="lp-footer-lead">Agenda online para barberías, peluquerías, uñas, estética, spa, cejas y pestañas.</p>
          <p className="lp-small"><BogotaClock /></p>
        </div>
        <div className="lp-footer-cols">
          <nav aria-label="Negocios">
            <p className="lp-footer-head">Negocios</p>
            <ul>{BUSINESSES.map((b) => <li key={b.slug}><Link href={`/para/${b.slug}`}>{b.name}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Funciones">
            <p className="lp-footer-head">Funciones</p>
            <ul>{FEATURES.map((f) => <li key={f.slug}><Link href={`/funciones/${f.slug}`}>{f.name}</Link></li>)}</ul>
          </nav>
          <nav aria-label="AppTuServicio">
            <p className="lp-footer-head">AppTuServicio</p>
            <ul>
              <li><Link href="/precios">Precios</Link></li>
              <li><Link href="/#preguntas">Preguntas</Link></li>
              <li><Link href="/b/demo">Reserva de ejemplo</Link></li>
              <li><Link href="/ingresar">Ingresar</Link></li>
              <li><Link href="/registro">Crear mi negocio</Link></li>
              <li><Link href="/privacidad">Privacidad</Link></li>
            </ul>
          </nav>
        </div>
      </div>
      <p className="lp-wrap lp-footer-mark" aria-hidden>AppTuServicio</p>
      <p className="lp-wrap lp-small lp-footer-legal">© 2026 AppTuServicio</p>
    </footer>
  );
}
