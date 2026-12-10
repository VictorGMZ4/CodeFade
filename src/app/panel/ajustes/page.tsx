import type { Metadata } from "next";
import { Suspense } from "react";
import { removeShopCover, removeShopLogo, saveShopCover, saveShopLogo } from "@/app/actions/photos";
import { PhotoPicker } from "@/components/photo";
import { PageSkeleton } from "@/components/skeleton";
import { buttonClass, Card, PageTitle } from "@/components/ui";
import { requireOwner } from "@/lib/auth";
import { CopyLink } from "../copy-link";
import { DeleteAccountForm } from "../delete-account-form";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Ajustes" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={2} />}>
      <SettingsPageContent />
    </Suspense>
  );
}

async function SettingsPageContent() {
  const { shop } = await requireOwner();
  const base = process.env.APP_URL ?? "";

  return (
    <>
      <PageTitle title="Ajustes" />
      <Card className="p-5 mb-6">
        <h2 className="font-medium mb-1">Su enlace de reservas</h2>
        <p className="text-sm text-muted mb-4">Póngalo en su bio de Instagram, en WhatsApp Business o en Google Maps.</p>
        <CopyLink url={`${base}/b/${shop.slug}`} />
      </Card>
      <Card className="p-5 mb-6 grid gap-6">
        <h2 className="font-medium -mb-2">Imagen del negocio</h2>
        <PhotoPicker
          label="Logo"
          hint="Se ve en su página de reservas. Se recorta en cuadrado."
          url={shop.logoUrl}
          fallback={shop.name.slice(0, 1).toUpperCase()}
          shape="square"
          upload={saveShopLogo}
          remove={removeShopLogo}
        />
        <PhotoPicker
          label="Portada"
          hint="Imagen ancha arriba de su página de reservas: el local, su equipo o un trabajo."
          url={shop.coverUrl}
          fallback=""
          shape="wide"
          upload={saveShopCover}
          remove={removeShopCover}
        />
      </Card>
      <Card className="p-5">
        <SettingsForm
          shop={{
            name: shop.name,
            businessType: shop.businessType,
            slug: shop.slug,
            phone: shop.phone ?? "",
            address: shop.address ?? "",
            slotMinutes: shop.slotMinutes,
            leadTimeMinutes: shop.leadTimeMinutes,
            bookingWindowDays: shop.bookingWindowDays,
            reminderHours: shop.reminderHours,
          }}
          base={base}
          brandColor={shop.brandColor ?? null}
        />
      </Card>
      <Card className="p-5 mt-6 grid justify-items-start gap-4">
        <h2 className="font-medium">Sus datos</h2>
        <p className="text-sm text-muted">Clientes, citas, servicios, equipo y pagos en archivos que se abren en Excel.</p>
        <a href="/panel/exportar" download className={buttonClass("secondary")}>Descargar mis datos (ZIP)</a>
        <DeleteAccountForm isOwner shopName={shop.name} />
      </Card>
    </>
  );
}
