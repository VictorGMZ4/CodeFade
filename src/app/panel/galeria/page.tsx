import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Notice, PageTitle } from "@/components/ui";
import { requireShop } from "@/lib/auth";
import { getShopGallery } from "@/lib/photos";
import { GalleryManager } from "./gallery-manager";
import { featureError, featureShop } from "@/lib/plan-features";
import { PlanUpsell } from "@/components/plan-upsell";

export const metadata: Metadata = { title: "Galería" };

const GALLERY_MAX = 12;

export default function GalleryPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <GalleryContent />
    </Suspense>
  );
}

async function GalleryContent() {
  const { shop, isOwner, barberId } = await requireShop();
  if (!isOwner && !barberId) return <Notice>Su cuenta no está vinculada a ningún profesional. Pídaselo al dueño.</Notice>;
  const photos = await getShopGallery(shop.id);
  // Sin galería en el plan: las fotos que ya había se ven y se pueden borrar, pero no se suben nuevas.
  const blocked = featureError(featureShop(shop), "gallery");

  return (
    <>
      <PageTitle
        title="Galería"
        description={`Fotos de sus trabajos y del local en su página de reservas. ${photos.length} de ${GALLERY_MAX}.`}
      />
      {blocked && <div className="mb-4"><PlanUpsell message={blocked} /></div>}
      <GalleryManager
        canAdd={!blocked}
        max={GALLERY_MAX}
        photos={photos.map((p) => ({
          id: p.id,
          url: p.url,
          author: p.barber?.name ?? null,
          canDelete: isOwner || (barberId !== null && p.barberId === barberId),
        }))}
      />
    </>
  );
}
