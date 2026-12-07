import type { Appointment, Barber, Customer, Payment, Service, Shop } from "@/generated/prisma/client";
import { PLANS } from "@/lib/billing";
import { businessTypeLabel } from "@/lib/business-types";
import { formatTime, localDay } from "@/lib/time";

type Cell = string | number | null | undefined;
type ExportData = {
  shop: Pick<Shop, "name" | "slug" | "businessType" | "phone" | "address" | "timezone" | "currency" | "plan" | "createdAt">;
  customers: Pick<Customer, "name" | "phone" | "email" | "notes" | "createdAt">[];
  services: Pick<Service, "name" | "durationMin" | "priceCents" | "active">[];
  barbers: Pick<Barber, "name" | "phone" | "active">[];
  payments: Pick<Payment, "createdAt" | "plan" | "months" | "amountCents" | "status">[];
  appointments: (Pick<Appointment, "startsAt" | "endsAt" | "status" | "source" | "priceCents" | "notes" | "rescheduleCount"> & {
    customer: Pick<Customer, "name" | "phone">; barber: Pick<Barber, "name">; service: Pick<Service, "name">;
  })[];
};

function escapeCell(cell: Cell): string {
  if (typeof cell !== "string") return String(cell ?? "");
  // Los WhatsApp ya normalizados (+573…) no son fórmulas: se dejan sin apóstrofo.
  const value = /^[=+@\t\r-]/.test(cell) && !/^\+\d{6,15}$/.test(cell) ? "'" + cell : cell;
  return /[;"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function toCsv(headers: string[], rows: Cell[][]): string {
  return "\uFEFF" + [headers, ...rows].map(row => row.map(escapeCell).join(";")).join("\r\n");
}

const appointmentStatus = { BOOKED: "Reservada", COMPLETED: "Atendida", CANCELLED: "Cancelada", NO_SHOW: "No asistió" };
const paymentStatus = { PENDING: "Pendiente", APPROVED: "Aprobado", DECLINED: "Rechazado", VOIDED: "Anulado", ERROR: "Error" };

export function buildExportFiles(data: ExportData, timezone: string): Record<string, string> {
  const { shop, customers, appointments, services, barbers, payments } = data;
  const day = (date: Date) => localDay(date, timezone);
  const time = (date: Date) => formatTime(date, timezone);
  return {
    "negocio.csv": toCsv(["nombre", "slug", "tipo", "teléfono", "dirección", "zona horaria", "moneda", "plan", "creado"], [
      [shop.name, shop.slug, businessTypeLabel(shop.businessType), shop.phone, shop.address, shop.timezone, shop.currency, PLANS[shop.plan].name, day(shop.createdAt)],
    ]),
    "clientes.csv": toCsv(["nombre", "whatsapp", "correo", "notas", "creado"],
      customers.map(c => [c.name, c.phone, c.email, c.notes, day(c.createdAt)])),
    "citas.csv": toCsv(["fecha", "hora", "fin", "estado", "origen", "cliente", "whatsapp cliente", "servicio", "profesional", "precio", "notas", "cambios"],
      appointments.map(a => [day(a.startsAt), time(a.startsAt), time(a.endsAt), appointmentStatus[a.status],
        a.source === "ONLINE" ? "En línea" : "Manual", a.customer.name, a.customer.phone,
        a.service.name, a.barber.name, a.priceCents / 100, a.notes, a.rescheduleCount])),
    "servicios.csv": toCsv(["nombre", "duración min", "precio", "activo"],
      services.map(s => [s.name, s.durationMin, s.priceCents / 100, s.active ? "Sí" : "No"])),
    "equipo.csv": toCsv(["nombre", "whatsapp", "activo"],
      barbers.map(b => [b.name, b.phone, b.active ? "Sí" : "No"])),
    "pagos.csv": toCsv(["fecha", "plan", "meses", "total", "estado"],
      payments.map(p => [day(p.createdAt), PLANS[p.plan].name, p.months, p.amountCents / 100, paymentStatus[p.status]])),
  };
}
