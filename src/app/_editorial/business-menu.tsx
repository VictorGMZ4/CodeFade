"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useId, useRef, useState, type ReactNode, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { BUSINESSES } from "../_marketing/businesses";
import { MarketingIcon } from "../_marketing/icons";

// Menú «Negocios» de la barra en computador: se abre al pasar el mouse o al
// hacer clic y muestra los tipos de negocio en dos grupos. Escape (devuelve el
// foco al botón), un clic fuera o sacar el foco lo cierran. En el celular no
// se ve: ahí está el menú completo (mobile-menu.tsx).

const GROUPS = [
  { title: "Cabello", slugs: ["barberias", "peluquerias"] },
  { title: "Estética y belleza", slugs: ["unas", "estetica", "spa", "cejas-y-pestanas"] },
];
/** Espera antes de cerrar al sacar el mouse, para poder llegar al panel. */
const CLOSE_DELAY_MS = 160;

// Igual que el menú del celular: sin la ruta todavía, se muestra sin la clave.
export function HeaderDropdown({ children, label }: { children?: ReactNode; label: string }) {
  return <Suspense fallback={<Dropdown label={label}>{children}</Dropdown>}><KeyedDropdown label={label}>{children}</KeyedDropdown></Suspense>;
}

function KeyedDropdown({ children, label }: { children?: ReactNode; label: string }) {
  return <Dropdown key={usePathname()} label={label}>{children}</Dropdown>;
}

function Dropdown({ children, label }: { children?: ReactNode; label: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Si lo abrió el mouse al pasar, el clic que sigue no debe cerrarlo.
  const openedByHover = useRef(false);
  const panelId = useId();

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    // Cerrado por cualquier vía (Escape, clic fuera, foco): el siguiente clic vuelve a abrir.
    if (!open) { openedByHover.current = false; return; }
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Devuelve el foco al botón solo si estaba dentro del menú (no lo roba de un campo).
      const focusInside = root.current?.contains(document.activeElement) ?? false;
      setOpen(false);
      if (focusInside) button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const onEnter = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    if (!open) openedByHover.current = true;
    setOpen(true);
  };
  const onLeave = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = setTimeout(() => {
      // Abierto con clic o recorriendo con el teclado: no se cierra por sacar el mouse.
      if (root.current?.contains(document.activeElement)) return;
      openedByHover.current = false;
      setOpen(false);
    }, CLOSE_DELAY_MS);
  };
  // El clic llega justo después de entrar con el mouse, antes de que React
  // pinte el menú abierto: por eso se mira la marca y no el estado `open`.
  // Con Enter o Espacio (detail 0) siempre alterna.
  const toggle = (e: ReactMouseEvent) => {
    const fromKeyboard = e.detail === 0;
    if (openedByHover.current && !fromKeyboard) { openedByHover.current = false; setOpen(true); return; }
    openedByHover.current = false;
    setOpen((value) => !value);
  };
  const close = () => { clearTimeout(closeTimer.current); openedByHover.current = false; setOpen(false); };

  return (
    <div
      ref={root}
      className="ed-biz"
      onPointerEnter={children ? undefined : onEnter}
      onPointerLeave={children ? undefined : onLeave}
      onBlur={(e) => { if (open && !root.current?.contains(e.relatedTarget as Node | null)) setOpen(false); }}
    >
      <button ref={button} type="button" className="ed-biz-button" aria-expanded={open} aria-controls={panelId} onClick={toggle}>
        {label}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ed-biz-chevron">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {/* tabIndex -1: un clic en una zona vacía del panel le deja el foco al panel
          (no al body), así el cierre por pérdida de foco no se dispara. */}
      <div id={panelId} className={`ed-biz-panel${children ? " ed-feature-panel" : ""}`} hidden={!open} tabIndex={-1}
        onClick={e => { if ((e.target as Element).closest("a")) close(); }}>
        {children ?? GROUPS.map((group) => (
          <div key={group.title} className="ed-biz-group">
            <p className="ed-biz-head">{group.title}</p>
            <ul>
              {BUSINESSES.filter((b) => group.slugs.includes(b.slug)).map((b) => (
                <li key={b.slug}>
                  <Link href={`/para/${b.slug}`} className="ed-biz-item ai-trigger">
                    <span className="ed-biz-icon"><MarketingIcon name={b.icon} size={20} mode="hover" /></span>
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
