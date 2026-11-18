import Link from "next/link";
import { BUSINESSES } from "../_marketing/businesses";
import { FEATURES } from "../_marketing/features";

// Pie de la prueba editorial: mismos enlaces que el pie de las páginas públicas
// (negocios, funciones y empresa), con el estilo oscuro de esta página.

const COMPANY_LINKS = [
  { href: "/precios", label: "Precios" },
  { href: "#preguntas", label: "Preguntas" },
  { href: "/b/demo", label: "Reserva de ejemplo" },
  { href: "/ingresar", label: "Ingresar" },
  { href: "/registro", label: "Crear mi negocio" },
  { href: "/privacidad", label: "Privacidad" },
];

export function EditorialFooter() {
  return (
    <footer className="ed-footer">
      <div className="ed-wrap ed-footer-grid">
        <div className="ed-footer-intro">
          <p className="ed-footer-name">AppTuServicio</p>
          <p className="ed-footer-lead">Agenda online para barberías, peluquerías, uñas, estética, spa, cejas y pestañas.</p>
          <p className="ed-footer-note">Hecho en Colombia · Online 24·7</p>
        </div>
        <nav aria-label="Negocios">
          <p className="ed-footer-head">Negocios</p>
          <ul>{BUSINESSES.map((b) => <li key={b.slug}><Link href={`/para/${b.slug}`}>{b.name}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Funciones">
          <p className="ed-footer-head">Funciones</p>
          <ul>{FEATURES.map((f) => <li key={f.slug}><Link href={`/funciones/${f.slug}`}>{f.name}</Link></li>)}</ul>
        </nav>
        <nav aria-label="AppTuServicio">
          <p className="ed-footer-head">AppTuServicio</p>
          <ul>{COMPANY_LINKS.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
        </nav>
      </div>
      <div className="ed-wrap ed-footer-legal">
        <span>© 2026 AppTuServicio</span>
        <Link href="/">Portada actual</Link>
      </div>
    </footer>
  );
}
