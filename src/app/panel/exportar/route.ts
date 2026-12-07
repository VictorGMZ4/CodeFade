import { strToU8, zipSync } from "fflate";
import { requireOwner } from "@/lib/auth";
import { buildExportFiles } from "@/lib/data-export";
import { db } from "@/lib/db";
import { consume, PANEL_RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { localDay } from "@/lib/time";

export async function GET() {
  const { shop } = await requireOwner();
  const { limited } = await consume(`export:shop:${shop.id}`, 5, 15 * 60 * 1000);
  if (limited) return new Response(PANEL_RATE_LIMIT_MESSAGE, { status: 429, headers: { "Cache-Control": "no-store" } });

  const where = { shopId: shop.id };
  const [customers, appointments, services, barbers, payments] = await db.$transaction([
    db.customer.findMany({ where, orderBy: { name: "asc" }, select: {
      name: true, phone: true, email: true, notes: true, createdAt: true,
    } }),
    db.appointment.findMany({ where, orderBy: { startsAt: "asc" }, select: {
      startsAt: true, endsAt: true, status: true, source: true, priceCents: true, notes: true, rescheduleCount: true,
      customer: { select: { name: true, phone: true } }, barber: { select: { name: true } }, service: { select: { name: true } },
    } }),
    db.service.findMany({ where, orderBy: { name: "asc" }, select: { name: true, durationMin: true, priceCents: true, active: true } }),
    db.barber.findMany({ where, orderBy: { name: "asc" }, select: { name: true, phone: true, active: true } }),
    db.payment.findMany({ where, orderBy: { createdAt: "asc" }, select: { createdAt: true, plan: true, months: true, amountCents: true, status: true } }),
  ], { isolationLevel: "RepeatableRead" });
  const files = buildExportFiles({ shop, customers, appointments, services, barbers, payments }, shop.timezone);
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([name, csv]) => [name, strToU8(csv)])));
  return new Response(new Uint8Array(zip), { headers: {
    "Content-Type": "application/zip",
    "Content-Disposition": `attachment; filename="${shop.slug}-datos-${localDay(new Date(), shop.timezone)}.zip"`,
    "Cache-Control": "no-store",
  } });
}
