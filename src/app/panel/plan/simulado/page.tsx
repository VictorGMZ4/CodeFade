import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { simulatePayment } from "@/app/actions/payments";
import { PageSkeleton } from "@/components/skeleton";
import { Notice, PageTitle, buttonClass } from "@/components/ui";
import { requireOwner } from "@/lib/auth";
import { barbersLabel, PLANS } from "@/lib/billing";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { simulatedPayments } from "@/lib/payments";

export const metadata: Metadata = { title: "Pago simulado", robots: { index: false, follow: false } };

export default function SimulatedCheckoutPage(props: PageProps<"/panel/plan/simulado">) {
  return (
    <Suspense fallback={<PageSkeleton rows={2} />}>
      <SimulatedCheckout {...props} />
    </Suspense>
  );
}

// Sustituye al checkout de Wompi solo en desarrollo y sin llaves configuradas.
async function SimulatedCheckout({ searchParams }: PageProps<"/panel/plan/simulado">) {
  if (!simulatedPayments()) notFound();
  const { shop } = await requireOwner();
  const { ref } = await searchParams;
  const payment = typeof ref === "string" ? await db.payment.findFirst({ where: { reference: ref, shopId: shop.id, status: "PENDING" } }) : null;
  if (!payment) notFound();

  return (
    <>
      <PageTitle title="Pago simulado" description="Solo en su computador: así se ve el resultado sin llaves de Wompi." />
      <div className="brand-card p-6 sm:p-8 grid gap-4">
        <Notice>Esto reemplaza al checkout de Wompi mientras no tenga llaves. En producción no existe.</Notice>
        <p className="text-[17px]">
          Plan {PLANS[payment.plan].name}{payment.barbers ? ` (${barbersLabel(payment.barbers)})` : ""} · {payment.months === 1 ? "1 mes" : `${payment.months} meses`} ·{" "}
          <strong className="tabular-nums">{formatPrice(payment.amountCents, "COP")}</strong>
        </p>
        <div className="flex flex-wrap gap-2">
          {(["APPROVED", "DECLINED"] as const).map((result) => (
            <form key={result} action={simulatePayment}>
              <input type="hidden" name="ref" value={payment.reference} />
              <input type="hidden" name="result" value={result} />
              <button className={buttonClass(result === "APPROVED" ? "primary" : "danger")}>
                {result === "APPROVED" ? "Aprobar pago" : "Rechazar pago"}
              </button>
            </form>
          ))}
        </div>
      </div>
    </>
  );
}
