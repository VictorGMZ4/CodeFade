"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { BUSINESSES } from "../_marketing/businesses";

// Menú de la barra en el celular: un botón «Menú» abre un panel de vidrio que
// baja desde la barra. Escape (devuelve el foco al botón), un toque fuera o
// elegir un enlace lo cierran. En computador el botón no se muestra.

const MAIN_LINKS = [
  { href: "/precios", label: "Precios" },
  { href: "/precios#preguntas", label: "Preguntas" },
  { href: "/ingresar", label: "Ingresar" },
];
/** Ancho desde el que la barra ya muestra sus enlaces (igual que editorial.css). */
const DESKTOP_QUERY = "(min-width: 721px)";

// La ruta solo se conoce al pedir la página: mientras llega, el menú funciona
// igual sin la clave que lo reinicia al navegar.
export function MobileMenu({ children }: { children: ReactNode }) {
  return <Suspense fallback={<MobilePanel>{children}</MobilePanel>}><KeyedPanel>{children}</KeyedPanel></Suspense>;
}

function KeyedPanel({ children }: { children: ReactNode }) {
  return <MobilePanel key={usePathname()}>{children}</MobilePanel>;
}

function MobilePanel({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const toDesktop = () => { if (desktop.matches) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", toDesktop);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", toDesktop);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={button}
        type="button"
        className="ed-menu-button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="ed-menu-icon" aria-hidden="true" />
        {open ? "Cerrar" : "Menú"}
      </button>
      <div ref={panel} id={panelId} className="ed-menu" hidden={!open} data-lenis-prevent>
        <ul className="ed-menu-main">
          {MAIN_LINKS.map((link) => <li key={link.href}><Link href={link.href} onClick={close}>{link.label}</Link></li>)}
        </ul>
        <details className="ed-menu-group">
          <summary>Negocios</summary>
          <ul>
            {BUSINESSES.map((b) => <li key={b.slug}><Link href={`/para/${b.slug}`} onClick={close}>{b.name}</Link></li>)}
          </ul>
        </details>
        <details className="ed-menu-group" onClick={e => { if ((e.target as Element).closest("a")) close(); }}>
          <summary>Funciones</summary>
          {children}
        </details>
        <Link href="/registro" className="ed-pill ed-menu-cta" onClick={close}>Crear mi negocio gratis</Link>
      </div>
    </>
  );
}
