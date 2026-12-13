import { MONTH_OPTIONS, planPrice, type PlanId } from "@/lib/billing";

// Precio de un plan para cada opción de meses. Se ve solo el de los meses
// elegidos en MonthsScope (month-picker.tsx); los demás quedan ocultos.

const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

export function PlanPriceSet({ plan, barbers }: { plan: PlanId; barbers?: number }) {
  return (
    <div className="mp-price" aria-live="polite">
      {MONTH_OPTIONS.map((months) => {
        const price = planPrice(plan, months, barbers);
        return (
          <div key={months} data-for={months}>
            <p className="mp-price-main">
              <strong>{cop.format(price.perMonth)}</strong>
              <span> / mes</span>
              {price.percent > 0 && <s aria-label={`antes ${cop.format(price.regularPerMonth)}`}>{cop.format(price.regularPerMonth)}</s>}
            </p>
            <p className="mp-price-note">
              {months === 1 ? "Pago mes a mes" : `Total ${cop.format(price.total)} por ${months} meses · ahorra ${cop.format(price.saving)}`}
            </p>
          </div>
        );
      })}
    </div>
  );
}
