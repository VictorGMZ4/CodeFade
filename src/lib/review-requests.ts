import "server-only";
import { randomBytes } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { sendReviewRequest } from "@/lib/notify";

export async function sendReviewRequests(now: Date, appUrl: string) {
  const hour = 3_600_000;
  const where = {
    status: { in: ["BOOKED", "COMPLETED"] },
    endsAt: { gte: new Date(+now - 72 * hour), lte: new Date(+now - hour) },
    shop: { isDemo: false },
    customer: { returnRemindersOffAt: null },
    OR: [{ contactEmail: { not: null } }, { customer: { email: { not: null } } }, { customer: { phone: { not: null } } }],
    reviewRequestedAt: null,
    review: null,
  } satisfies Prisma.AppointmentWhereInput;
  const candidates = await db.appointment.findMany({
    where, take: 50, orderBy: [{ endsAt: "asc" }, { id: "asc" }],
    select: { id: true, contactEmail: true, shop: { select: { name: true } },
      customer: { select: { name: true, phone: true, email: true } } },
  });
  let sent = 0;
  let failed = 0;
  for (const a of candidates) {
    try {
      const reviewToken = randomBytes(24).toString("base64url");
      const claimed = await db.appointment.updateMany({
        where: { ...where, id: a.id }, data: { reviewToken, reviewRequestedAt: now },
      });
      if (!claimed.count) continue;
      const results = await sendReviewRequest({
        customerName: a.customer.name, customerPhone: a.customer.phone,
        customerEmail: a.contactEmail ?? a.customer.email, shopName: a.shop.name,
        reviewUrl: `${appUrl.replace(/\/$/, "")}/resena/${reviewToken}`,
      });
      if (results.some(result => result.ok)) sent++;
      else failed++;
    } catch {
      failed++;
    }
  }
  return { sent, failed };
}
