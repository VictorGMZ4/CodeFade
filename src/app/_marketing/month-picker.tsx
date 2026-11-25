"use client";

import { useId, useState, type ReactNode } from "react";
import { MONTH_OPTIONS, VOLUME_DISCOUNT, type MonthOption } from "@/lib/billing";
import "./month-picker.css";

// Selector de meses de los planes (precios y portada). Los precios de cada
// opción ya vienen en el HTML (PlanPriceSet); aquí solo se elige cuál se ve,
// con data-months. Sin JavaScript queda elegido 1 mes.

const label = (months: MonthOption) => (months === 1 ? "1 mes" : `${months} meses`);

export function MonthsScope({ children, className }: { children: ReactNode; className?: string }) {
  const [months, setMonths] = useState<MonthOption>(1);
  const name = useId();
  return (
    <div className={className} data-months={months}>
      <fieldset className="mp-picker">
        <legend className="mp-legend">Pagar por</legend>
        <div className="mp-options">
          {MONTH_OPTIONS.map((m) => (
            <label key={m} className="mp-option">
              <input type="radio" name={name} value={m} checked={months === m} onChange={() => setMonths(m)} />
              <span>{label(m)}</span>
              {VOLUME_DISCOUNT[m] > 0 && <span className="mp-off">−{VOLUME_DISCOUNT[m]} %</span>}
            </label>
          ))}
        </div>
      </fieldset>
      {children}
    </div>
  );
}
