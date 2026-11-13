"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { BUSINESSES } from "./businesses";
import { FEATURES, GROUP_TEXT, type FeatureGroup } from "./features";
import { MarketingIcon } from "./icons";

type Desktop = "negocios" | "funciones";
type Menu = Desktop | "movil" | null;
const GROUPS: FeatureGroup[] = ["Atrae", "Organiza", "Fideliza"];
const CLOSE_DELAY_MS = 160;

/**
 * Cabecera de las páginas públicas con menús desplegables. En computador se
 * abren al pasar el ratón o al pulsar; en el celular, un botón «Menú» abre la
 * lista completa. Escape (devuelve el foco al botón), un clic fuera o sacar
 * el foco del menú los cierran. Cada panel va justo después de su botón para
 * que el tabulador entre en él.
 */
export function SiteHeader() {
  const [open, setOpen] = useState<Menu>(null);
  const root = useRef<HTMLElement>(null);
  const triggers = useRef<Partial<Record<Exclude<Menu, null>, HTMLButtonElement | null>>>({});
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // true si el menú abierto lo abrió el ratón al pasar: el clic no debe cerrarlo.
  const openedByHover = useRef(false);
  const negociosId = useId();
  const funcionesId = useId();
  const movilId = useId();

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(null); };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      triggers.current[open]?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  const close = () => { clearTimeout(closeTimer.current); setOpen(null); };
  const hover = (menu: Desktop) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimeout(closeTimer.current);
      if (open !== menu) openedByHover.current = true;
      setOpen(menu);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      closeTimer.current = setTimeout(() => setOpen(null), CLOSE_DELAY_MS);
    },
  });
  const toggle = (menu: Exclude<Menu, null>) => {
    if (open === menu && openedByHover.current) { openedByHover.current = false; return; }
    openedByHover.current = false;
    setOpen((current) => (current === menu ? null : menu));
  };

  return (
    <header
      ref={root}
      className="lp-header"
      // Si el foco sale de la cabecera (tabulador), se cierra el menú abierto.
      onBlur={(e) => { if (open && !root.current?.contains(e.relatedTarget as Node | null)) setOpen(null); }}
    >
      <nav className="lp-wrap lp-nav" aria-label="Principal">
        <Link href="/" className="lp-wordmark" onClick={close}>AppTuServicio</Link>
        <div className="lp-nav-links">
          <div {...hover("negocios")}>
            <button ref={(el) => { triggers.current.negocios = el; }} type="button" className="lp-nav-trigger" aria-expanded={open === "negocios"} aria-controls={negociosId} onClick={() => toggle("negocios")}>
              Negocios <Chevron />
            </button>
            <div id={negociosId} hidden={open !== "negocios"} className="lp-mega">
              <div className="lp-wrap">
                <p className="lp-mega-head">Para cada tipo de negocio</p>
                <ul className="lp-mega-grid lp-mega-grid-3">
                  {BUSINESSES.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/para/${b.slug}`} className="lp-mega-item ai-trigger" onClick={close}>
                        <span className="lp-mega-icon"><MarketingIcon name={b.icon} mode="hover" /></span>
                        <span className="lp-mega-name">{b.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div {...hover("funciones")}>
            <button ref={(el) => { triggers.current.funciones = el; }} type="button" className="lp-nav-trigger" aria-expanded={open === "funciones"} aria-controls={funcionesId} onClick={() => toggle("funciones")}>
              Funciones <Chevron />
            </button>
            <div id={funcionesId} hidden={open !== "funciones"} className="lp-mega">
              <div className="lp-wrap lp-mega-cols">
                {GROUPS.map((group) => (
                  <div key={group}>
                    <p className="lp-mega-head">{group} <span>· {GROUP_TEXT[group]}</span></p>
                    <ul className="lp-mega-grid">
                      {FEATURES.filter((f) => f.group === group).map((f) => (
                        <li key={f.slug}>
                          <Link href={`/funciones/${f.slug}`} className="lp-mega-item ai-trigger" onClick={close}>
                            <span className="lp-mega-icon"><MarketingIcon name={f.icon} mode="hover" /></span>
                            <span className="grid">
                              <span className="lp-mega-name">{f.name}</span>
                              <span className="lp-mega-note">{f.summary}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <Link href="/precios" onClick={close}>Precios</Link>
          <Link href="/#preguntas" onClick={close}>Preguntas</Link>
        </div>
        <div className="lp-nav-end">
          <Link href="/ingresar" className="lp-nav-signin">Ingresar</Link>
          <Link href="/registro" className="lp-pill lp-pill-outline">Crear mi negocio</Link>
          <button ref={(el) => { triggers.current.movil = el; }} type="button" className="lp-nav-burger" aria-expanded={open === "movil"} aria-controls={movilId} onClick={() => toggle("movil")}>
            {open === "movil" ? "Cerrar" : "Menú"}
          </button>
        </div>
      </nav>

      <div id={movilId} hidden={open !== "movil"} className="lp-mobile-menu">
        <div className="lp-wrap">
          <p className="lp-mega-head">Negocios</p>
          <ul className="lp-mobile-list">
            {BUSINESSES.map((b) => (
              <li key={b.slug}><Link href={`/para/${b.slug}`} onClick={close}><MarketingIcon name={b.icon} size={20} />{b.name}</Link></li>
            ))}
          </ul>
          <p className="lp-mega-head">Funciones</p>
          <ul className="lp-mobile-list">
            {FEATURES.map((f) => (
              <li key={f.slug}><Link href={`/funciones/${f.slug}`} onClick={close}><MarketingIcon name={f.icon} size={20} />{f.name}</Link></li>
            ))}
          </ul>
          <ul className="lp-mobile-list lp-mobile-extra">
            <li><Link href="/precios" onClick={close}>Precios</Link></li>
            <li><Link href="/#preguntas" onClick={close}>Preguntas frecuentes</Link></li>
            <li><Link href="/ingresar" onClick={close}>Ingresar</Link></li>
          </ul>
          <Link href="/registro" className="lp-pill lp-pill-volt lp-mobile-cta" onClick={close}>Crear mi negocio gratis</Link>
        </div>
      </div>
    </header>
  );
}

function Chevron() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="lp-chevron">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
