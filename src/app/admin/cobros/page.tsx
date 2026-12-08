import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { createDiscountCode, toggleDiscountCode } from "@/app/actions/admin";
import { PageSkeleton } from "@/components/skeleton";
import { Badge, Card, PageTitle, buttonClass, cx, inputClass } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { PLANS } from "@/lib/billing";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { AdminShell, dateFmt } from "../_components/admin-ui";

export const metadata: Metadata = { title: "Pagos y códigos · Administración", robots: { index: false, follow: false } };

const PAYMENT_LABEL = { PENDING: "Pendiente", APPROVED: "Aprobado", DECLINED: "Rechazado", VOIDED: "Anulado", ERROR: "Error" } as const;

export default function BillingPage() {
  return (
    <AdminShell current="/admin/cobros">
      <PageTitle title="Pagos y códigos" description="Los pagos en línea más recientes y los códigos de descuento." />
      <Suspense fallback={<PageSkeleton />}>
        <Payments />
        <DiscountCodes />
      </Suspense>
    </AdminShell>
  );
}

async function Payments() {
  await requireAdmin();
  const payments = await db.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { shop: { select: { id: true, name: true } }, discountCode: { select: { code: true } } },
  });
  return (
    <section aria-labelledby="pagos">
      <h2 id="pagos" className="brand-display brand-display-md mb-4">Pagos</h2>
      {payments.length === 0 ? <p className="text-muted">Aún no hay pagos en línea.</p> : (
        <ul className="grid gap-2">
          {payments.map((p) => (
            <li key={p.id}>
              <Card className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="min-w-0 break-words">
                  {dateFmt.format(p.createdAt)} · <Link href={`/admin/negocios/${p.shop.id}`} className="underline underline-offset-4">{p.shop.name}</Link> · {PLANS[p.plan].name} · {p.months === 1 ? "1 mes" : `${p.months} meses`}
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
  await requireAdmin();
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
