import "server-only";
import { randomBytes } from "node:crypto";
import { paidBarbers, renewPaidUntil } from "@/lib/billing";
import { db } from "@/lib/db";
import { integritySignature } from "@/lib/wompi-signature";

const CHECKOUT_URL = "https://checkout.wompi.co/p/";
const FETCH_TIMEOUT_MS = 8000;

/** Llaves de Wompi. Sin ellas, en desarrollo se usa el pago simulado. */
export function wompiConfig() {
  const publicKey = process.env.WOMPI_PUBLIC_KEY ?? "";
  const integritySecret = process.env.WOMPI_INTEGRITY_SECRET ?? "";
  const eventsSecret = process.env.WOMPI_EVENTS_SECRET ?? "";
  // En producción solo se aceptan llaves de producción: una transacción de
  // prueba (sandbox) se aprueba sin cobrar y no debe activar planes reales.
  const testKeyInProduction = process.env.NODE_ENV === "production" && Boolean(publicKey) && !publicKey.startsWith("pub_prod_");
  if (testKeyInProduction) console.error("[wompi] llave de prueba en producción: los pagos en línea quedan desactivados");
  const configured = Boolean(publicKey && integritySecret && eventsSecret && process.env.APP_URL) && !testKeyInProduction;
  // Las llaves de prueba empiezan por pub_test_ y usan el entorno sandbox.
  const apiBase = publicKey.startsWith("pub_prod_") ? "https://production.wompi.co/v1" : "https://sandbox.wompi.co/v1";
  return { configured, publicKey, integritySecret, eventsSecret, apiBase };
}

/** El pago simulado solo existe en desarrollo y sin llaves de Wompi. */
export function simulatedPayments() {
  return process.env.NODE_ENV !== "production" && !wompiConfig().configured;
}

export function newReference() {
  return `atu_${randomBytes(12).toString("base64url")}`;
}

/** Enlace al checkout de Wompi con la firma de integridad del monto. */
export function checkoutUrl(payment: { reference: string; amountCents: number }, redirectUrl: string) {
  const { publicKey, integritySecret } = wompiConfig();
  const params = new URLSearchParams({
    "public-key": publicKey,
    currency: "COP",
    "amount-in-cents": String(payment.amountCents),
    reference: payment.reference,
    "signature:integrity": integritySignature(payment.reference, payment.amountCents, "COP", integritySecret),
    "redirect-url": redirectUrl,
  });
  return `${CHECKOUT_URL}?${params}`;
}

export type WompiTransaction = { id: string; status: string; reference: string; amountInCents: number; currency: string };

/** Consulta una transacción en Wompi (solo lectura, con la llave pública). */
export async function fetchTransaction(id: string): Promise<WompiTransaction | null> {
  const { apiBase } = wompiConfig();
  try {
    const response = await fetch(`${apiBase}/transactions/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), cache: "no-store" });
    if (!response.ok) return null;
    const { data } = (await response.json()) as { data?: { id: string; status: string; reference: string; amount_in_cents: number; currency: string } };
    return data ? { id: data.id, status: data.status, reference: data.reference, amountInCents: data.amount_in_cents, currency: data.currency } : null;
  } catch (error) {
    console.error("[wompi] no se pudo consultar la transacción", id, error);
    return null;
  }
}

const FINAL = new Set(["DECLINED", "VOIDED", "ERROR"]);
export type ApplyResult = "APPLIED" | "ALREADY" | "PENDING" | "REJECTED" | "MISMATCH" | "NOT_FOUND";

/**
 * Aplica el resultado de una transacción a su pago. Es idempotente: el aviso
 * de Wompi y la página de regreso pueden llegar a la vez y el plan se suma una
 * sola vez. Si el monto o la moneda no coinciden, no se activa nada.
 */
export async function applyTransaction(tx: WompiTransaction, options: { codeAlreadyCounted?: boolean } = {}): Promise<ApplyResult> {
  return db.$transaction(async (t) => {
    const payment = await t.payment.findUnique({ where: { reference: tx.reference } });
    if (!payment) return "NOT_FOUND";
    if (payment.status === "APPROVED") return "ALREADY";
    if (tx.status === "APPROVED") {
      if (tx.amountInCents !== payment.amountCents || tx.currency !== "COP") {
        await t.payment.update({ where: { id: payment.id }, data: { status: "ERROR", wompiId: tx.id } });
        console.error("[wompi] monto o moneda no coinciden", tx.reference, tx.amountInCents, tx.currency);
        return "MISMATCH";
      }
      // La condición evita sumar dos veces si llegan dos avisos a la vez.
      const { count } = await t.payment.updateMany({ where: { id: payment.id, status: { not: "APPROVED" } }, data: { status: "APPROVED", wompiId: tx.id, approvedAt: new Date() } });
      if (count === 0) return "ALREADY";
      // Bloquea el negocio hasta terminar: dos pagos a la vez no se pisan los meses.
      await t.$queryRaw`SELECT "id" FROM "Shop" WHERE "id" = ${payment.shopId} FOR UPDATE`;
      const shop = await t.shop.findUniqueOrThrow({ where: { id: payment.shopId }, select: { paidUntil: true, plan: true, barberSeats: true } });
      // Los pagos anteriores al cambio no traen cantidad: cuentan como el máximo del plan.
      const barbers = paidBarbers({ plan: payment.plan, barberSeats: payment.barbers });
      await t.shop.update({
        where: { id: payment.shopId },
        data: { plan: payment.plan, barberSeats: payment.barbers, paidUntil: renewPaidUntil(shop, payment.plan, payment.months, new Date(), barbers) },
      });
      if (payment.discountCodeId && !options.codeAlreadyCounted) await t.discountCode.update({ where: { id: payment.discountCodeId }, data: { uses: { increment: 1 } } });
      return "APPLIED";
    }
    if (FINAL.has(tx.status)) {
      await t.payment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status: tx.status as "DECLINED" | "VOIDED" | "ERROR", wompiId: tx.id } });
      return "REJECTED";
    }
    return "PENDING";
  });
}
