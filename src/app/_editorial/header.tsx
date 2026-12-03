import Link from "next/link";
import { BusinessMenu } from "./business-menu";
import { MobileMenu } from "./mobile-menu";

// Barra superior compartida por la portada y las páginas públicas. Los enlaces
// a secciones de la portada van con «/» delante para funcionar desde cualquier página.

/** Símbolo de la marca: burbuja de cita con una persona y un check calados. */
export function BubbleMark({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" focusable="false">
      <path d="M30 18H70a16 16 0 0 1 16 16V60a16 16 0 0 1-16 16H46L28 90V76A16 16 0 0 1 14 60V34A16 16 0 0 1 30 18Z" fill="currentColor" />
      <circle cx="50" cy="36" r="7.5" fill="var(--ed-accent)" />
      <path d="M36 55l9 8 19-19" fill="none" stroke="var(--ed-accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Barra flotante de vidrio líquido: menú a los lados y la insignia de la marca en el centro. */
export function EditorialHeader() {
  return (
    <header className="ed-head">
      <nav aria-label="Principal" className="ed-bar">
        <ul className="ed-bar-side">
          <li className="ed-bar-menu"><MobileMenu /></li>
          <li><BusinessMenu /></li>
          <li><Link href="/#beneficios">Funciones</Link></li>
          <li><Link href="/precios">Precios</Link></li>
        </ul>
        <Link href="/" className="ed-badge" aria-label="AppTuServicio, inicio">
          <BubbleMark />
          <span className="ed-badge-name" aria-hidden="true">apptuservicio</span>
        </Link>
        <ul className="ed-bar-side ed-bar-end">
          <li className="ed-bar-extra"><Link href="/#preguntas">Preguntas</Link></li>
          <li className="ed-bar-extra"><Link href="/ingresar">Ingresar</Link></li>
          <li><Link href="/registro" className="ed-pill ed-pill-sm">Crear mi negocio</Link></li>
        </ul>
      </nav>
    </header>
  );
}
