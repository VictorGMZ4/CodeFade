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
import "./panel.css";

// El marco es estático; el nombre y la navegación se resuelven con la sesión.
// En computador: barra lateral de íconos y cabecera en píldora. En celular:
// cabecera arriba y la navegación en una píldora flotante abajo.
export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  const support = process.env.SUPPORT_WHATSAPP;
  return (
    <div className="pnl flex-1 flex flex-col">
      <aside className="pnl-rail" aria-label="Secciones del panel">
        <Link href="/panel" aria-label="Inicio del panel" className="pnl-rail-logo press">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15.5" rx="4" /><path d="M8 3v4M16 3v4M8.5 13.5l2.5 2.5 5-5" />
          </svg>
        </Link>
        <Suspense fallback={null}><SessionNav variant="rail" /></Suspense>
      </aside>

      <div className="flex-1 flex flex-col md:pl-[104px]">
        <header className="sticky top-0 z-20 pt-[calc(10px+env(safe-area-inset-top))] px-3 md:px-4">
          <div className="pnl-top mx-auto max-w-6xl">
            <Link href="/panel" className="min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-line">
              <span className="block text-[12px] font-medium text-muted leading-none">Su negocio</span>
              <span className="block font-display text-lg truncate leading-tight">
                <Suspense fallback={<Bar className="h-5 w-32" />}><ShopName /></Suspense>
              </span>
            </Link>
            <div className="ml-auto flex items-center gap-2">
              <Suspense fallback={null}><SessionNotices /></Suspense>
              {support && <a href={whatsappLink(support, "Hola, necesito ayuda con AppTuServicio.")} target="_blank" rel="noopener noreferrer" className="pnl-top-btn pnl-top-help press">Ayuda</a>}
              <form action={logout}>
                <button className="pnl-top-btn press">Salir</button>
              </form>
              <Suspense fallback={<span className="pnl-avatar" aria-hidden="true" />}><UserAvatar /></Suspense>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-12">
          <InstallBanner />
          <Suspense fallback={null}><PlanNotice /></Suspense>
          {children}
        </main>
      </div>

      <nav className="pnl-dock md:hidden" aria-label="Secciones del panel">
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

/** Iniciales de quien entró, en un círculo (como la foto de perfil de los ejemplos). */
async function UserAvatar() {
  const { user } = await requireShop();
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase() ?? "").join("") || "?";
  return <span className="pnl-avatar" title={user.name} aria-label={`Sesión de ${user.name}`} role="img">{initials}</span>;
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

async function SessionNav({ variant }: { variant: "rail" | "bottom" }) {
  const { role, barberId } = await requireShop();
  return <PanelNav variant={variant} role={role} barberId={barberId} />;
}
