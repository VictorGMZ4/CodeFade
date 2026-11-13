import type { CSSProperties, ReactNode } from "react";
import "./animated-icon.css";

// Íconos de línea propios con micro-animaciones (solo SVG + CSS, sin
// librerías). Trazo grueso redondeado; la parte que se mueve lleva el color de
// acento (.ai-accent). Cada parte animada se marca con data-a="<movimiento>".
//
// Modos:
// - static: nunca se mueve.
// - hover:  hace su gesto al pasar el ratón o enfocar el elemento .ai-trigger
//           que lo contiene (o el propio ícono).
// - once:   hace su gesto una vez al aparecer y se repite mientras se pasa el ratón.
// - loop:   repite su gesto sin parar (usa `delay` para desfasarlos).
// Con «reducir movimiento» en el sistema, todos quedan quietos.

export type AnimatedIconName =
  | "scissors" | "comb" | "nail" | "face" | "lotus" | "lash"
  | "calendar-check" | "link" | "image" | "calendar" | "users" | "id-card"
  | "chat" | "refresh" | "chart" | "bell" | "check" | "tag" | "arrow"
  | "gear" | "card" | "clock" | "sparkles" | "badge-check";

export type AnimatedIconMode = "static" | "hover" | "once" | "loop";

// Origen de giro en coordenadas del ícono (viewBox 24×24).
const pivot = (x: number, y: number): CSSProperties => ({ transformBox: "view-box", transformOrigin: `${x}px ${y}px` });

