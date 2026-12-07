import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { Bar } from "@/components/skeleton";
import { requireShop } from "@/lib/auth";
import { billingStatus } from "@/lib/billing";
import { whatsappLink } from "@/lib/notify";
import { InstallBanner } from "./install-banner";
import { PanelNav } from "./nav";
import { NotificationBell } from "./notification-bell";

// El marco es estático; el nombre y la navegación se resuelven con la sesión.
export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  const support = process.env.SUPPORT_WHATSAPP;
  const headerLink = "press text-sm text-field-muted hover:text-field-ink rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand";
  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-20 bg-field text-field-ink pt-[env(safe-area-inset-top)]">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-6">
          <Link href="/panel" className="font-display text-lg truncate rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
            <Suspense fallback={<Bar className="h-5 w-32" />}>
              <ShopName />
            </Suspense>
          </Link>
          <div className="hidden md:block flex-1">
            <Suspense fallback={<Link href="/panel">Agenda</Link>}><SessionNav variant="top" /></Suspense>
          </div>
          <div className="ml-auto md:ml-0 flex items-center gap-2">
            <Suspense fallback={null}><SessionNotices /></Suspense>
            {support && <a href={whatsappLink(support, "Hola, necesito ayuda con AppTuServicio.")} target="_blank" rel="noopener noreferrer" className={headerLink}>Ayuda</a>}
            <form action={logout}>
              <button className={headerLink}>Salir</button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-12">
        <InstallBanner />
        <Suspense fallback={null}><PlanNotice /></Suspense>
        {children}
      </main>

      <nav className="md:hidden fixed inset-x-0 bottom-0 z-20 bg-surface/95 backdrop-blur border-t border-line pb-[env(safe-area-inset-bottom)]">
        <Suspense fallback={<Link href="/panel" className="block p-3 text-center">Agenda</Link>}><SessionNav variant="bottom" /></Suspense>
      </nav>
    </div>
  );
}

async function ShopName() {
  const { shop, user, hasWhatsApp } = await requireShop();
  if (user.mustChangePassword) redirect("/cambiar-contrasena");
  if (!hasWhatsApp) redirect("/completar-whatsapp");
  return shop.name;
}

// Aviso del plan: la prueba y sus días, o la pausa si no hay plan activo.
// Al profesional solo se le avisa de la pausa, porque el pago lo hace el dueño.
const NOTICE_DAYS = 5;
async function PlanNotice() {
  const { shop, isOwner } = await requireShop();
  const status = billingStatus(shop);
  const days = status.daysLeft === 1 ? "1 día" : `${status.daysLeft} días`;
  let text: string | null = null;
  if (status.state === "EXPIRED") {
    text = isOwner ? "Su plan no está activo: su página no recibe reservas nuevas." : "El negocio no está recibiendo reservas en línea. Avise al dueño.";
  } else if (isOwner && status.state === "TRIAL") {
    text = `Prueba gratis: le quedan ${days}.`;
  } else if (isOwner && status.state === "ACTIVE" && status.daysLeft <= NOTICE_DAYS) {
    text = `Su plan vence en ${days}.`;
  }
  if (!text) return null;
  const expired = status.state === "EXPIRED";
  return (
    <div role={expired ? "alert" : "status"} className={`mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl px-4 py-3 text-[15px] ${expired ? "bg-danger-soft text-danger" : "bg-accent text-ink"}`}>
      <p className="font-semibold">{text}</p>
      {isOwner && <Link href="/panel/plan" className="press font-semibold underline underline-offset-4">{expired ? "Activar mi plan" : "Ver planes"}</Link>}
    </div>
  );
}

async function SessionNotices() {
  const { barberId } = await requireShop();
  return barberId ? <NotificationBell key={barberId} /> : null;
}

async function SessionNav({ variant }: { variant: "top" | "bottom" }) {
  const { role, barberId } = await requireShop();
  return <PanelNav variant={variant} role={role} barberId={barberId} />;
}
