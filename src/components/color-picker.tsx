import { PALETTE } from "@/lib/colors";

type Props = {
  name: string;
  legend: string;
  hint?: string;
  /** Color guardado; null o vacío marca «Automático» (si se permite). */
  value: string | null | undefined;
  /** Muestra la opción «Automático» (el sistema reparte el color). */
  allowAuto?: boolean;
  error?: string[];
};

/**
 * Selector de colores de la paleta fija. Son radios nativos (teclado y lector de
 * pantalla sin trabajo extra) pintados como círculos; el nombre del color va en
 * la etiqueta para no depender solo del color.
 */
export function ColorPicker({ name, legend, hint, value, allowAuto = false, error }: Props) {
  const selected = value || (allowAuto ? "" : PALETTE[0].id);
  const hintId = `${name}-hint`;
  return (
    <fieldset className="grid gap-2" aria-describedby={hint ? hintId : undefined}>
      <legend className="text-sm font-medium">{legend}</legend>
      {hint && <p id={hintId} className="-mt-1 text-xs text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {allowAuto && (
          <label className="color-swatch" title="Automático">
            <input type="radio" name={name} value="" defaultChecked={selected === ""} className="sr-only" />
            <span aria-hidden="true" className="color-swatch-dot color-swatch-auto" />
            <span className="sr-only">Automático</span>
          </label>
        )}
        {PALETTE.map(c => (
          <label key={c.id} className="color-swatch" title={c.label}>
            <input type="radio" name={name} value={c.id} defaultChecked={selected === c.id} className="sr-only" />
            <span aria-hidden="true" className="color-swatch-dot" style={{ background: `linear-gradient(135deg, ${c.hover}, ${c.base})` }} />
            <span className="sr-only">{c.label}</span>
          </label>
        ))}
      </div>
      {error?.length ? <p className="text-sm text-danger">{error[0]}</p> : null}
    </fieldset>
  );
}
