"use server";

import { db } from "@/lib/db";
import { MANAGE_TOKEN } from "@/lib/manage-token";
import { clientIp, consume, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";

export async function optOut(token: string): Promise<{ ok: true } | { error: string }> {
  if (typeof token !== "string" || !MANAGE_TOKEN.test(token)) return { error: "El enlace no es válido." };
  const attempt = await consume(`baja:ip:${await clientIp()}`, 30, 60 * 60 * 1000);
  if (attempt.limited) return { error: RATE_LIMIT_MESSAGE };

  const visit = await db.appointment.findUnique({ where: { manageToken: token }, select: { customerId: true } });
  if (!visit) return { error: "El enlace no es válido." };
  await db.customer.updateMany({
    where: { id: visit.customerId, returnRemindersOffAt: null },
    data: { returnRemindersOffAt: new Date() },
  });
  return { ok: true };
}
