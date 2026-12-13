"use client";

import { useId, useState } from "react";
import { inputClass } from "@/components/ui";

type Unit = { label: string; factor: number };

/** Cantidad y unidad para mostrar un valor: la unidad más grande que lo divide exacto. */
function splitValue(value: string, units: Unit[]): { amount: string; unit: Unit } {
  if (value.trim() === "") return { amount: "", unit: units[0] };
  const n = Number(value);
  const unit = [...units].reverse().find((u) => n > 0 && n % u.factor === 0) ?? units[0];
  return { amount: String(n / unit.factor), unit };
}

/**
 * Selector de una regla de reserva: valores rápidos y, con "Personalizado",
 * un número libre con su unidad. Envía siempre el valor en la unidad base
 * (minutos, días u horas) en un campo oculto con el nombre de la regla.
 * Con `info`, un botón «?» junto al nombre muestra u oculta la explicación.
 */
export function RuleField({
  label,
  name,
  value,
  onChange,
  presets,
  units,
  limits,
  info,
  error,
}: {
  label: string;
  name: string;
  /** Valor actual en la unidad base, como texto */
  value: string;
  onChange: (value: string) => void;
  presets: { value: number; label: string }[];
  /** Unidades para el valor personalizado; la primera es la base (factor 1) */
  units: Unit[];
  limits: string;
  /** Explicación de la regla, con un ejemplo */
  info?: string;
  error?: string | string[];
}) {
  const selectId = useId();
  const infoId = useId();
  const [showInfo, setShowInfo] = useState(false);
  const message = Array.isArray(error) ? error[0] : error;
  const isPreset = presets.some((p) => String(p.value) === value);
  const [custom, setCustom] = useState(!isPreset);
  const [unit, setUnit] = useState(() => splitValue(value, units).unit);
  const [amount, setAmount] = useState(() => splitValue(value, units).amount);

  const updateCustom = (nextAmount: string, nextUnit: Unit) => {
    setAmount(nextAmount);
    setUnit(nextUnit);
    const n = Number(nextAmount);
    onChange(nextAmount.trim() === "" || Number.isNaN(n) ? "" : String(Math.round(n * nextUnit.factor)));
  };

  return (
    <div className="grid gap-1.5 content-start">
      <span className="flex items-center gap-2">
        <label htmlFor={selectId} className="text-[15px] font-semibold">{label}</label>
        {info && (
          <button
            type="button"
            onClick={() => setShowInfo((open) => !open)}
            aria-expanded={showInfo}
            aria-controls={infoId}
            aria-label={`Qué significa «${label}»`}
            className="press grid place-items-center size-6 rounded-full border border-line bg-surface text-[13px] font-bold text-muted hover:text-ink hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-line"
          >
            ?
          </button>
        )}
      </span>
      {info && showInfo && (
        <p id={infoId} className="rounded-lg bg-accent-soft border border-accent-line px-3.5 py-2.5 text-[14px] leading-relaxed text-ink">{info}</p>
      )}
      <input type="hidden" name={name} value={value} />
      <select
        id={selectId}
        value={custom ? "custom" : value}
        onChange={(ev) => {
          if (ev.target.value === "custom") {
            setCustom(true);
            const next = splitValue(value, units);
            updateCustom(next.amount, next.unit);
          } else {
            setCustom(false);
            onChange(ev.target.value);
          }
        }}
        className={inputClass}
      >
        {presets.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
        <option value="custom">Personalizado…</option>
      </select>
      {custom && (
        <span className="flex gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={amount}
            onChange={(ev) => updateCustom(ev.target.value, unit)}
            className={`${inputClass} flex-1 min-w-0`}
            aria-label={`${label}: cantidad`}
          />
          {units.length > 1 ? (
            <select
              value={unit.label}
              onChange={(ev) => updateCustom(amount, units.find((u) => u.label === ev.target.value) ?? units[0])}
              className={`${inputClass} w-auto`}
              aria-label={`${label}: unidad`}
            >
              {units.map((u) => (
                <option key={u.label} value={u.label}>
                  {u.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="self-center text-muted">{units[0].label}</span>
          )}
        </span>
      )}
      {message ? (
        <span className="text-[14px] text-danger">{message}</span>
      ) : custom ? (
        <span className="text-[14px] text-muted">{limits}</span>
      ) : null}
    </div>
  );
}
