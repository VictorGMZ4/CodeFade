"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { EvaIcon } from "@/components/eva-icon";
import { cx } from "@/components/ui";

// Íconos de Eva Icons: en contorno, y rellenos en la sección activa.
const LINKS = [
  { href: "/panel", label: "Agenda", icon: "calendar" },
  { href: "/panel/clientes", label: "Clientes", icon: "person" },
  { href: "/panel/metricas", label: "Métricas", icon: "bar-chart-2" },
  { href: "/panel/equipo", label: "Equipo", icon: "people" },
  { href: "/panel/servicios", label: "Servicios", icon: "scissors" },
  { href: "/panel/ajustes", label: "Ajustes", icon: "settings-2" },
  { href: "/panel/galeria", label: "Galería", icon: "image" },
  { href: "/panel/resenas", label: "Reseñas", icon: "star" },
  { href: "/panel/plan", label: "Mi plan", icon: "credit-card" },
] as const;

type Variant = { variant: "rail" | "bottom"; role: "OWNER" | "STAFF"; barberId: string | null };

// La ruta actual solo se conoce en tiempo de petición: mientras llega se
// muestran los enlaces sin marcar ninguno como activo.
export function PanelNav(props: Variant) {
  return (
    <Suspense fallback={<NavLinks {...props} pathname={null} />}>
      <CurrentNav {...props} />
    </Suspense>
  );
}

function CurrentNav(props: Variant) {
  return <NavLinks {...props} pathname={usePathname()} />;
}

function NavLinks({ variant, pathname, role, barberId }: Variant & { pathname: string | null }) {
  const links = role === "OWNER" ? LINKS : [LINKS[0], LINKS[1], LINKS[2], ...(barberId ? [{ href: `/panel/equipo/${barberId}`, label: "Mi horario", icon: "clock" as const }, LINKS[6]] : [])];
  const isActive = (href: string) =>
    pathname !== null && (href === "/panel" ? pathname === href : pathname.startsWith(href));

  if (variant === "rail") {
    // Ajustes queda abajo, separado, como en la barra lateral de los ejemplos.
    const main = links.filter(link => link.href !== "/panel/ajustes");
    const settings = links.find(link => link.href === "/panel/ajustes");
    const item = ({ href, label, icon }: (typeof links)[number]) => (
      <li key={href}>
        <Link href={href} aria-current={isActive(href) ? "page" : undefined} className="pnl-rail-link pnl-nav-icon press">
          <EvaIcon name={icon} filled={isActive(href)} size={22} />
          <span className="pnl-rail-tip" aria-hidden="true">{label}</span>
          <span className="sr-only">{label}</span>
        </Link>
      </li>
    );
    return (
      <>
        <ul>{main.map(item)}</ul>
        {settings && <ul className="pnl-rail-bottom">{item(settings)}</ul>}
      </>
    );
  }

  return (
    <ul className={cx("grid", role === "OWNER" ? "grid-cols-5" : barberId ? "grid-cols-5" : "grid-cols-3")}>
      {(role === "OWNER" ? links.slice(0, 4) : links).map(({ href, label, icon }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={cx(
              "press pnl-nav-icon flex flex-col items-center gap-0.5 pt-1.5 pb-1.5 text-[11px] font-medium",
              isActive(href) ? "text-ink font-bold" : "text-muted",
            )}
          >
            <span className={cx("grid place-items-center h-8 w-14 rounded-full", isActive(href) && "bg-brand text-brand-ink")}>
              <EvaIcon name={icon} filled={isActive(href)} size={22} />
            </span>
            {label}
          </Link>
        </li>
      ))}
      {role === "OWNER" && <li className="relative"><MoreMenu key={pathname} active={LINKS.slice(4).some(link => isActive(link.href))} pathname={pathname} /></li>}
    </ul>
  );
}

function MoreMenu({ active, pathname }: { active: boolean; pathname: string | null }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  return <div ref={root} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={cx("press pnl-nav-icon w-full flex flex-col items-center gap-0.5 pt-1.5 pb-1.5 text-[11px] font-medium", active ? "text-ink font-bold" : "text-muted")}>
      <span className={cx("grid place-items-center h-8 w-14 rounded-full", active && "bg-brand text-brand-ink")}>
        <EvaIcon name="more-horizontal" filled={active || open} size={22} />
      </span>
      Más
    </button>
    {open && <ul id={id} aria-label="Más opciones" className="absolute bottom-full right-2 mb-2 w-44 rounded-2xl border border-line bg-surface shadow-sheet p-1">
      {LINKS.slice(4).map(({ href, label, icon }) => {
        const current = pathname?.startsWith(href) ?? false;
        return <li key={href}><Link href={href} onClick={() => setOpen(false)} aria-current={current ? "page" : undefined}
          className={cx("pnl-nav-icon flex items-center gap-3 rounded-full px-4 py-3 text-sm", current ? "bg-brand font-semibold text-brand-ink" : "hover:bg-raised")}>
          <EvaIcon name={icon} filled={current} size={20} />{label}
        </Link></li>;
      })}
    </ul>}
  </div>;
}









