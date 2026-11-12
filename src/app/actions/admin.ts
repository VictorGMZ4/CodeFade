"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { requireAdmin } from "@/lib/auth";
import { billingVersion, PLAN_IDS, renewPaidUntil } from "@/lib/billing";
import { db } from "@/lib/db";

const DAY_MS = 24 * 60 * 60 * 1000;
const EXTRA_TRIAL_DAYS = 7;

// `version` es la fecha de la última modificación que vio el formulario: si otra
// petición (un doble clic, otra pestaña) ya cambió el negocio, no se aplica dos veces.
const Base = { shopId: z.string().min(1).max(64), version: z.string().max(40) };
const BillingSchema = z.discriminatedUnion("op", [
  // Registrar un pago: fija el plan y suma los meses pagados.
  z.object({ op: z.literal("activate"), ...Base, plan: z.enum(PLAN_IDS), months: z.coerce.number().int().refine((m) => [1, 3, 6, 12].includes(m)) }),
  z.object({ op: z.literal("extendTrial"), ...Base }),
  // Pausar: termina la prueba y el periodo pagado desde ya.
  z.object({ op: z.literal("pause"), ...Base }),
]);


/** Cambios de plan desde el panel de administración. Solo administradores. */
export async function updateShopBilling(formData: FormData) {
  await requireAdmin();
  const parsed = BillingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const input = parsed.data;
  const shop = await db.shop.findUnique({ where: { id: input.shopId }, select: { paidUntil: true, trialEndsAt: true, plan: true, isDemo: true } });
  // El negocio demo no tiene cobro; y si el estado cambió desde que se abrió la página, no se repite.
  if (!shop || shop.isDemo || billingVersion(shop) !== input.version) return;
  const now = new Date();

  // La condición repite el estado leído: dos peticiones simultáneas no suman dos veces.
  const where = { id: input.shopId, plan: shop.plan, paidUntil: shop.paidUntil, trialEndsAt: shop.trialEndsAt };
  if (input.op === "activate") {
    await db.shop.updateMany({ where, data: { plan: input.plan, paidUntil: renewPaidUntil(shop, input.plan, input.months, now) } });
  } else if (input.op === "extendTrial") {
    const base = shop.trialEndsAt && shop.trialEndsAt > now ? shop.trialEndsAt : now;
    await db.shop.updateMany({ where, data: { trialEndsAt: new Date(base.getTime() + EXTRA_TRIAL_DAYS * DAY_MS) } });
  } else {
    await db.shop.updateMany({ where, data: { paidUntil: null, trialEndsAt: now } });
  }
  revalidatePath("/admin");
}

const CodeSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/),
  percent: z.coerce.number().int().min(1).max(100),
  maxUses: z.union([z.literal(""), z.coerce.number().int().min(1).max(100_000)]),
  expiresAt: z.union([z.literal(""), z.iso.date()]),
});

/** Crea un código de descuento. Vence al final del día elegido (hora de Bogotá). */
export async function createDiscountCode(formData: FormData) {
  await requireAdmin();
  const parsed = CodeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const { code, percent, maxUses, expiresAt } = parsed.data;
  try {
    await db.discountCode.create({
      data: {
        code,
        percent,
        maxUses: maxUses === "" ? null : maxUses,
        expiresAt: expiresAt === "" ? null : new Date(`${expiresAt}T23:59:59-05:00`),
      },
    });
  } catch (error) {
    // Código repetido: se ignora (la lista muestra el que ya existe).
    if ((error as { code?: string }).code !== "P2002") throw error;
  }
  revalidatePath("/admin");
}

/** Activa o desactiva un código sin borrarlo (los pagos que lo usaron lo conservan). */
export async function toggleDiscountCode(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({ id: z.string().min(1).max(64), active: z.enum(["true", "false"]) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  await db.discountCode.updateMany({ where: { id: parsed.data.id }, data: { active: parsed.data.active === "true" } });
  revalidatePath("/admin");
}

