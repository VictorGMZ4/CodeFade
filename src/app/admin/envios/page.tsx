import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Badge, Card, PageTitle, cx } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { summarizeCronRun } from "@/lib/cron-summary";
import { db } from "@/lib/db";
import { AdminShell, dateTimeFmt } from "../_components/admin-ui";

export const metadata: Metadata = { title: "Envíos · Administración", robots: { index: false, follow: false } };

const RUNS = 30;

export default function DeliveriesPage() {
  return (
    <AdminShell current="/admin/envios">
      <PageTitle title="Estado de los envíos" description="Cada vez que corre el envío automático: recordatorios de cita, recordatorios para volver y los que fallaron. Se guardan 30 días." />
      <Suspense fallback={<PageSkeleton />}>
        <Runs />
      </Suspense>
    </AdminShell>
  );
}

async function Runs() {
  await requireAdmin();
  const runs = await db.cronRun.findMany({ where: { job: "reminders" }, orderBy: { startedAt: "desc" }, take: RUNS });
  const summaries = runs.map((run) => ({ run, summary: summarizeCronRun(run.summary) }));

  // Negocio y cliente de cada cita fallida (puede ya no existir).
  const failedIds = [...new Set(summaries.flatMap(({ summary }) => summary.failures.map((f) => f.id)).filter(Boolean))];
  const appointments = failedIds.length ? await db.appointment.findMany({
    where: { id: { in: failedIds } },
    select: { id: true, shop: { select: { id: true, name: true } }, customer: { select: { name: true } } },
  }) : [];
  const byId = new Map(appointments.map((a) => [a.id, a]));

  if (runs.length === 0) {
    return <p className="text-muted">El envío automático aún no ha corrido. En producción lo llama el cron cada 10-15 minutos con CRON_SECRET.</p>;
  }

  return (
    <ul className="grid gap-2">
      {summaries.map(({ run, summary }) => {
        const failed = summary.failures.length > 0 || summary.problems.length > 0;
        return (
          <li key={run.id}>
            <Card className={cx("px-5 py-3 grid gap-2 text-[15px]", failed && "ring-2 ring-danger")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {dateTimeFmt.format(run.startedAt)} · {summary.sent} de {summary.checked} recordatorios de cita · {summary.returnSent} para volver
                </span>
                <Badge className={cx(run.ok ? "bg-ok-soft text-ok" : "bg-danger-soft text-danger")}>{run.ok ? "Sin fallos" : "Con fallos"}</Badge>
              </div>
              {summary.problems.map((problem) => <p key={problem} className="text-sm font-semibold text-danger">{problem}</p>)}
              {summary.failures.length > 0 && (
                <ul className="grid gap-1 text-sm">
                  {summary.failures.map((failure, i) => {
                    const appointment = byId.get(failure.id);
                    return (
                      <li key={`${failure.id}-${i}`} className="break-words">
                        <strong>{failure.kind === "cita" ? "Cita" : "Volver"}</strong>
                        {appointment ? (
                          <> · <Link href={`/admin/negocios/${appointment.shop.id}`} className="underline underline-offset-4">{appointment.shop.name}</Link> · {appointment.customer.name}</>
                        ) : " · cita borrada"}
                        {failure.detail && <span className="text-muted"> · {failure.detail}</span>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
