"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { deleteShopAsAdmin } from "@/lib/account-deletion";
import { logAdminAction, type AdminAction } from "@/lib/admin-audit";
import { requireAdmin } from "@/lib/auth";
import { barberOptions, billingVersion, checkoutBarberError, PLAN_IDS, renewPaidUntil } from "@/lib/billing";
import { db } from "@/lib/db";

const DAY_MS = 24 * 60 * 60 * 1000;
const EXTRA_TRIAL_DAYS = 7;

// `version` es la huella del cobro que vio el formulario: si otra petición
// (un doble clic, otra pestaña) ya cambió el negocio, no se aplica dos veces.
const Base = { shopId: z.string().min(1).max(64), version: z.string().max(80) };
const BillingSchema = z.discriminatedUnion("op", [
  // Registrar un pago: fija el plan y suma los meses pagados.
  z.object({
    op: z.literal("activate"), ...Base, plan: z.enum(PLAN_IDS), months: z.coerce.number().int().refine((m) => [1, 3, 6, 12].includes(m)),
    barbers: z.coerce.number().int(),
  }).refine((v) => barberOptions(v.plan).includes(v.barbers), { path: ["barbers"] }),
  z.object({ op: z.literal("extendTrial"), ...Base }),
  // Pausar: termina la prueba, el periodo pagado y la exención desde ya.
  z.object({ op: z.literal("pause"), ...Base }),
  // Plan cortesía: no paga hasta que se quite. El motivo solo lo ve el administrador.
  z.object({ op: z.literal("exempt"), ...Base, plan: z.enum(PLAN_IDS), note: z.string().trim().min(2).max(200) }),
  z.object({ op: z.literal("unexempt"), ...Base }),
]);

const OP_ACTION: Record<z.infer<typeof BillingSchema>["op"], AdminAction> = {
  activate: "shop.payment", extendTrial: "shop.extendTrial", pause: "shop.pause", exempt: "shop.exempt", unexempt: "shop.unexempt",
};

/** Cambios de cobro desde el panel de administración. Solo administradores. */
export async function updateShopBilling(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = BillingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const input = parsed.data;
  const shop = await db.shop.findUnique({
    where: { id: input.shopId },
    select: { name: true, paidUntil: true, trialEndsAt: true, plan: true, isDemo: true, billingExemptAt: true, barberSeats: true },
  });
  // El negocio demo no tiene cobro; y si el estado cambió desde que se abrió la página, no se repite.
  if (!shop || shop.isDemo || billingVersion(shop) !== input.version) return;
  // Igual que en «Mi plan»: no se registra un pago por menos profesionales de los activos.
  if (input.op === "activate") {
    const activeBarbers = await db.barber.count({ where: { shopId: input.shopId, active: true } });
    if (checkoutBarberError(input.plan, input.barbers, activeBarbers)) return;
  }
  const now = new Date();

  // La condición repite el estado leído: dos peticiones simultáneas no suman dos veces.
  const where = { id: input.shopId, plan: shop.plan, paidUntil: shop.paidUntil, trialEndsAt: shop.trialEndsAt, billingExemptAt: shop.billingExemptAt, barberSeats: shop.barberSeats };
  const data = (() => {
    switch (input.op) {
      case "activate":
        return { plan: input.plan, barberSeats: input.barbers, paidUntil: renewPaidUntil(shop, input.plan, input.months, now, input.barbers) };
      case "extendTrial": {
        const base = shop.trialEndsAt && shop.trialEndsAt > now ? shop.trialEndsAt : now;
        return { trialEndsAt: new Date(base.getTime() + EXTRA_TRIAL_DAYS * DAY_MS) };
      }
      case "pause":
        return { paidUntil: null, trialEndsAt: now, billingExemptAt: null, billingExemptNote: null };
      case "exempt":
        return { plan: input.plan, barberSeats: null, billingExemptAt: shop.billingExemptAt ?? now, billingExemptNote: input.note };
      case "unexempt":
        return { billingExemptAt: null, billingExemptNote: null };
    }
  })();
  const updated = await db.shop.updateMany({ where, data });
  if (updated.count) {
    const details = {
      ...("plan" in input ? { plan: input.plan } : {}),
      ...("months" in input ? { months: input.months } : {}),
      ...("barbers" in input ? { barbers: input.barbers } : {}),
      ...("note" in input ? { note: input.note } : {}),
    };
    await logAdminAction({ adminEmail: admin.email, action: OP_ACTION[input.op], shopId: input.shopId, shopName: shop.name, details });
  }
  revalidatePath("/admin", "layout");
}

const DeleteSchema = z.object({ shopId: z.string().min(1).max(64), confirmation: z.string().trim().max(80) });

/**
 * Borra un negocio con todos sus datos. Se confirma escribiendo su dirección
 * (slug). Las cuentas de sus usuarios se conservan, sin ese negocio.
 */
export async function deleteShop(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = DeleteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const shop = await db.shop.findUnique({
    where: { id: parsed.data.shopId },
    select: { id: true, name: true, slug: true, isDemo: true, plan: true, _count: { select: { appointments: true, customers: true, payments: true } } },
  });
  if (!shop || shop.isDemo || parsed.data.confirmation.toLowerCase() !== shop.slug) return;
  try {
    await deleteShopAsAdmin(shop.id);
  } catch (error) {
    // Una carrera (p. ej. una reserva a la vez) revierte el borrado: se puede reintentar.
    console.error("[admin] No se pudo borrar el negocio.", shop.id, error);
    redirect(`/admin/negocios/${shop.id}?error=borrar`);
  }
  await logAdminAction({
    adminEmail: admin.email, action: "shop.delete", shopId: shop.id, shopName: shop.name,
    details: { slug: shop.slug, plan: shop.plan, ...shop._count },
  });
  revalidatePath("/admin", "layout");
  redirect("/admin/negocios");
}

const CodeSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/),
  percent: z.coerce.number().int().min(1).max(100),
  maxUses: z.union([z.literal(""), z.coerce.number().int().min(1).max(100_000)]),
  expiresAt: z.union([z.literal(""), z.iso.date()]),
});

/** Crea un código de descuento. Vence al final del día elegido (hora de Bogotá). */
export async function createDiscountCode(formData: FormData) {
  const admin = await requireAdmin();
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
    await logAdminAction({ adminEmail: admin.email, action: "code.create", details: { code, percent } });
  } catch (error) {
    // Código repetido: se ignora (la lista muestra el que ya existe).
    if ((error as { code?: string }).code !== "P2002") throw error;
  }
  revalidatePath("/admin", "layout");
}

/** Activa o desactiva un código sin borrarlo (los pagos que lo usaron lo conservan). */
export async function toggleDiscountCode(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = z.object({ id: z.string().min(1).max(64), active: z.enum(["true", "false"]) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const active = parsed.data.active === "true";
  const updated = await db.discountCode.updateMany({ where: { id: parsed.data.id }, data: { active } });
  if (updated.count) await logAdminAction({ adminEmail: admin.email, action: "code.toggle", details: { id: parsed.data.id, active } });
  revalidatePath("/admin", "layout");
}
