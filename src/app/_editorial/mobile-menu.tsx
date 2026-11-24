"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { BUSINESSES } from "../_marketing/businesses";
import { FEATURES, GROUP_TEXT, type FeatureGroup } from "../_marketing/features";

// Menú de la barra en el celular: un botón «Menú» abre un panel de vidrio que
// baja desde la barra. Escape (devuelve el foco al botón), un toque fuera o
// elegir un enlace lo cierran. En computador el botón no se muestra.

const GROUPS: FeatureGroup[] = ["Atrae", "Organiza", "Fideliza"];
const MAIN_LINKS = [
  { href: "/#beneficios", label: "Funciones" },
  { href: "/precios", label: "Precios" },
  { href: "/#preguntas", label: "Preguntas" },
  { href: "/ingresar", label: "Ingresar" },
];
/** Ancho desde el que la barra ya muestra sus enlaces (igual que editorial.css). */
const DESKTOP_QUERY = "(min-width: 721px)";

export function MobileMenu() {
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
        <details className="ed-menu-group">
          <summary>Todas las funciones</summary>
          {GROUPS.map((group) => (
            <div key={group} className="ed-menu-sub">
              <p>{group} <span>· {GROUP_TEXT[group]}</span></p>
              <ul>
                {FEATURES.filter((f) => f.group === group).map((f) => (
                  <li key={f.slug}><Link href={`/funciones/${f.slug}`} onClick={close}>{f.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </details>
        <Link href="/registro" className="ed-pill ed-menu-cta" onClick={close}>Crear mi negocio gratis</Link>
      </div>
    </>
  );
}
