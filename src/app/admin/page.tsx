import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { createDiscountCode, toggleDiscountCode, updateShopBilling } from "@/app/actions/admin";
import { PageSkeleton } from "@/components/skeleton";
import { Badge, Card, PageTitle, buttonClass, cx, inputClass } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { billingStatus, billingVersion, PLAN_IDS, PLANS, type BillingStatus } from "@/lib/billing";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };

const MAX_SHOPS = 500;
const STATE_LABEL: Record<BillingStatus["state"], string> = { DEMO: "Demo", TRIAL: "En prueba", ACTIVE: "Activo", EXPIRED: "Vencido" };
const dateFmt = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Bogota" });

export default function AdminPage() {
  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-16">
      <Link href="/panel" className="press inline-block text-[22px] font-bold tracking-[-0.02em] mb-6">AppTuServicio</Link>
      <Suspense fallback={<PageSkeleton />}>
        <AdminContent />
      </Suspense>
    </main>
  );
}

async function AdminContent() {
  await requireAdmin();
  const shops = await db.shop.findMany({
    orderBy: { createdAt: "desc" },
    take: MAX_SHOPS,
    select: {
      id: true, name: true, slug: true, createdAt: true, isDemo: true, plan: true, trialEndsAt: true, paidUntil: true,
      _count: { select: { barbers: { where: { active: true } } } },
      memberships: { where: { role: "OWNER" }, take: 1, select: { user: { select: { email: true } } } },
    },
  });
  const now = new Date();
  const rows = shops.map((shop) => ({ ...shop, status: billingStatus(shop, now) }));
  const count = (state: BillingStatus["state"]) => rows.filter((r) => r.status.state === state).length;

  return (
    <>
      <PageTitle title="Negocios" description="Activa el plan de quien te pagó, alarga una prueba o pausa un negocio." />
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {(["ACTIVE", "TRIAL", "EXPIRED"] as const).map((state) => (
          <Card key={state} className="p-4"><dt className="text-sm text-muted">{STATE_LABEL[state]}</dt><dd className="text-3xl font-black tabular-nums">{count(state)}</dd></Card>
        ))}
        <Card className="p-4"><dt className="text-sm text-muted">Total</dt><dd className="text-3xl font-black tabular-nums">{rows.length}</dd></Card>
      </dl>

      <ul className="grid gap-3">
        {rows.map((shop) => (
          <li key={shop.id}>
            <Card className="p-5 grid gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-lg break-words">{shop.name}</p>
                  <p className="text-sm text-muted break-all">/b/{shop.slug} · {shop.memberships[0]?.user.email ?? "sin dueño"}</p>
                </div>
                <Badge className={cx(shop.status.state === "EXPIRED" && "bg-danger-soft text-danger", shop.status.state === "ACTIVE" && "bg-ok-soft text-ok")}>
                  {STATE_LABEL[shop.status.state]}
                </Badge>
              </div>
              <p className="text-sm text-muted">
                Plan {PLANS[shop.plan].name} · {shop._count.barbers === 1 ? "1 profesional activo" : `${shop._count.barbers} profesionales activos`} · Registro {dateFmt.format(shop.createdAt)}
                {shop.trialEndsAt && ` · Prueba hasta ${dateFmt.format(shop.trialEndsAt)}`}
                {shop.paidUntil && ` · Pagado hasta ${dateFmt.format(shop.paidUntil)}`}
              </p>
              {shop.status.maxBarbers !== null && shop._count.barbers > shop.status.maxBarbers && (
                <p className="text-sm font-semibold text-danger">
                  Tiene {shop._count.barbers} profesionales activos y su plan incluye {shop.status.maxBarbers}: pídele que desactive o cobra un plan mayor.
                </p>
              )}
              {!shop.isDemo && <BillingForms shopId={shop.id} plan={shop.plan} version={billingVersion(shop)} />}
            </Card>
          </li>
        ))}
      </ul>
      {rows.length === MAX_SHOPS && <p className="text-sm text-muted mt-4">Se muestran los {MAX_SHOPS} negocios más recientes.</p>}
      <Payments />
      <DiscountCodes />
    </>
  );
}

const selectClass = "h-12 rounded-lg border border-line bg-surface px-3 text-ink";

