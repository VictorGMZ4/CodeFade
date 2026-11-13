// Íconos de los menús y de las páginas de negocios y funciones: el set animado
// de la app (ver src/components/animated-icon.tsx).
import { AnimatedIcon, type AnimatedIconMode, type AnimatedIconName } from "@/components/animated-icon";

export type IconName = AnimatedIconName;

export function MarketingIcon({ name, size = 22, mode = "static", delay }: { name: IconName; size?: number; mode?: AnimatedIconMode; delay?: number }) {
  return <AnimatedIcon name={name} size={size} mode={mode} delay={delay} />;
}
