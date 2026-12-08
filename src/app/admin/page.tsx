import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Card, PageTitle, cx } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { billingStatus, PLANS, type BillingStatus } from "@/lib/billing";
import { summarizeCronRun } from "@/lib/cron-summary";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { localDay, localToUtc } from "@/lib/time";
import { ADMIN_TZ, AdminShell, dateTimeFmt, STATE_LABEL, StatTile } from "./_components/admin-ui";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKS = 8;

export default function AdminPage() {
  return (
    <AdminShell current="/admin">
      <Suspense fallback={<PageSkeleton />}>
        <Overview />
      </Suspense>
    </AdminShell>
  );
}

async function Overview() {
  await requireAdmin();
  const now = new Date();
  const today = localDay(now, ADMIN_TZ);
  const monthStart = localToUtc(`${today.slice(0, 8)}01`, 0, ADMIN_TZ);
  const weeksStart = new Date(now.getTime() - WEEKS * 7 * DAY_MS);

  const [shops, revenue, approvedCount, bookings, lastRun] = await Promise.all([
    db.shop.findMany({
      select: {
        id: true, name: true, plan: true, isDemo: true, trialEndsAt: true, paidUntil: true, billingExemptAt: true, createdAt: true,
        _count: { select: { barbers: { where: { active: true } } } },
      },
    }),
    db.payment.aggregate({ where: { status: "APPROVED", approvedAt: { gte: monthStart } }, _sum: { amountCents: true } }),
    db.payment.count({ where: { status: "APPROVED", approvedAt: { gte: monthStart } } }),
    db.appointment.count({ where: { createdAt: { gte: monthStart }, shop: { isDemo: false } } }),
    db.cronRun.findFirst({ where: { job: "reminders" }, orderBy: { startedAt: "desc" } }),
  ]);

  const rows = shops.filter((shop) => !shop.isDemo).map((shop) => ({ ...shop, status: billingStatus(shop, now) }));
  const count = (state: BillingStatus["state"]) => rows.filter((r) => r.status.state === state).length;
  const overLimit = rows.filter((r) => r.status.maxBarbers !== null && r._count.barbers > r.status.maxBarbers);
  const endingSoon = rows.filter((r) => r.status.state === "ACTIVE" && r.status.daysLeft <= 5);
  const byPlan = (["BASICO", "EQUIPO", "PRO"] as const).map((plan) => ({
    plan, paying: rows.filter((r) => r.plan === plan && r.status.state === "ACTIVE").length,
  }));

  // Negocios nuevos por semana: la semana 0 es la actual (últimos 7 días).
  const weekly = Array.from({ length: WEEKS }, (_, week) => {
    const end = now.getTime() - week * 7 * DAY_MS;
    const start = end - 7 * DAY_MS;
    return { week, count: rows.filter((r) => r.createdAt.getTime() > start && r.createdAt.getTime() <= end).length };
  });
  const newInWindow = rows.filter((r) => r.createdAt > weeksStart).length;

  const run = lastRun ? summarizeCronRun(lastRun.summary) : null;
  const runAgeMin = lastRun ? Math.round((now.getTime() - lastRun.startedAt.getTime()) / 60_000) : null;

  return (
    <>
      <PageTitle title="Resumen" description="Cómo va la plataforma hoy. El negocio de demostración no cuenta." />

      <h2 className="font-display text-lg mb-3">Negocios</h2>
      <dl className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
        {(["ACTIVE", "EXEMPT", "TRIAL", "EXPIRED"] as const).map((state) => (
          <StatTile key={state} label={STATE_LABEL[state]} value={count(state)} />
        ))}
        <StatTile label="Total" value={rows.length} />
      </dl>

      <h2 className="font-display text-lg mb-3">Este mes</h2>
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatTile label="Ingresos en línea" value={formatPrice(revenue._sum.amountCents ?? 0, "COP")} hint={`${approvedCount} ${approvedCount === 1 ? "pago aprobado" : "pagos aprobados"}`} />
        <StatTile label="Reservas creadas" value={bookings} hint="En todos los negocios" />
        <StatTile label="Negocios nuevos" value={weekly[0].count} hint="Últimos 7 días" />
        <StatTile label={`Nuevos en ${WEEKS} semanas`} value={newInWindow} />
      </dl>

      <div className="grid gap-4 sm:grid-cols-2 mb-8">
        <Card className="p-5">
          <h2 className="font-display text-lg mb-3">Pagando por plan</h2>
          <ul className="grid gap-1.5 text-[15px]">
            {byPlan.map(({ plan, paying }) => (
              <li key={plan} className="flex justify-between"><span>{PLANS[plan].name}</span><span className="tabular-nums font-semibold">{paying}</span></li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-lg mb-3">Negocios nuevos por semana</h2>
          <table className="w-full text-[15px]">
            <caption className="sr-only">Negocios registrados en cada una de las últimas {WEEKS} semanas</caption>
            <tbody>
              {weekly.map(({ week, count: n }) => (
                <tr key={week}>
                  <th scope="row" className="text-left font-normal text-muted py-0.5">{week === 0 ? "Esta semana" : week === 1 ? "Semana pasada" : `Hace ${week} semanas`}</th>
                  <td className="text-right tabular-nums font-semibold">{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <h2 className="font-display text-lg mb-3">Para revisar</h2>
      <ul className="grid gap-2">
        <li>
          <Card className={cx("px-5 py-3 text-[15px]", (!run || run.failures.length > 0 || run.problems.length > 0 || (runAgeMin ?? 0) > 60) && "ring-2 ring-danger")}>
            {!lastRun || !run ? "El envío automático aún no ha corrido." : (
              <>
                Último envío automático: {dateTimeFmt.format(lastRun.startedAt)} (hace {runAgeMin} min) · {run.sent} recordatorios
                {run.failures.length > 0 && <strong className="text-danger"> · {run.failures.length} fallidos</strong>}
                {run.problems.length > 0 && <strong className="text-danger"> · {run.problems.join(" · ")}</strong>}
                {(runAgeMin ?? 0) > 60 && <strong className="text-danger"> · no corre desde hace más de una hora</strong>}
              </>
            )}
            {" "}<Link href="/admin/envios" className="underline underline-offset-4">Ver envíos</Link>
          </Card>
        </li>
        {overLimit.map((shop) => (
          <li key={shop.id}>
            <Card className="px-5 py-3 text-[15px]">
              <Link href={`/admin/negocios/${shop.id}`} className="font-semibold underline underline-offset-4">{shop.name}</Link>{" "}
              tiene {shop._count.barbers} profesionales activos y su plan {PLANS[shop.plan].name} incluye {shop.status.maxBarbers}.
            </Card>
          </li>
        ))}
        {endingSoon.map((shop) => (
          <li key={shop.id}>
            <Card className="px-5 py-3 text-[15px]">
              <Link href={`/admin/negocios/${shop.id}`} className="font-semibold underline underline-offset-4">{shop.name}</Link>{" "}
              vence en {shop.status.daysLeft === 1 ? "1 día" : `${shop.status.daysLeft} días`}.
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
