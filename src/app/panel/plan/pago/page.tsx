import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Notice, PageTitle, buttonClass } from "@/components/ui";
import { requireOwner } from "@/lib/auth";
import { barbersLabel, PLANS } from "@/lib/billing";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { applyTransaction, fetchTransaction } from "@/lib/payments";
import { formatDayLong } from "@/lib/time";

export const metadata: Metadata = { title: "Resultado del pago" };

export default function PaymentResultPage(props: PageProps<"/panel/plan/pago">) {
  return (
    <Suspense fallback={<PageSkeleton rows={2} />}>
      <PaymentResult {...props} />
    </Suspense>
  );
}

// Wompi vuelve aquí con ?id=<transacción>. Se consulta la transacción en
// Wompi y se aplica (igual que el aviso, sin sumar dos veces) por si el aviso
// aún no llegó. El pago simulado y el código del 100 % llegan con ?ref=.
async function PaymentResult({ searchParams }: PageProps<"/panel/plan/pago">) {
  const { shop } = await requireOwner();
  const { id, ref } = await searchParams;
  let reference = typeof ref === "string" ? ref : null;

  if (typeof id === "string" && id.length <= 80) {
    const tx = await fetchTransaction(id);
    if (tx) {
      const owned = await db.payment.findFirst({ where: { reference: tx.reference, shopId: shop.id }, select: { id: true } });
      if (owned) {
        await applyTransaction(tx);
        reference = tx.reference;
      }
    }
  }

  const payment = reference ? await db.payment.findFirst({ where: { reference, shopId: shop.id } }) : null;
  const current = await db.shop.findUnique({ where: { id: shop.id }, select: { paidUntil: true } });

  return (
    <>
      <PageTitle title="Pago" />
      {!payment ? (
        <Notice tone="error">No encontramos este pago. Si le cobraron, escríbanos y lo revisamos.</Notice>
      ) : payment.status === "APPROVED" ? (
        <div className="brand-night p-6 sm:p-8 grid gap-3">
          <p className="brand-display brand-display-md brand-volt-text">¡Pago aprobado!</p>
          <p className="text-field-muted">
            Plan {PLANS[payment.plan].name}{payment.barbers ? ` (${barbersLabel(payment.barbers)})` : ""} por {payment.months === 1 ? "1 mes" : `${payment.months} meses`} ·{" "}
            {formatPrice(payment.amountCents, "COP")}
          </p>
          {current?.paidUntil && <p className="text-[17px] first-letter:uppercase">Activo hasta el {formatDayLong(current.paidUntil, shop.timezone)}.</p>}
        </div>
      ) : payment.status === "PENDING" ? (
        <Notice>
          Su pago está en proceso. Algunos medios, como PSE, tardan unos minutos: el plan se activa solo en cuanto se
          apruebe. Puede volver a esta página más tarde.
        </Notice>
      ) : (
        <Notice tone="error">El pago no se aprobó y no se hizo ningún cobro. Puede intentarlo de nuevo con otro medio de pago.</Notice>
      )}
      <Link href="/panel/plan" className={buttonClass("secondary", "mt-6")}>Volver a Mi plan</Link>
    </>
  );
}
