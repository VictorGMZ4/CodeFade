import type { Metadata } from "next";
import { Suspense } from "react";
import { startCheckout } from "@/app/actions/payments";
import { PageSkeleton } from "@/components/skeleton";
import { Badge, Card, PageTitle, buttonClass, cx, inputClass } from "@/components/ui";
import { requireOwner } from "@/lib/auth";
import {
  billingStatus, convertRemaining, discountCodeError, MONTH_OPTIONS, PLAN_IDS, PLANS, quote, TRIAL_DAYS, VOLUME_DISCOUNT,
  type BillingStatus, type MonthOption, type PlanId,
} from "@/lib/billing";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { formatDayLong } from "@/lib/time";

export const metadata: Metadata = { title: "Mi plan" };

const cop = (pesos: number) => formatPrice(pesos * 100, "COP");
const monthsLabel = (m: number) => (m === 1 ? "1 mes" : `${m} meses`);

const ERRORS: Record<string, string> = {
  codigo: "Ese código no existe, venció o ya no tiene usos.",
  "codigo-usado": "Su negocio ya usó ese código.",
  intentos: "Demasiados intentos. Espere unos minutos e inténtelo de nuevo.",
  "sin-pasarela": "Los pagos en línea aún no están disponibles. Escríbanos y activamos su plan.",
  datos: "Revise el plan y los meses elegidos.",
};

export default function PlanPage(props: PageProps<"/panel/plan">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlanPageContent {...props} />
    </Suspense>
  );
}

