import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Card, PageTitle } from "@/components/ui";
import { ADMIN_ACTION_LABEL, type AdminAction } from "@/lib/admin-audit";
import { requireAdmin } from "@/lib/auth";
import { PLANS, type PlanId } from "@/lib/billing";
import { db } from "@/lib/db";
import { AdminShell, dateTimeFmt } from "../_components/admin-ui";

export const metadata: Metadata = { title: "Historial · Administración", robots: { index: false, follow: false } };

const ENTRIES = 200;

export default function HistoryPage() {
  return (
    <AdminShell current="/admin/historial">
      <PageTitle title="Historial" description="Todo lo que se hace desde este panel: quién, cuándo y sobre qué negocio o cuenta." />
      <Suspense fallback={<PageSkeleton />}>
        <Entries />
      </Suspense>
    </AdminShell>
  );
}

const DETAIL_LABEL: Record<string, string> = {
  plan: "plan", months: "meses", note: "motivo", slug: "dirección", code: "código", percent: "%", active: "activo",
  appointments: "citas", customers: "clientes", payments: "pagos",
};

/** Detalle legible del JSON guardado (plan, meses, motivo…). */
function describe(details: unknown): string {
  if (typeof details !== "object" || details === null || Array.isArray(details)) return "";
  return Object.entries(details)
    .filter(([key]) => key in DETAIL_LABEL)
    .map(([key, value]) => {
      const shown = key === "plan" && typeof value === "string" && value in PLANS ? PLANS[value as PlanId].name
        : typeof value === "boolean" ? (value ? "sí" : "no") : String(value);
      return `${DETAIL_LABEL[key]}: ${shown}`;
    })
    .join(" · ");
}

async function Entries() {
  await requireAdmin();
  const entries = await db.adminAuditLog.findMany({ orderBy: { createdAt: "desc" }, take: ENTRIES });
  if (entries.length === 0) return <p className="text-muted">Aún no hay acciones registradas.</p>;
  return (
    <ul className="grid gap-2">
      {entries.map((entry) => {
        const detail = describe(entry.details);
        return (
          <li key={entry.id}>
            <Card className="px-5 py-3 text-sm grid gap-0.5">
              <p>
                <strong>{ADMIN_ACTION_LABEL[entry.action as AdminAction] ?? entry.action}</strong>
                {entry.shopName && (entry.shopId && entry.action !== "shop.delete"
                  ? <> · <Link href={`/admin/negocios/${entry.shopId}`} className="underline underline-offset-4">{entry.shopName}</Link></>
                  : ` · ${entry.shopName}`)}
                {entry.targetEmail && ` · ${entry.targetEmail}`}
              </p>
              <p className="text-muted break-words">{dateTimeFmt.format(entry.createdAt)} · {entry.adminEmail}{detail && ` · ${detail}`}</p>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
