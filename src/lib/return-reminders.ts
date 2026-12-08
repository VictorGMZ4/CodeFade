import "server-only";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { sendReturnReminder } from "@/lib/notify";
import { featureShop, hasFeature, PLAN_FEATURES } from "@/lib/plan-features";
import { PLAN_IDS, type BillingShop } from "@/lib/billing";

type Candidate = BillingShop & {
  id: string; manageToken: string; startsAt: Date; serviceId: string; returnAfterDays: number;
  slug: string; shopName: string; serviceName: string;
  customerName: string; customerPhone: string | null; customerEmail: string | null;
};
type Result = { sent: number; failures: { id: string; detail?: string }[] };

// Pocos por pasada: se envían uno a uno dentro del mismo cron que los recordatorios de cita.
const BATCH = 50;

function candidates(now: Date) {
  const plans = PLAN_IDS.filter(plan => PLAN_FEATURES[plan].includes("returnReminders"));
  return db.$queryRaw<Candidate[]>(Prisma.sql`
    SELECT a.id, a."startsAt", a."manageToken", a."serviceId", v."returnAfterDays",
      v.name AS "serviceName", s.name AS "shopName", s.slug, s.plan, s."trialEndsAt", s."paidUntil", s."billingExemptAt",
      c.name AS "customerName", c.phone AS "customerPhone", c.email AS "customerEmail"
    FROM "Appointment" a JOIN "Shop" s ON s.id = a."shopId"
    JOIN "Service" v ON v.id = a."serviceId"
    JOIN "Customer" c ON c.id = a."customerId" AND c."shopId" = s.id
    WHERE a."returnReminderSentAt" IS NULL AND c."returnRemindersOffAt" IS NULL
      AND (NULLIF(c.phone, '') IS NOT NULL OR NULLIF(c.email, '') IS NOT NULL)
      AND NOT s."isDemo" AND ((s.plan::text IN (${Prisma.join(plans)}) AND (s."paidUntil" > ${now} OR s."billingExemptAt" IS NOT NULL))
        OR (s."billingExemptAt" IS NULL AND s."trialEndsAt" > ${now} AND (s."paidUntil" IS NULL OR s."paidUntil" <= ${now})))
      AND (a.status = 'COMPLETED' OR (a.status = 'BOOKED' AND a."endsAt" < ${now}))
      AND a."startsAt" + v."returnAfterDays" * interval '1 day' <= ${now}
      AND a."startsAt" + v."returnAfterDays" * interval '1 day' > ${now}::timestamp - interval '14 days'
      -- Cota fija (7 a 180 días + 14 de margen) para que el índice acote la búsqueda.
      -- ::timestamp: sin él, Postgres toma el parámetro sumado a un interval como interval.
      AND a."startsAt" <= ${now}::timestamp - interval '7 days' AND a."startsAt" > ${now}::timestamp - interval '194 days'
      AND NOT EXISTS (
        SELECT 1 FROM "Appointment" b WHERE b."shopId" = s.id AND b."customerId" = c.id
          AND ((b.status = 'BOOKED' AND b."startsAt" > ${now}) OR
            ((b."startsAt", b.id) > (a."startsAt", a.id) AND
              (b.status = 'COMPLETED' OR (b.status = 'BOOKED' AND b."endsAt" < ${now})))))
    ORDER BY a."startsAt", a.id LIMIT ${BATCH}
  `);
}

async function deliver(a: Candidate, now: Date, appUrl: string) {
  const claimed = await db.appointment.updateMany({
    where: { id: a.id, startsAt: a.startsAt, returnReminderSentAt: null,
      OR: [{ status: "COMPLETED" }, { status: "BOOKED", endsAt: { lt: now } }],
      service: { id: a.serviceId, returnAfterDays: a.returnAfterDays },
      customer: { returnRemindersOffAt: null, appointments: { none: { OR: [
        { status: "BOOKED", startsAt: { gt: now } },
        { AND: [
          { OR: [{ startsAt: { gt: a.startsAt } }, { startsAt: a.startsAt, id: { gt: a.id } }] },
          { OR: [{ status: "COMPLETED" }, { status: "BOOKED", endsAt: { lt: now } }] },
        ] },
      ] } } },
    },
    data: { returnReminderSentAt: now },
  });
  if (!claimed.count) return false;
  // Un solo intento: si ningún canal envía, la marca se queda. Así un fallo que se
  // repite (plantilla de Meta sin aprobar, número inválido) no tapa a los demás
  // clientes ni insiste con alguien; volverá a contar desde su próxima visita.
  const results = await sendReturnReminder({
      customerName: a.customerName, customerPhone: a.customerPhone, customerEmail: a.customerEmail,
      serviceName: a.serviceName, shopName: a.shopName,
      bookingUrl: `${appUrl}/b/${a.slug}?servicio=${encodeURIComponent(a.serviceId)}`,
      optOutUrl: `${appUrl}/baja/${a.manageToken}`,
    });
  if (results.some(result => result.ok)) return true;
  throw new Error(results.map(result => result.detail).filter(Boolean).join(" | ") || "Ningún canal pudo enviar el recordatorio.");
}

export async function sendReturnReminders(now: Date, appUrl: string): Promise<Result> {
  const result: Result = { sent: 0, failures: [] };
  for (const a of await candidates(now)) {
    if (!hasFeature(featureShop(a, now), "returnReminders")) continue;
    try {
      if (await deliver(a, now, appUrl.replace(/\/$/, ""))) result.sent++;
    } catch (error) {
      result.failures.push({ id: a.id, detail: error instanceof Error ? error.message : String(error) });
    }
  }
  return result;
}
