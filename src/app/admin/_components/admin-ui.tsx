import Link from "next/link";
import type { ReactNode } from "react";
import { leaveAdmin } from "@/app/actions/admin-login";
import { updateShopBilling } from "@/app/actions/admin";
import { Badge, buttonClass, cx, inputClass } from "@/components/ui";
import { barbersLabel, PLAN_IDS, PLANS, type BillingStatus, type PlanId } from "@/lib/billing";

// Piezas compartidas del panel de administración. El texto va de tú: lo lee solo el administrador.

export const ADMIN_TZ = "America/Bogota";
export const dateFmt = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: ADMIN_TZ });
export const dateTimeFmt = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: ADMIN_TZ });

export const STATE_LABEL: Record<BillingStatus["state"], string> = {
  DEMO: "Demo", EXEMPT: "Cortesía", TRIAL: "En prueba", ACTIVE: "Activo", EXPIRED: "Vencido",
};

export function StateBadge({ state }: { state: BillingStatus["state"] }) {
  return (
    <Badge className={cx(
      state === "EXPIRED" && "bg-danger-soft text-danger",
      state === "ACTIVE" && "bg-ok-soft text-ok",
      state === "EXEMPT" && "bg-accent text-ink",
    )}>
      {STATE_LABEL[state]}
    </Badge>
  );
}

const SECTIONS = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/negocios", label: "Negocios" },
  { href: "/admin/usuarios", label: "Usuarios" },
  { href: "/admin/cobros", label: "Pagos y códigos" },
  { href: "/admin/envios", label: "Envíos" },
  { href: "/admin/historial", label: "Historial" },
] as const;
export type AdminSection = (typeof SECTIONS)[number]["href"];

/** Marco de cada página del administrador: menú de secciones y salida. */
export function AdminShell({ current, children }: { current: AdminSection; children: ReactNode }) {
  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <Link href="/panel" className="press text-[22px] font-bold tracking-[-0.02em]">AppTuServicio <span className="text-muted font-semibold text-base">· Administración</span></Link>
        <form action={leaveAdmin}>
          <button className={buttonClass("ghost", "h-10")}>Salir del administrador</button>
        </form>
      </div>
      <nav aria-label="Secciones de administración" className="mb-8 -mx-4 px-4 overflow-x-auto">
        <ul className="flex gap-1 border-b border-line min-w-max">
          {SECTIONS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={href === current ? "page" : undefined}
                className={cx("press inline-block px-3 py-2.5 text-[15px] font-semibold border-b-2 -mb-px",
                  href === current ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink")}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {children}
    </main>
  );
}

export const selectClass = "h-12 rounded-lg border border-line bg-surface px-3 text-ink";

function Hidden({ op, shopId, version }: { op: string; shopId: string; version: string }) {
  return (
    <>
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="shopId" value={shopId} />
      <input type="hidden" name="version" value={version} />
    </>
  );
}

function PlanSelect({ plan }: { plan: PlanId }) {
  return (
    <label className="grid gap-1 text-sm">Plan
      <select name="plan" defaultValue={plan} className={selectClass}>
        {PLAN_IDS.map((id) => <option key={id} value={id}>{PLANS[id].name}</option>)}
      </select>
    </label>
  );
}

/** Rango de profesionales de cada plan, para orientar al elegir la cantidad. */
const RANGES = PLAN_IDS.map((id) => {
  const { name, minBarbers, maxBarbers } = PLANS[id];
  return minBarbers === maxBarbers ? `${name} ${minBarbers}` : `${name} ${minBarbers}–${maxBarbers}`;
}).join(" · ");
const MAX_BARBERS = Math.max(...PLAN_IDS.map((id) => PLANS[id].maxBarbers));

/** Registrar pago, alargar la prueba o pausar. Con cortesía activa solo se puede pausar. */
export function BillingForms({ shopId, plan, version, exempt, barbers, activeBarbers }: {
  shopId: string; plan: PlanId; version: string; exempt: boolean; barbers: number; activeBarbers: number;
}) {
  return (
    <div className="flex flex-wrap items-end gap-2">
      {!exempt && (
        <>
          <form action={updateShopBilling} className="flex flex-wrap items-end gap-2">
            <Hidden op="activate" shopId={shopId} version={version} />
            <PlanSelect plan={plan} />
            <label className="grid gap-1 text-sm">Profesionales pagados
              <select name="barbers" defaultValue={Math.max(barbers, activeBarbers)} className={selectClass} aria-describedby={`rangos-${shopId}`}>
                {Array.from({ length: MAX_BARBERS }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n} disabled={n < activeBarbers}>{barbersLabel(n)}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">Meses pagados
              <select name="months" defaultValue="1" className={selectClass}>
                {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
            <button className={buttonClass("primary")}>Registrar pago</button>
            <p id={`rangos-${shopId}`} className="basis-full text-[13px] text-muted">
              Por plan: {RANGES}. No se puede registrar menos que los {activeBarbers} activos; si la cantidad no cabe en el plan, no se registra.
            </p>
          </form>
          <form action={updateShopBilling}>
            <Hidden op="extendTrial" shopId={shopId} version={version} />
            <button className={buttonClass("secondary")}>+7 días de prueba</button>
          </form>
        </>
      )}
      <form action={updateShopBilling}>
        <Hidden op="pause" shopId={shopId} version={version} />
        <button className={buttonClass("danger")}>Pausar</button>
      </form>
    </div>
  );
}

/** Dar o quitar el plan cortesía (exento de pagar). */
export function ExemptForm({ shopId, plan, version, exemptAt, note }: {
  shopId: string; plan: PlanId; version: string; exemptAt: Date | null; note: string | null;
}) {
  if (exemptAt) {
    return (
      <div className="grid gap-3">
        <p className="text-sm">
          <strong>Plan {PLANS[plan].name} cortesía</strong> desde el {dateFmt.format(exemptAt)}. No paga membresía hasta que la quites.
          {note && <span className="block text-muted mt-1">Motivo: {note}</span>}
        </p>
        <div className="flex flex-wrap items-end gap-2">
          <form action={updateShopBilling} className="flex flex-wrap items-end gap-2">
            <Hidden op="exempt" shopId={shopId} version={version} />
            <PlanSelect plan={plan} />
            <input type="hidden" name="note" value={note ?? "Cambio de plan"} />
            <button className={buttonClass("secondary")}>Cambiar plan</button>
          </form>
          <form action={updateShopBilling}>
            <Hidden op="unexempt" shopId={shopId} version={version} />
            <button className={buttonClass("danger")}>Quitar cortesía</button>
          </form>
        </div>
        <p className="text-sm text-muted">Al quitarla vuelve a su prueba o a lo que tenga pagado; si no tiene nada vigente, queda vencido.</p>
      </div>
    );
  }
  return (
    <form action={updateShopBilling} className="grid gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-end">
      <Hidden op="exempt" shopId={shopId} version={version} />
      <PlanSelect plan={plan} />
      <label className="grid gap-1 text-sm">Motivo (solo lo ves tú)
        <input name="note" required minLength={2} maxLength={200} placeholder="Aliado, amigo, negocio piloto…" className={inputClass} />
      </label>
      <button className={buttonClass("primary")}>Dar plan cortesía</button>
    </form>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="bg-surface rounded-2xl border border-line shadow-soft p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-3xl font-black tabular-nums">{value}</dd>
      {hint && <dd className="text-[13px] text-muted mt-0.5">{hint}</dd>}
    </div>
  );
}
