import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { MANAGE_TOKEN } from "@/lib/manage-token";

export function reviewEligibility(reviewToken: string, now = new Date()) {
  return {
    reviewToken, endsAt: { gte: new Date(+now - 30 * 86_400_000), lte: now },
    status: { in: ["BOOKED", "COMPLETED"] },
  } satisfies Prisma.AppointmentWhereInput;
}

export function reviewVisit(token: string) {
  if (!MANAGE_TOKEN.test(token)) return null;
  return db.appointment.findFirst({
    where: reviewEligibility(token),
    select: { id: true, startsAt: true, shopId: true, customer: { select: { name: true } },
      shop: { select: { name: true, slug: true, timezone: true } },
      service: { select: { name: true } }, review: { select: { id: true } } },
  });
}

export async function reviewSummary(shopId: string, visibleOnly: boolean) {
  const result = await db.review.aggregate({
    where: { shopId, ...(visibleOnly && { hiddenAt: null }) }, _avg: { rating: true }, _count: true,
  });
  return { count: result._count, average: result._avg.rating?.toLocaleString("es-CO", {
    minimumFractionDigits: 1, maximumFractionDigits: 1,
  }) };
}

export function recentReviews(shopId: string, options: { visibleOnly: boolean; take: number; skip?: number }) {
  return db.review.findMany({
    where: { shopId, ...(options.visibleOnly && { hiddenAt: null }) },
    take: options.take, skip: options.skip, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, customerName: true, rating: true, comment: true, createdAt: true, hiddenAt: true },
  });
}