async function PlanPageContent({ searchParams }: PageProps<"/panel/plan">) {
  const { shop } = await requireOwner();
  const params = await searchParams;
  const status = billingStatus(shop);
  const [active, payments] = await Promise.all([
    db.barber.count({ where: { shopId: shop.id, active: true } }),
    db.payment.findMany({ where: { shopId: shop.id, status: { not: "PENDING" } }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  // Lo elegido viaja en la URL: así el total se calcula en el servidor y funciona sin JavaScript.
  const plan: PlanId = PLAN_IDS.includes(params.plan as PlanId) ? (params.plan as PlanId) : shop.plan;
  const months: MonthOption = (MONTH_OPTIONS as readonly number[]).includes(Number(params.meses)) ? (Number(params.meses) as MonthOption) : 1;
  const code = typeof params.codigo === "string" ? params.codigo.trim().toUpperCase().slice(0, 30) : "";
  const codeRow = code ? await db.discountCode.findUnique({ where: { code } }) : null;
  const codeProblem = code ? discountCodeError(codeRow) : null;
  const total = quote(plan, months, codeRow && !codeProblem ? codeRow.percent : 0);
  const error = typeof params.error === "string" ? ERRORS[params.error] : undefined;
  // Cambiar de plan con tiempo pagado: los días que quedan se convierten por valor.
  const DAY = 24 * 60 * 60 * 1000;
  const converted = shop.plan !== plan ? convertRemaining(shop, plan) : { remainingMs: 0, convertedMs: 0 };
  const conversion = converted.remainingMs > 0
    ? `Los ${Math.round(converted.remainingMs / DAY)} días que le quedan del plan ${PLANS[shop.plan].name} equivalen a ${Math.round(converted.convertedMs / DAY)} días del plan ${PLANS[plan].name}; se suman antes de los meses que pague.`
    : null;

  return (
    <>
      <PageTitle title="Mi plan" description={status.state === "EXEMPT" ? "Su negocio tiene un plan cortesía." : "Elija el plan según cuántos profesionales atienden en su negocio."} />
      <StatusCard status={status} plan={shop.plan} timezone={shop.timezone} activeBarbers={active} />

      {/* Con plan cortesía no hay nada que pagar. */}
      {status.state !== "EXEMPT" && (
        <>
        <form method="get" className="mt-6 grid gap-6">
          <fieldset className="grid gap-3 sm:grid-cols-3">
            <legend className="sr-only">Plan</legend>
            {PLAN_IDS.map((id) => (
              <PlanOption key={id} id={id} selected={plan === id} current={status.state === "ACTIVE" && shop.plan === id} />
            ))}
          </fieldset>

          <div className="brand-card p-5 sm:p-7 grid gap-5 sm:grid-cols-2 sm:items-end">
            <label className="grid gap-1.5">
              <span className="text-[15px] font-semibold">¿Cuántos meses paga?</span>
              <select name="meses" defaultValue={months} className={inputClass}>
                {MONTH_OPTIONS.map((m) => (
                  <option key={m} value={m}>{monthsLabel(m)}{VOLUME_DISCOUNT[m] ? ` (−${VOLUME_DISCOUNT[m]} %)` : ""}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-[15px] font-semibold">Código de descuento (opcional)</span>
              <input name="codigo" defaultValue={code} maxLength={30} autoCapitalize="characters" autoComplete="off" className={cx(inputClass, "uppercase")} />
            </label>
            <button className={buttonClass("secondary", "sm:col-span-2")}>Calcular total</button>
          </div>
        </form>

        <Summary plan={plan} months={months} code={code} codeProblem={codeProblem} quoteResult={total} error={error} conversion={conversion} />
        </>
      )}

      {payments.length > 0 && (
        <section className="mt-8" aria-labelledby="pagos">
          <h2 id="pagos" className="font-display text-xl mb-3">Sus pagos</h2>
          <ul className="grid gap-2">
            {payments.map((p) => (
              <li key={p.id} className="brand-card px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[15px]">
                <span>{formatDayLong(p.createdAt, shop.timezone)} · {PLANS[p.plan].name} · {monthsLabel(p.months)}</span>
                <span className="flex items-center gap-2 tabular-nums">
                  {formatPrice(p.amountCents, "COP")}
                  <Badge className={p.status === "APPROVED" ? "bg-ok-soft text-ok" : "bg-danger-soft text-danger"}>
                    {p.status === "APPROVED" ? "Aprobado" : "No aprobado"}
                  </Badge>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function PlanOption({ id, selected, current }: { id: PlanId; selected: boolean; current: boolean }) {
  const plan = PLANS[id];
  return (
    <label className={cx("press cursor-pointer rounded-[28px] border-2 bg-surface p-5 grid gap-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-line", selected ? "border-accent-line" : "border-transparent")}>
      <input type="radio" name="plan" value={id} defaultChecked={selected} className="sr-only" />
      <span className="flex items-center justify-between gap-2">
        <span className="font-display text-xl">{plan.name}</span>
        {current && <Badge>Su plan</Badge>}
      </span>
      <span>
        <span className="text-3xl font-black tracking-[-0.03em] tabular-nums">{cop(plan.priceCop)}</span>
        <span className="text-muted"> / mes</span>
      </span>
      <span className="text-muted">
        {plan.maxBarbers === null ? "Profesionales sin límite" : plan.maxBarbers === 1 ? "1 profesional" : `Hasta ${plan.maxBarbers} profesionales`}
      </span>
    </label>
  );
}

function Summary({ plan, months, code, codeProblem, quoteResult: q, error, conversion }: {
  plan: PlanId; months: MonthOption; code: string; codeProblem: string | null; quoteResult: ReturnType<typeof quote>; error?: string; conversion: string | null;
}) {
  return (
    <div className="brand-night p-6 sm:p-8 mt-6 grid gap-4">
      <p className="brand-display brand-display-sm">Plan {PLANS[plan].name} · {monthsLabel(months)}</p>
      <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 text-[15px] tabular-nums">
        <dt className="text-field-muted">{cop(PLANS[plan].priceCop)} × {monthsLabel(months)}</dt><dd>{cop(q.subtotal)}</dd>
        {q.volumeDiscount > 0 && <><dt className="text-field-muted">Descuento por {monthsLabel(months)} (−{q.volumePercent} %)</dt><dd>−{cop(q.volumeDiscount)}</dd></>}
        {q.codeDiscount > 0 && <><dt className="text-field-muted">Código {code} (−{q.codePercent} %)</dt><dd>−{cop(q.codeDiscount)}</dd></>}
        <dt className="font-semibold text-[17px] pt-2">Total</dt><dd className="brand-volt-text text-2xl font-black pt-1">{cop(q.total)}</dd>
      </dl>
      {conversion && <p className="text-[15px] text-field-muted">{conversion}</p>}
      {codeProblem && <p className="text-[15px] font-semibold text-[#ffb4b4]">{codeProblem}</p>}
      {error && <p role="alert" className="text-[15px] font-semibold text-[#ffb4b4]">{error}</p>}
      <form action={startCheckout}>
        <input type="hidden" name="plan" value={plan} />
        <input type="hidden" name="months" value={months} />
        <input type="hidden" name="code" value={codeProblem ? "" : code} />
        <button className={buttonClass("primary", "w-full sm:w-auto px-8 focus-visible:outline-brand")}>
          {q.total === 0 ? "Activar sin costo" : `Pagar ${cop(q.total)}`}
        </button>
      </form>
      <p className="text-[14px] text-field-muted">Pague con tarjeta, PSE, Nequi o botón Bancolombia a través de Wompi. El plan se activa solo al aprobarse el pago.</p>
    </div>
  );
}

function StatusCard({ status, plan, timezone, activeBarbers }: { status: BillingStatus; plan: PlanId; timezone: string; activeBarbers: number }) {
  const until = status.endsAt ? formatDayLong(status.endsAt, timezone) : null;
  const days = status.daysLeft === 1 ? "1 día" : `${status.daysLeft} días`;
  const text = {
    DEMO: "Negocio de demostración: siempre activo.",
    EXEMPT: `Plan ${PLANS[plan].name} cortesía: su negocio no paga membresía. Si necesita otro plan, escríbanos.`,
    TRIAL: `Está en la prueba gratis de ${TRIAL_DAYS} días. Le quedan ${days}${until ? `, hasta el ${until}` : ""}.`,
    ACTIVE: `Plan ${PLANS[plan].name} activo${until ? ` hasta el ${until}` : ""}. Si paga más meses, se suman a los que le quedan.`,
    EXPIRED: "Su plan no está activo: su página no recibe reservas nuevas. Las citas ya hechas se mantienen.",
  }[status.state];
  return (
    <Card className={cx("p-5 sm:p-7 grid gap-2", status.state === "EXPIRED" && "ring-2 ring-danger")}>
      <p className={cx("font-semibold first-letter:uppercase", status.state === "EXPIRED" && "text-danger")}>{text}</p>
      <p className="text-[15px] text-muted">
        Profesionales activos: {activeBarbers}
        {status.maxBarbers !== null && ` de ${status.maxBarbers} que permite su plan`}.
      </p>
      {status.maxBarbers !== null && activeBarbers > status.maxBarbers && (
        <p className="text-[15px] font-semibold text-danger">
          Tiene más profesionales activos de los que incluye su plan. Siguen atendiendo, pero no podrá añadir ni
          reactivar más hasta cambiar a un plan mayor.
        </p>
      )}
    </Card>
  );
}
