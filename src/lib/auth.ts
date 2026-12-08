import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";
import { isAdminEmail } from "@/lib/admin";
import { hasAdminSession } from "@/lib/admin-session";
import { featureShop, hasFeature } from "@/lib/plan-features";

/** Usuario autenticado o null. Se memoiza por petición. */
export const getUser = cache(async () => {
  const session = await readSession();
  if (!session) return null;
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, mustChangePassword: true, sessionVersion: true, blockedAt: true },
  });
  // Cambiar o recuperar la contraseña sube la versión y cierra las demás sesiones.
  // Un usuario bloqueado por el administrador queda sin sesión.
  return user && !user.blockedAt && user.sessionVersion === session.version ? user : null;
});

/**
 * Barbería que administra el usuario actual. Toda acción del panel debe pasar
 * por aquí: es lo que garantiza que una barbería no toque datos de otra.
 */
export const requireShop = cache(async () => {
  const user = await getUser();
  if (!user) redirect("/ingresar");
  if (user.mustChangePassword) redirect("/cambiar-contrasena");

  // Cargar cada negocio con el profesional vinculado al usuario, si lo hay.
  const memberships = await db.membership.findMany({
    where: { userId: user.id },
    include: { shop: { include: { barbers: { where: { userId: user.id }, select: { id: true, phone: true, active: true }, take: 1 } } } },
    orderBy: { shop: { createdAt: "asc" } },
  });
  if (!memberships.length) redirect("/registro");

  const membership = memberships.find(({ role, shop }) =>
    role === "OWNER" || hasFeature(featureShop(shop), "staffAccess")
  );
  if (!membership) redirect("/acceso-pausado");

  const { barbers, ...shop } = membership.shop;
  const barber = barbers[0] ?? null;
  const linkedBarber = membership.role === "OWNER" || barber?.active ? barber : null;
  return {
    user, shop, role: membership.role, barberId: linkedBarber?.id ?? null,
    // false si el usuario atiende como profesional y aún no tiene WhatsApp.
    hasWhatsApp: !linkedBarber || Boolean(linkedBarber.phone),
    isOwner: membership.role === "OWNER",
  };
});

/** Solo administradores. A los demás se les responde 404 para no revelar la página. */
export const requireAdminIdentity = cache(async () => {
  const user = await getUser();
  if (!user) redirect("/ingresar");
  if (!isAdminEmail(user.email)) notFound();
  return user;
});

/** Administrador que además confirmó el código enviado a su correo (sesión de 12 horas). */
export const requireAdmin = cache(async () => {
  const user = await requireAdminIdentity();
  if (!(await hasAdminSession(user.id, user.sessionVersion))) redirect("/admin/verificar");
  return user;
});

/** Acceso exclusivo del dueño para páginas del panel. */
export async function requireOwner() {
  const context = await requireShop();
  if (!context.isOwner) redirect("/panel");
  return context;
}