const ICONS: Record<AnimatedIconName, ReactNode> = {
  scissors: (
    <>
      <g data-a="snip-a" style={pivot(12.4, 12)}><circle cx="6" cy="6.5" r="2.6" /><path d="M8.2 8 20 17.5" /></g>
      <g data-a="snip-b" style={pivot(12.4, 12)}><circle cx="6" cy="17.5" r="2.6" /><path className="ai-accent" d="M8.2 16 20 6.5" /></g>
    </>
  ),
  comb: (
    <g data-a="comb"><path d="M3.5 8.5h17v3.5h-17z" /><path className="ai-accent" d="M6 12v6.5M9.3 12v6.5M12.6 12v6.5M15.9 12v6.5M19 12v6.5" /></g>
  ),
  nail: (
    <>
      <path d="M8 21v-9.5a4 4 0 0 1 8 0V21M7.5 21h9" />
      <path d="M10 13a2 2 0 0 1 4 0v2.5h-4z" />
      <path className="ai-accent" data-a="draw" pathLength={1} d="M11.3 12.3v1.6" />
    </>
  ),
  face: (
    <>
      <path d="M12 4c3.9 0 6.5 3 6.5 7.3S16 20.5 12 20.5 5.5 15.6 5.5 11.3 8.1 4 12 4Z" />
      <path d="M9.6 10.8h.01M14.4 10.8h.01M10 15c1.2.8 2.8.8 4 0" />
      <path className="ai-accent" data-a="twinkle" style={pivot(19.5, 4.5)} d="M19.5 2.5v4M17.5 4.5h4" />
    </>
  ),
  lotus: (
    <>
      <path d="M12 19.5c-2.8-1.8-4.2-4.6-4.2-8C9.7 12 11 13.4 12 14.8c1-1.4 2.3-2.8 4.2-3.3 0 3.4-1.4 6.2-4.2 8Z" />
      <path data-a="breathe-l" style={pivot(12, 19.5)} d="M12 19.5c-3.9 0-7.6-1.8-8.6-5.6 1.9 0 3.4.6 4.6 1.5" />
      <path data-a="breathe-r" style={pivot(12, 19.5)} d="M12 19.5c3.9 0 7.6-1.8 8.6-5.6-1.9 0-3.4.6-4.6 1.5" />
      <path className="ai-accent" d="M12 14.6c-.9-2.5-.9-5.1 0-7.6.9 2.5.9 5.1 0 7.6" />
    </>
  ),
  lash: (
    <>
      <path d="M3 11c2.5 3 5.5 4.5 9 4.5s6.5-1.5 9-4.5" />
      <g data-a="blink" style={pivot(12, 15.5)}><path className="ai-accent" d="M5.2 13.4 3.7 15.8M8.6 15 7.8 17.8M12 15.5v2.9M15.4 15l.8 2.8M18.8 13.4l1.5 2.4" /></g>
    </>
  ),
  "calendar-check": (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3.2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path className="ai-accent" data-a="draw" pathLength={1} d="m8.8 15.2 2.2 2.2 4.3-4.4" />
    </>
  ),
  link: (
    <>
      <path data-a="link-a" d="M10.2 13.8a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-.9.9" />
      <path className="ai-accent" data-a="link-b" d="M13.8 10.2a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l.9-.9" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="m3.5 17 5-5 4.5 4.5 2.5-2.5 5 5" />
      <circle className="ai-accent" data-a="rise" cx="15.5" cy="9" r="1.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3.2" />
      <path data-a="hop" d="M8 3v4M16 3v4" />
      <path d="M3.5 10h17" />
      <circle className="ai-accent" data-a="pulse" cx="12" cy="15" r="1.4" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19.5c.7-3.2 3-5 6-5s5.3 1.8 6 5" />
      <g className="ai-accent" data-a="pop" style={pivot(17.5, 12)}><path d="M15.5 5.2a3 3 0 0 1 0 5.6M17.5 14.8c1.7.6 3 2.2 3.5 4.7" /></g>
    </>
  ),
  "id-card": (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <circle cx="9" cy="11" r="2.2" />
      <path d="M5.8 16c.5-1.5 1.7-2.3 3.2-2.3s2.7.8 3.2 2.3" />
      <path className="ai-accent" data-a="draw" pathLength={1} d="M15 10h3.5M15 13.5h3.5" />
    </>
  ),
  chat: (
    <>
      <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8Z" />
      <g className="ai-accent"><circle data-a="dot" cx="8.6" cy="11.5" r=".6" /><circle data-a="dot" style={{ animationDelay: "120ms" }} cx="12" cy="11.5" r=".6" /><circle data-a="dot" style={{ animationDelay: "240ms" }} cx="15.4" cy="11.5" r=".6" /></g>
    </>
  ),
  refresh: (
    <g data-a="spin" style={pivot(12, 12)}>
      <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" />
      <path d="M4 4v4h4" />
      <path className="ai-accent" d="M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" />
    </g>
  ),
  chart: (
    <>
      <path d="M3.5 3.5v17h17" />
      <path className="ai-accent" data-a="draw" pathLength={1} d="M7.5 15l4-5 3 3 5.5-6.5" />
    </>
  ),
  bell: (
    <>
      <g data-a="ring" style={pivot(12, 3.5)}><path d="M18 9.5a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15.5 18 9.5" /></g>
      <path className="ai-accent" data-a="clap" d="M10 20.5h4" />
    </>
  ),
  check: <path className="ai-accent" data-a="draw" pathLength={1} d="m5 12.5 4.5 4.5L19 7.5" />,
  tag: (
    <g data-a="swing" style={pivot(4, 4)}>
      <path d="M3.5 12V4.5H11l9.5 9.5-7 7Z" />
      <circle className="ai-accent" cx="7.6" cy="8.2" r="1.3" />
    </g>
  ),
  arrow: <path data-a="nudge" d="M5 12h14M13 6l6 6-6 6" />,
  gear: (
    <>
      <g data-a="spin" style={pivot(12, 12)}><path d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M18 6l-1.6 1.6M7.6 16.4 6 18M18 18l-1.6-1.6M7.6 7.6 6 6" /><circle cx="12" cy="12" r="4.6" /></g>
      <circle className="ai-accent" cx="12" cy="12" r="1.6" />
    </>
  ),
  card: (
    <g data-a="tilt" style={pivot(12, 12)}>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="M3 10h18" />
      <path className="ai-accent" d="M7 15h3" />
    </g>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path data-a="tick" style={pivot(12, 12)} d="M12 12V8" />
      <path className="ai-accent" data-a="sweep" style={pivot(12, 12)} d="M12 12l3 2" />
    </>
  ),
  sparkles: (
    <>
      <path data-a="twinkle" style={pivot(10, 13)} d="M10 6.5c.6 3.4 2.4 5.3 5.8 5.9-3.4.6-5.2 2.5-5.8 5.9-.6-3.4-2.4-5.3-5.8-5.9 3.4-.6 5.2-2.5 5.8-5.9Z" />
      <path className="ai-accent" data-a="twinkle-b" style={pivot(18, 5.5)} d="M18 3.5v4M16 5.5h4" />
    </>
  ),
  "badge-check": (
    <>
      <path d="M12 3.2l2.1 1.6 2.6-.3 1 2.4 2.4 1-.3 2.6 1.6 2.1-1.6 2.1.3 2.6-2.4 1-1 2.4-2.6-.3L12 20.8l-2.1-1.6-2.6.3-1-2.4-2.4-1 .3-2.6L2.6 12l1.6-2.1-.3-2.6 2.4-1 1-2.4 2.6.3Z" />
      <path className="ai-accent" data-a="draw" pathLength={1} d="m8.6 12.2 2.3 2.3 4.5-4.6" />
    </>
  ),
};

type Props = {
  name: AnimatedIconName;
  size?: number;
  mode?: AnimatedIconMode;
  /** Desfase en milisegundos (para que en bucle no se muevan todos a la vez). */
  delay?: number;
  className?: string;
};

export function AnimatedIcon({ name, size = 24, mode = "static", delay = 0, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`ai ai-${mode}${className ? ` ${className}` : ""}`}
      style={delay ? ({ "--ai-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {ICONS[name]}
    </svg>
  );
}
