import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteShop } from "@/app/actions/admin";
import { PageSkeleton } from "@/components/skeleton";
import { Badge, buttonClass, Card, cx, inputClass, Notice } from "@/components/ui";
import { ADMIN_ACTION_LABEL, type AdminAction } from "@/lib/admin-audit";
import { requireAdmin } from "@/lib/auth";
import { billingStatus, billingVersion, paidBarbers, PLANS } from "@/lib/billing";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { localDay, localToUtc } from "@/lib/time";
import { AdminShell, BillingForms, dateFmt, dateTimeFmt, ExemptForm, StateBadge, StatTile } from "../../_components/admin-ui";

export const metadata: Metadata = { title: "Ficha del negocio · Administración", robots: { index: false, follow: false } };

const PAYMENT_LABEL = { PENDING: "Pendiente", APPROVED: "Aprobado", DECLINED: "Rechazado", VOIDED: "Anulado", ERROR: "Error" } as const;

export default function ShopDetailPage(props: PageProps<"/admin/negocios/[id]">) {
  return (
    <AdminShell current="/admin/negocios">
      <Suspense fallback={<PageSkeleton />}>
        <ShopDetail {...props} />
      </Suspense>
    </AdminShell>
  );
}

async function ShopDetail({ params, searchParams }: PageProps<"/admin/negocios/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const deleteFailed = (await searchParams).error === "borrar";
  const shop = await db.shop.findUnique({
    where: { id },
    include: {
      memberships: { include: { user: { select: { id: true, email: true, name: true, blockedAt: true } } }, orderBy: { role: "asc" } },
      barbers: { select: { id: true, name: true, active: true, phone: true }, orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 20, include: { discountCode: { select: { code: true } } } },
      _count: { select: { customers: true, appointments: true, services: { where: { active: true } } } },
    },
  });
  if (!shop) notFound();

  const now = new Date();
  const monthStart = localToUtc(`${localDay(now, shop.timezone).slice(0, 8)}01`, 0, shop.timezone);
  const [monthBookings, upcoming, lastBooking, history] = await Promise.all([
    db.appointment.count({ where: { shopId: shop.id, createdAt: { gte: monthStart } } }),
    db.appointment.count({ where: { shopId: shop.id, status: "BOOKED", startsAt: { gt: now } } }),
    db.appointment.findFirst({ where: { shopId: shop.id }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    db.adminAuditLog.findMany({ where: { shopId: shop.id }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const status = billingStatus(shop, now);
  const version = billingVersion(shop);
  const activeBarbers = shop.barbers.filter((b) => b.active).length;

  return (
    <>
      <Link href="/admin/negocios" className="text-sm text-muted underline underline-offset-4">← Negocios</Link>
      <div className="flex flex-wrap items-start justify-between gap-3 mt-3 mb-6">
        <div className="min-w-0">
          <h1 className="brand-display brand-display-md break-words">{shop.name}</h1>
          <p className="text-muted break-all">
            <a href={`/b/${shop.slug}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">/b/{shop.slug}</a>
            {shop.phone && ` · ${shop.phone}`} · Registro {dateFmt.format(shop.createdAt)}
          </p>
        </div>
        <StateBadge state={status.state} />
      </div>

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatTile label="Clientes" value={shop._count.customers} />
        <StatTile label="Citas en total" value={shop._count.appointments} hint={lastBooking ? `Última reserva ${dateFmt.format(lastBooking.createdAt)}` : "Sin reservas"} />
        <StatTile label="Reservas este mes" value={monthBookings} hint={`${upcoming} próximas`} />
        <StatTile label="Servicios activos" value={shop._count.services} />
      </dl>

      <section aria-labelledby="cobro" className="mb-8">
        <h2 id="cobro" className="font-display text-xl mb-3">Plan y cobro</h2>
        <Card className="p-5 grid gap-4">
          <p className="text-[15px]">
            Plan {PLANS[shop.plan].name} · {activeBarbers} de {status.maxBarbers ?? "∞"} profesionales activos
            {shop.trialEndsAt && ` · Prueba hasta ${dateFmt.format(shop.trialEndsAt)}`}
            {shop.paidUntil && ` · Pagado hasta ${dateFmt.format(shop.paidUntil)}`}
          </p>
          {status.maxBarbers !== null && activeBarbers > status.maxBarbers && (
            <p className="text-sm font-semibold text-danger">Tiene más profesionales activos de los que incluye su plan.</p>
          )}
          {shop.isDemo ? <p className="text-muted">El negocio de demostración no tiene cobro.</p> : (
            <>
              <BillingForms shopId={shop.id} plan={shop.plan} version={version} exempt={Boolean(shop.billingExemptAt)}
                barbers={paidBarbers(shop)} activeBarbers={activeBarbers} />
              <hr className="border-line" />
              <h3 className="font-semibold">Plan cortesía (exento de pagar)</h3>
              <ExemptForm shopId={shop.id} plan={shop.plan} version={version} exemptAt={shop.billingExemptAt} note={shop.billingExemptNote} />
            </>
          )}
        </Card>
      </section>

      <section aria-labelledby="equipo" className="mb-8">
        <h2 id="equipo" className="font-display text-xl mb-3">Cuentas y equipo</h2>
        <Card className="p-5 grid gap-4 text-[15px]">
          <ul className="grid gap-1.5">
            {shop.memberships.map(({ user, role }) => (
              <li key={user.id} className="flex flex-wrap items-center gap-2">
                <Badge>{role === "OWNER" ? "Dueño" : "Equipo"}</Badge>
                <span className="break-all">{user.name} · {user.email}</span>
                {user.blockedAt && <Badge className="bg-danger-soft text-danger">Bloqueado</Badge>}
                <Link href={`/admin/usuarios?q=${encodeURIComponent(user.email)}`} className="text-sm underline underline-offset-4">Gestionar</Link>
              </li>
            ))}
          </ul>
          <ul className="grid gap-1 text-muted">
            {shop.barbers.map((b) => (
              <li key={b.id}>{b.name}{b.phone && ` · ${b.phone}`}{!b.active && " · inactivo"}</li>
            ))}
          </ul>
        </Card>
      </section>

      <section aria-labelledby="pagos" className="mb-8">
        <h2 id="pagos" className="font-display text-xl mb-3">Pagos</h2>
        {shop.payments.length === 0 ? <p className="text-muted">Sin pagos en línea.</p> : (
          <ul className="grid gap-2">
            {shop.payments.map((p) => (
              <li key={p.id}>
                <Card className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>{dateFmt.format(p.createdAt)} · {PLANS[p.plan].name} · {p.months === 1 ? "1 mes" : `${p.months} meses`}{p.discountCode && ` · código ${p.discountCode.code}`}</span>
                  <span className="flex items-center gap-2 tabular-nums">
                    {formatPrice(p.amountCents, "COP")}
                    <Badge className={cx(p.status === "APPROVED" && "bg-ok-soft text-ok", ["DECLINED", "VOIDED", "ERROR"].includes(p.status) && "bg-danger-soft text-danger")}>{PAYMENT_LABEL[p.status]}</Badge>
                  </span>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="historial" className="mb-8">
        <h2 id="historial" className="font-display text-xl mb-3">Historial de administración</h2>
        {history.length === 0 ? <p className="text-muted">Sin cambios desde el panel de administración.</p> : (
          <ul className="grid gap-1 text-sm">
            {history.map((entry) => (
              <li key={entry.id}>{dateTimeFmt.format(entry.createdAt)} · {ADMIN_ACTION_LABEL[entry.action as AdminAction] ?? entry.action} · {entry.adminEmail}</li>
            ))}
          </ul>
        )}
      </section>

      {!shop.isDemo && (
        <section aria-labelledby="borrar">
          <h2 id="borrar" className="font-display text-xl mb-3 text-danger">Borrar el negocio</h2>
          <Card className="p-5 grid gap-3 ring-1 ring-danger/40">
            <p className="text-sm text-muted">
              Borra el negocio, su página de reservas, clientes, citas, equipo, fotos y pagos. No se puede deshacer.
              Las cuentas de sus usuarios se conservan, sin este negocio.
            </p>
            {deleteFailed && <Notice tone="error">No se pudo borrar: los datos cambiaron mientras se borraba. Inténtalo de nuevo.</Notice>}
            <form action={deleteShop} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <input type="hidden" name="shopId" value={shop.id} />
              <label className="grid gap-1 text-sm">Escribe la dirección del negocio para confirmar: <strong>{shop.slug}</strong>
                <input name="confirmation" required autoComplete="off" pattern={shop.slug} className={inputClass} />
              </label>
              <button className={buttonClass("danger")}>Borrar definitivamente</button>
            </form>
          </Card>
        </section>
      )}
    </>
  );
}
