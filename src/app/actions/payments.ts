"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { requireShop } from "@/lib/auth";
import { barberOptions, checkoutBarberError, discountCodeError, MONTH_OPTIONS, PLAN_IDS, quote, type MonthOption } from "@/lib/billing";
import { db } from "@/lib/db";
import { applyTransaction, checkoutUrl, newReference, simulatedPayments, wompiConfig } from "@/lib/payments";
import { consume } from "@/lib/rate-limit";

const CheckoutSchema = z.object({
  plan: z.enum(PLAN_IDS),
  months: z.coerce.number().int().refine((m): m is MonthOption => (MONTH_OPTIONS as readonly number[]).includes(m)),
  code: z.string().trim().toUpperCase().max(30).optional().default(""),
  barbers: z.coerce.number().int(),
}).refine((v) => barberOptions(v.plan).includes(v.barbers), { path: ["barbers"] });

/** Vuelve a «Mi plan» con lo elegido y un código de error para mostrar. */
function back(values: { plan?: string; months?: number | string; code?: string; barbers?: number }, error: string): never {
  const params = new URLSearchParams({ plan: String(values.plan ?? ""), meses: String(values.months ?? ""), profesionales: String(values.barbers ?? ""), codigo: values.code ?? "", error });
  redirect(`/panel/plan?${params}`);
}

/**
 * Crea el pago con el total calculado en el servidor (nunca el que manda el
 * navegador) y lleva al dueño al checkout de Wompi.
 */
export async function startCheckout(formData: FormData) {
  const { shop, isOwner } = await requireShop();
  if (!isOwner) redirect("/panel");
  const parsed = CheckoutSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) back({}, "datos");
  const { plan, months, code, barbers } = parsed.data;
  const values = { plan, months, code, barbers };
  // Con plan cortesía no se cobra: el administrador cambia el plan si hace falta.
  if (shop.billingExemptAt) redirect("/panel/plan");

  if ((await consume(`checkout:shop:${shop.id}`, 20, 60 * 60 * 1000)).limited) back(values, "intentos");
  // No se paga por menos profesionales de los que están activos.
  const activeBarbers = await db.barber.count({ where: { shopId: shop.id, active: true } });
  if (checkoutBarberError(plan, barbers, activeBarbers)) back(values, "profesionales");

  let discountCode: { id: string; percent: number } | null = null;
  if (code) {
    const row = await db.discountCode.findUnique({ where: { code } });
    if (discountCodeError(row)) back(values, "codigo");
    // Cada negocio puede usar un código una sola vez.
    const used = await db.payment.findFirst({ where: { shopId: shop.id, discountCodeId: row!.id, status: "APPROVED" }, select: { id: true } });
    if (used) back(values, "codigo-usado");
    discountCode = { id: row!.id, percent: row!.percent };
  }

  const total = quote(plan, months as MonthOption, discountCode?.percent ?? 0, barbers).total;
  const payment = await db.payment.create({
    data: { shopId: shop.id, reference: newReference(), plan, months, barbers, amountCents: total * 100, discountCodeId: discountCode?.id ?? null },
  });

  // Un código del 100 % no pasa por Wompi (no admite cobros de 0). El uso se
  // reserva de forma atómica para no superar el límite con peticiones a la vez.
  if (total === 0) {
    const { count } = await db.discountCode.updateMany({
      where: { id: discountCode!.id, active: true, OR: [{ maxUses: null }, { uses: { lt: db.discountCode.fields.maxUses } }] },
      data: { uses: { increment: 1 } },
    });
    if (count === 0) {
      await db.payment.update({ where: { id: payment.id }, data: { status: "ERROR" } });
      back(values, "codigo");
    }
    await applyTransaction({ id: `gratis_${payment.id}`, status: "APPROVED", reference: payment.reference, amountInCents: 0, currency: "COP" }, { codeAlreadyCounted: true });
    redirect(`/panel/plan/pago?ref=${payment.reference}`);
  }
  if (simulatedPayments()) redirect(`/panel/plan/simulado?ref=${payment.reference}`);
  if (!wompiConfig().configured) back(values, "sin-pasarela");
  redirect(checkoutUrl(payment, `${process.env.APP_URL ?? ""}/panel/plan/pago`));
}

const SimulationSchema = z.object({ ref: z.string().min(1).max(64), result: z.enum(["APPROVED", "DECLINED"]) });

/** Pago simulado para probar en local sin llaves de Wompi. No existe en producción. */
export async function simulatePayment(formData: FormData) {
  if (!simulatedPayments()) redirect("/panel/plan");
  const { shop, isOwner } = await requireShop();
  if (!isOwner) redirect("/panel");
  const parsed = SimulationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/panel/plan");
  const payment = await db.payment.findUnique({ where: { reference: parsed.data.ref } });
  if (!payment || payment.shopId !== shop.id) redirect("/panel/plan");
  await applyTransaction({ id: `sim_${payment.id}`, status: parsed.data.result, reference: payment.reference, amountInCents: payment.amountCents, currency: "COP" });
  redirect(`/panel/plan/pago?ref=${payment.reference}`);
}
