import "server-only";
import { db } from "@/lib/db";
import { deletePublicImage } from "@/lib/storage";

const imageSelection = {
  id: true, logoUrl: true, coverUrl: true,
  barbers: { select: { photoUrl: true } },
  photos: { select: { url: true } },
} as const;

type Images = {
  logoUrl: string | null; coverUrl: string | null;
  barbers: { photoUrl: string | null }[]; photos: { url: string }[];
};

function urls(shop: Images) {
  return [shop.logoUrl, shop.coverUrl, ...shop.barbers.map(b => b.photoUrl), ...shop.photos.map(p => p.url)]
    .filter((url): url is string => Boolean(url));
}

/** El usuario es único dueño de otro negocio distinto del que confirmó. */
export class OtherShopsError extends Error {}

/**
 * Borra el usuario y, si es su único dueño, el negocio confirmado
 * (`confirmedShopId`). Se niega si borraría otro negocio sin confirmar.
 */
export async function deleteAccount(userId: string, confirmedShopId: string | null): Promise<void> {
  const candidates = await db.shop.findMany({
    where: { memberships: {
      some: { userId, role: "OWNER" }, none: { role: "OWNER", userId: { not: userId } },
    } },
    select: imageSelection,
  });
  const images = new Map(candidates.map(shop => [shop.id, urls(shop).sort()]));
  const removed = await db.$transaction(async tx => {
    const memberships = await tx.membership.findMany({
      where: { userId },
      select: { shopId: true, role: true, shop: { select: {
        ...imageSelection, isDemo: true, _count: { select: { memberships: { where: { role: "OWNER" } } } },
      } } },
    });
    if (memberships.some(({ shop }) => shop.isDemo)) {
      throw new Error("El negocio de demostración no se puede borrar.");
    }
    const removedUrls = new Set<string>();
    for (const { role, shopId, shop } of memberships) {
      if (role !== "OWNER") continue;
      if (shop._count.memberships > 1) {
        await tx.membership.delete({ where: { userId_shopId: { userId, shopId } } });
        continue;
      }
      if (shopId !== confirmedShopId) throw new OtherShopsError("Es único dueño de otro negocio.");
      const snapshot = images.get(shopId);
      const current = urls(shop).sort();
      // Una imagen o una membresía pudo cambiar entre la lectura y la transacción.
      if (!snapshot || current.length !== snapshot.length || current.some((url, i) => url !== snapshot[i])) {
        throw new Error("Los datos del negocio cambiaron. Vuelva a intentarlo.");
      }
      await tx.appointment.deleteMany({ where: { shopId } });
      await tx.shop.delete({ where: { id: shopId } });
      snapshot.forEach(url => removedUrls.add(url));
    }
    await tx.user.delete({ where: { id: userId } });
    return removedUrls;
  }, { isolationLevel: "Serializable", maxWait: 10_000, timeout: 30_000 });
  for (const url of removed) await deletePublicImage(url);
}

/**
 * Borra un negocio entero desde el panel de administración (no el de demostración).
 * Las cuentas de sus usuarios se conservan; las imágenes se borran al confirmar.
 */
export async function deleteShopAsAdmin(shopId: string): Promise<void> {
  const removed = await db.$transaction(async tx => {
    const shop = await tx.shop.findUnique({ where: { id: shopId }, select: { ...imageSelection, isDemo: true } });
    if (!shop) return [];
    if (shop.isDemo) throw new Error("El negocio de demostración no se puede borrar.");
    // Las citas van antes: el servicio no se puede borrar mientras tenga citas.
    await tx.appointment.deleteMany({ where: { shopId } });
    await tx.shop.delete({ where: { id: shopId } });
    return urls(shop);
  }, { isolationLevel: "Serializable", maxWait: 10_000, timeout: 30_000 });
  for (const url of removed) await deletePublicImage(url);
}
