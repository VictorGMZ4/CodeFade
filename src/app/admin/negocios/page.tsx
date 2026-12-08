import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { buttonClass, Card, inputClass, PageTitle } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { billingStatus, PLANS, type BillingStatus } from "@/lib/billing";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { AdminShell, dateFmt, selectClass, STATE_LABEL, StateBadge } from "../_components/admin-ui";

export const metadata: Metadata = { title: "Negocios · Administración", robots: { index: false, follow: false } };

const MAX_SHOPS = 200;
const STATES = ["ACTIVE", "EXEMPT", "TRIAL", "EXPIRED", "DEMO"] as const;

export default function ShopsPage(props: PageProps<"/admin/negocios">) {
  return (
    <AdminShell current="/admin/negocios">
      <Suspense fallback={<PageSkeleton />}>
        <ShopList {...props} />
      </Suspense>
    </AdminShell>
  );
}

async function ShopList({ searchParams }: PageProps<"/admin/negocios">) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const state = STATES.find((s) => s === params.estado);

  // Busca por nombre, dirección, teléfono o correo de cualquier miembro.
  const digits = q.replace(/\D/g, "");
  const where: Prisma.ShopWhereInput = q ? { OR: [
    { name: { contains: q, mode: "insensitive" } },
    { slug: { contains: q.toLowerCase() } },
    ...(digits.length >= 4 ? [{ phone: { contains: digits } }] : []),
    { memberships: { some: { user: { email: { contains: q.toLowerCase() } } } } },
  ] } : {};
  const shops = await db.shop.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: MAX_SHOPS,
    select: {
      id: true, name: true, slug: true, createdAt: true, isDemo: true, plan: true, trialEndsAt: true, paidUntil: true, billingExemptAt: true,
      _count: { select: { barbers: { where: { active: true } } } },
      memberships: { where: { role: "OWNER" }, take: 1, select: { user: { select: { email: true } } } },
    },
  });
  const now = new Date();
  const rows = shops.map((shop) => ({ ...shop, status: billingStatus(shop, now) }))
    .filter((row) => !state || row.status.state === state);

  return (
    <>
      <PageTitle title="Negocios" description="Busca un negocio y abre su ficha para cambiar su plan, darle cortesía o borrarlo." />
      <form method="get" className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end mb-6">
        <label className="grid gap-1 text-sm">Buscar
          <input name="q" defaultValue={q} placeholder="Nombre, dirección, teléfono o correo" className={inputClass} />
        </label>
        <label className="grid gap-1 text-sm">Estado
          <select name="estado" defaultValue={state ?? ""} className={selectClass}>
            <option value="">Todos</option>
            {STATES.map((s) => <option key={s} value={s}>{STATE_LABEL[s as BillingStatus["state"]]}</option>)}
          </select>
        </label>
        <button className={buttonClass("secondary")}>Buscar</button>
      </form>

      {rows.length === 0 ? <p className="text-muted">No hay negocios con esa búsqueda.</p> : (
        <ul className="grid gap-2">
          {rows.map((shop) => (
            <li key={shop.id}>
              <Link href={`/admin/negocios/${shop.id}`} className="press block">
                <Card className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 hover:border-accent-line">
                  <span className="min-w-0">
                    <span className="font-display text-lg block break-words">{shop.name}</span>
                    <span className="text-sm text-muted break-all">
                      /b/{shop.slug} · {shop.memberships[0]?.user.email ?? "sin dueño"} · Plan {PLANS[shop.plan].name} · {shop._count.barbers} activos · Registro {dateFmt.format(shop.createdAt)}
                    </span>
                  </span>
                  <StateBadge state={shop.status.state} />
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {shops.length === MAX_SHOPS && <p className="text-sm text-muted mt-4">Se muestran los {MAX_SHOPS} más recientes; afina la búsqueda para ver otros.</p>}
    </>
  );
}
