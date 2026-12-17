import { createElement } from "react";
import { EVA_ICONS, type EvaIconName } from "./eva-icons-data";

export type { EvaIconName };

/**
 * Ícono de Eva Icons. `filled` usa la versión rellena (para la sección activa);
 * si no, la de contorno. Hereda el color del texto y es decorativo: el texto
 * del enlace o un aria-label nombra la acción.
 */
export function EvaIcon({ name, filled = false, size = 22, className }: { name: EvaIconName; filled?: boolean; size?: number; className?: string }) {
  const shapes = EVA_ICONS[name][filled ? "fill" : "outline"];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false"
      className={className ? `eva-icon ${className}` : "eva-icon"} data-filled={filled ? "" : undefined}>
      {shapes.map(([tag, attrs], index) => createElement(tag, { key: index, ...attrs }))}
    </svg>
  );
}
