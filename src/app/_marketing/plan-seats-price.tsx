"use client";

import { useId, useState } from "react";
import { barberOptions, barbersLabel, PLANS, type PlanId } from "@/lib/billing";
import { PlanPriceSet } from "./plan-price";

const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

/**
 * Precio de un plan en la página de precios con el selector de profesionales:
 * al cambiar la cantidad, el precio se recalcula al momento. Sin JavaScript se
 * ve el precio con los profesionales incluidos.
 */
export function PlanSeatsPrice({ plan }: { plan: PlanId }) {
  const options = barberOptions(plan);
  const [barbers, setBarbers] = useState(options[0]);
  const selectId = useId();
  const info = PLANS[plan];
  return (
    <>
      <PlanPriceSet plan={plan} barbers={barbers} />
      {options.length === 1 ? (
        <p className="lp-plan-team">{barbersLabel(options[0])}</p>
      ) : (
        <div className="lp-plan-seats">
          <label htmlFor={selectId} className="lp-plan-team">¿Cuántos profesionales?</label>
          <select id={selectId} value={barbers} onChange={(event) => setBarbers(Number(event.target.value))}>
            {options.map((n) => <option key={n} value={n}>{barbersLabel(n)}</option>)}
          </select>
          <p className="lp-plan-extra">Incluye {info.includedBarbers}; +{cop.format(info.extraBarberCop)} al mes por cada profesional adicional</p>
        </div>
      )}
    </>
  );
}