function BillingForms({ shopId, plan, version }: { shopId: string; plan: (typeof PLAN_IDS)[number]; version: string }) {
  return (
    <div className="flex flex-wrap items-end gap-2">
      <form action={updateShopBilling} className="flex flex-wrap items-end gap-2">
        <input type="hidden" name="op" value="activate" />
        <input type="hidden" name="shopId" value={shopId} />
        <input type="hidden" name="version" value={version} />
        <label className="grid gap-1 text-sm">Plan
          <select name="plan" defaultValue={plan} className={selectClass}>
            {PLAN_IDS.map((id) => <option key={id} value={id}>{PLANS[id].name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm">Meses pagados
          <select name="months" defaultValue="1" className={selectClass}>
            {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <button className={buttonClass("primary")}>Registrar pago</button>
      </form>
      <form action={updateShopBilling}>
        <input type="hidden" name="op" value="extendTrial" />
        <input type="hidden" name="shopId" value={shopId} />
        <input type="hidden" name="version" value={version} />
        <button className={buttonClass("secondary")}>+7 días de prueba</button>
      </form>
      <form action={updateShopBilling}>
        <input type="hidden" name="op" value="pause" />
        <input type="hidden" name="shopId" value={shopId} />
        <input type="hidden" name="version" value={version} />
        <button className={buttonClass("danger")}>Pausar</button>
      </form>
    </div>
  );
}

const PAYMENT_LABEL = { PENDING: "Pendiente", APPROVED: "Aprobado", DECLINED: "Rechazado", VOIDED: "Anulado", ERROR: "Error" } as const;

async function Payments() {
  const payments = await db.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
    include: { shop: { select: { name: true } }, discountCode: { select: { code: true } } },
  });
  return (
    <section className="mt-10" aria-labelledby="pagos">
      <h2 id="pagos" className="brand-display brand-display-md mb-4">Pagos</h2>
      {payments.length === 0 ? <p className="text-muted">Aún no hay pagos en línea.</p> : (
        <ul className="grid gap-2">
          {payments.map((p) => (
            <li key={p.id}>
              <Card className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="min-w-0 break-words">
                  {dateFmt.format(p.createdAt)} · {p.shop.name} · {PLANS[p.plan].name} · {p.months === 1 ? "1 mes" : `${p.months} meses`}
                  {p.discountCode && ` · código ${p.discountCode.code}`}
                </span>
                <span className="flex items-center gap-2 tabular-nums">
                  {formatPrice(p.amountCents, "COP")}
                  <Badge className={cx(p.status === "APPROVED" && "bg-ok-soft text-ok", ["DECLINED", "VOIDED", "ERROR"].includes(p.status) && "bg-danger-soft text-danger")}>
                    {PAYMENT_LABEL[p.status]}
                  </Badge>
                </span>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function DiscountCodes() {
  const codes = await db.discountCode.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const now = new Date();
  return (
    <section className="mt-10" aria-labelledby="codigos">
      <h2 id="codigos" className="brand-display brand-display-md mb-4">Códigos de descuento</h2>
      <Card className="p-5">
        <form action={createDiscountCode} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1.4fr_auto] sm:items-end">
          <label className="grid gap-1 text-sm">Código
            <input name="code" required pattern="[A-Za-z0-9_\-]{3,30}" maxLength={30} placeholder="LANZAMIENTO" className={cx(inputClass, "uppercase")} />
          </label>
          <label className="grid gap-1 text-sm">% descuento
            <input name="percent" type="number" required min={1} max={100} defaultValue={20} className={inputClass} />
          </label>
          <label className="grid gap-1 text-sm">Usos máx.
            <input name="maxUses" type="number" min={1} placeholder="Sin límite" className={inputClass} />
          </label>
          <label className="grid gap-1 text-sm">Vence
            <input name="expiresAt" type="date" className={inputClass} />
          </label>
          <button className={buttonClass("primary")}>Crear</button>
        </form>
        <p className="text-sm text-muted mt-3">Se suma al descuento por varios meses. Vence al final del día elegido.</p>
      </Card>
      {codes.length > 0 && (
        <ul className="grid gap-2 mt-3">
          {codes.map((c) => {
            const expired = c.expiresAt !== null && c.expiresAt <= now;
            const exhausted = c.maxUses !== null && c.uses >= c.maxUses;
            return (
              <li key={c.id}>
                <Card className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="min-w-0">
                    <strong className="font-mono tracking-wide">{c.code}</strong> · −{c.percent} % · {c.uses}
                    {c.maxUses !== null ? ` de ${c.maxUses}` : ""} usos
                    {c.expiresAt && ` · vence ${dateFmt.format(c.expiresAt)}`}
                  </span>
                  <span className="flex items-center gap-2">
                    <Badge className={cx((!c.active || expired || exhausted) && "bg-danger-soft text-danger")}>
                      {!c.active ? "Desactivado" : expired ? "Vencido" : exhausted ? "Agotado" : "Activo"}
                    </Badge>
                    <form action={toggleDiscountCode}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="active" value={String(!c.active)} />
                      <button className={buttonClass("ghost", "h-10")}>{c.active ? "Desactivar" : "Activar"}</button>
                    </form>
                  </span>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
