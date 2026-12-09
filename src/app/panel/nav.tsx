"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { AnimatedIcon } from "@/components/animated-icon";
import { cx } from "@/components/ui";

const LINKS = [
  { href: "/panel", label: "Agenda", icon: "calendar" },
  { href: "/panel/clientes", label: "Clientes", icon: "id-card" },
  { href: "/panel/metricas", label: "Métricas", icon: "chart" },
  { href: "/panel/equipo", label: "Equipo", icon: "users" },
  { href: "/panel/servicios", label: "Servicios", icon: "scissors" },
  { href: "/panel/ajustes", label: "Ajustes", icon: "gear" },
  { href: "/panel/galeria", label: "Galería", icon: "image" },
  { href: "/panel/plan", label: "Mi plan", icon: "card" },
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
        <Link href={href} aria-current={isActive(href) ? "page" : undefined} className="pnl-rail-link press ai-trigger">
          <AnimatedIcon name={icon} size={22} mode="hover" />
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
              "press ai-trigger flex flex-col items-center gap-0.5 pt-1.5 pb-1.5 text-[11px] font-medium",
              isActive(href) ? "text-ink font-bold" : "text-muted",
            )}
          >
            <span className={cx("grid place-items-center h-8 w-14 rounded-full", isActive(href) && "bg-brand text-brand-ink")}>
              {/* Quieto; hace su gesto al tocarlo, al pasar el ratón o al abrir la sección. */}
              <AnimatedIcon name={icon} size={22} mode="hover" />
            </span>
            {label}
          </Link>
        </li>
      ))}
      {role === "OWNER" && <li className="relative"><MoreMenu key={pathname} active={isActive("/panel/servicios") || isActive("/panel/ajustes") || isActive("/panel/galeria") || isActive("/panel/plan")} pathname={pathname} /></li>}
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
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={cx("press w-full flex flex-col items-center gap-0.5 pt-1.5 pb-1.5 text-[11px] font-medium", active ? "text-ink font-bold" : "text-muted")}>
      <span className={cx("grid place-items-center h-8 w-14 rounded-full", active && "bg-brand text-brand-ink")}>
        <svg {...iconProps}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></svg>
      </span>
      Más
    </button>
    {open && <ul id={id} aria-label="Más opciones" className="absolute bottom-full right-2 mb-2 w-44 rounded-2xl border border-line bg-surface shadow-sheet p-1">
      {LINKS.slice(4).map(({ href, label }) => <li key={href}><Link href={href} onClick={() => setOpen(false)} aria-current={pathname?.startsWith(href) ? "page" : undefined} className={cx("block rounded-full px-4 py-3 text-sm", pathname?.startsWith(href) ? "bg-brand font-semibold text-brand-ink" : "hover:bg-raised")}>{label}</Link></li>)}
    </ul>}
  </div>;
}

const iconProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;








