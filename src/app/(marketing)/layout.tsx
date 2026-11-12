import type { ReactNode } from "react";
import { SiteFooter } from "../_marketing/site-footer";
import { SiteHeader } from "../_marketing/site-header";
import "../_landing/landing.css";
import "../_marketing/site.css";

// Páginas públicas (portada, negocios, funciones, precios) con la misma
// cabecera, el mismo pie y los estilos de la portada.
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lp flex-1 flex flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
