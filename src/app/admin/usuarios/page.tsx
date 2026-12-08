import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logoutUserEverywhere, sendUserResetLink, setUserBlocked } from "@/app/actions/admin-users";
import { PageSkeleton } from "@/components/skeleton";
import { Badge, buttonClass, Card, inputClass, PageTitle } from "@/components/ui";
import { isAdminEmail } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { AdminShell, dateFmt } from "../_components/admin-ui";

export const metadata: Metadata = { title: "Usuarios · Administración", robots: { index: false, follow: false } };

const MAX_USERS = 100;

export default function UsersPage(props: PageProps<"/admin/usuarios">) {
  return (
    <AdminShell current="/admin/usuarios">
      <Suspense fallback={<PageSkeleton />}>
        <UserList {...props} />
      </Suspense>
    </AdminShell>
  );
}

async function UserList({ searchParams }: PageProps<"/admin/usuarios">) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const blockedOnly = params.bloqueados === "1";

  const where: Prisma.UserWhereInput = {
    ...(q ? { OR: [{ email: { contains: q.toLowerCase() } }, { name: { contains: q, mode: "insensitive" } }] } : {}),
    ...(blockedOnly ? { blockedAt: { not: null } } : {}),
  };
  const users = await db.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: MAX_USERS,
    select: {
      id: true, name: true, email: true, createdAt: true, blockedAt: true,
      memberships: { select: { role: true, shop: { select: { id: true, name: true } } } },
    },
  });

  return (
    <>
      <PageTitle title="Usuarios" description="Cuentas de dueños y profesionales. Envía un enlace de contraseña, cierra sus sesiones o bloquea su acceso." />
      <form method="get" className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end mb-6">
        <label className="grid gap-1 text-sm">Buscar
          <input name="q" defaultValue={q} placeholder="Correo o nombre" className={inputClass} />
        </label>
        <label className="flex items-center gap-2 text-sm h-12">
          <input type="checkbox" name="bloqueados" value="1" defaultChecked={blockedOnly} className="size-5" /> Solo bloqueados
        </label>
        <button className={buttonClass("secondary")}>Buscar</button>
      </form>

      {users.length === 0 ? <p className="text-muted">No hay usuarios con esa búsqueda.</p> : (
        <ul className="grid gap-2">
          {users.map((user) => {
            const self = user.id === admin.id;
            return (
              <li key={user.id}>
                <Card className="p-5 grid gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold break-all">{user.name} · {user.email}</p>
                      <p className="text-sm text-muted">
                        Registro {dateFmt.format(user.createdAt)} ·{" "}
                        {user.memberships.length === 0 ? "sin negocio" : user.memberships.map(({ role, shop }, i) => (
                          <span key={shop.id}>
                            {i > 0 && ", "}
                            <Link href={`/admin/negocios/${shop.id}`} className="underline underline-offset-4">{shop.name}</Link> ({role === "OWNER" ? "dueño" : "equipo"})
                          </span>
                        ))}
                      </p>
                    </div>
                    <span className="flex gap-1.5">
                      {isAdminEmail(user.email) && <Badge>Administrador</Badge>}
                      {user.blockedAt && <Badge className="bg-danger-soft text-danger">Bloqueado desde {dateFmt.format(user.blockedAt)}</Badge>}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!user.blockedAt && (
                      <form action={sendUserResetLink}>
                        <input type="hidden" name="userId" value={user.id} />
                        <button className={buttonClass("secondary", "h-10")}>Enviar enlace de contraseña</button>
                      </form>
                    )}
                    {!self && (
                      <form action={logoutUserEverywhere}>
                        <input type="hidden" name="userId" value={user.id} />
                        <button className={buttonClass("secondary", "h-10")}>Cerrar sus sesiones</button>
                      </form>
                    )}
                    {!self && !isAdminEmail(user.email) && (
                      <form action={setUserBlocked}>
                        <input type="hidden" name="userId" value={user.id} />
                        <input type="hidden" name="blocked" value={String(!user.blockedAt)} />
                        <button className={buttonClass(user.blockedAt ? "secondary" : "danger", "h-10")}>{user.blockedAt ? "Desbloquear" : "Bloquear acceso"}</button>
                      </form>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      {users.length === MAX_USERS && <p className="text-sm text-muted mt-4">Se muestran los {MAX_USERS} más recientes; afina la búsqueda para ver otros.</p>}
    </>
  );
}
