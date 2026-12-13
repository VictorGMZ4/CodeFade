/**
 * Paleta que cada negocio puede usar para sus servicios, su equipo y su página
 * de reservas. Son colores fijos (no libres) para que el texto siempre se lea:
 * `base` lleva texto azul noche encima y `deep` se lee sobre blanco y sobre `soft`.
 */
export type PaletteColor = {
  id: string;
  label: string;
  /** Relleno principal (botones, bloques); con texto azul noche encima. */
  base: string;
  /** Versión más clara de `base` (hover, degradados). */
  hover: string;
  /** Fondo suave de lo elegido. */
  soft: string;
  /** Fondo aún más suave. */
  tint: string;
  /** Texto, enlaces y bordes de foco sobre blanco o `soft`. */
  deep: string;
};

export const INK = "#0b1b3a";

export const PALETTE: readonly PaletteColor[] = [
  { id: "celeste", label: "Celeste", base: "#6fd0ff", hover: "#9be0ff", soft: "#dceafe", tint: "#eef4fd", deep: "#1f5bd8" },
  { id: "azul", label: "Azul", base: "#8fb0ff", hover: "#b5cbff", soft: "#dfe8ff", tint: "#eff3ff", deep: "#1f4fc4" },
  { id: "violeta", label: "Violeta", base: "#b9a6ff", hover: "#d2c6ff", soft: "#ece6ff", tint: "#f5f2ff", deep: "#5b3fd1" },
  { id: "rosa", label: "Rosa", base: "#ff9cbc", hover: "#ffc0d4", soft: "#ffe2ea", tint: "#fff1f5", deep: "#b3245a" },
  { id: "coral", label: "Coral", base: "#ff9f87", hover: "#ffc1b1", soft: "#ffe4dc", tint: "#fff2ee", deep: "#b23a1e" },
  { id: "ambar", label: "Ámbar", base: "#ffcc5c", hover: "#ffdd8f", soft: "#fff1cf", tint: "#fff8e7", deep: "#8a5300" },
  { id: "lima", label: "Lima", base: "#b8e46a", hover: "#d1ee9c", soft: "#edf8d8", tint: "#f6fbec", deep: "#4d7300" },
  { id: "menta", label: "Menta", base: "#7fdcb2", hover: "#a9e9cc", soft: "#dcf6ea", tint: "#eefbf4", deep: "#12704a" },
  { id: "turquesa", label: "Turquesa", base: "#6fd6d6", hover: "#9ce6e6", soft: "#d9f5f5", tint: "#edfafa", deep: "#0d6b6f" },
  { id: "grafito", label: "Grafito", base: "#b4bfd1", hover: "#cfd7e4", soft: "#e6ebf3", tint: "#f2f5f9", deep: "#3b4a63" },
];

export const COLOR_IDS = PALETTE.map(c => c.id);
export const DEFAULT_BRAND_COLOR = "celeste";

/** Orden en que se reparten los colores cuando el negocio no eligió uno. */
const AUTO_ORDER = ["celeste", "violeta", "menta", "ambar", "rosa", "azul", "coral", "turquesa", "lima", "grafito"];

export function isColorId(value: unknown): value is string {
  return typeof value === "string" && COLOR_IDS.includes(value);
}

export function paletteColor(id: string | null | undefined): PaletteColor {
  return PALETTE.find(c => c.id === id) ?? PALETTE[0];
}

/** El color elegido o, si no hay, uno automático según la posición. */
export function colorFor(chosen: string | null | undefined, index: number): string {
  if (isColorId(chosen)) return chosen;
  return AUTO_ORDER[((index % AUTO_ORDER.length) + AUTO_ORDER.length) % AUTO_ORDER.length];
}

/** Variables CSS de un tono para tarjetas y bloques (`--tone-*`). */
export function toneVars(id: string): Record<string, string> {
  const c = paletteColor(id);
  return { "--tone-a": c.hover, "--tone-b": c.base, "--tone-ink": INK, "--tone-soft": c.soft, "--tone-deep": c.deep };
}

/** Mezcla dos colores #rrggbb: `weight` es la parte de `a` (0 a 1). */
function mixHex(a: string, b: string, weight: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return "#" + [1, 3, 5]
    .map((i) => Math.round(channel(a, i) * weight + channel(b, i) * (1 - weight)).toString(16).padStart(2, "0"))
    .join("");
}

/** Variables CSS que pintan la página de reservas con el color del negocio. */
export function brandVars(id: string | null | undefined): Record<string, string> {
  const c = paletteColor(id);
  return {
    "--brand": c.base, "--brand-hover": c.hover, "--brand-ink": INK,
    "--accent": c.soft, "--accent-ink": c.deep, "--accent-soft": c.tint, "--accent-line": c.deep,
    // Fondo de la tarjeta oscura (nombre y horario): el tono profundo con azul noche.
    "--night": mixHex(c.deep, INK, 0.5),
  };
}

/** Relación de contraste WCAG entre dos colores #rrggbb. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
