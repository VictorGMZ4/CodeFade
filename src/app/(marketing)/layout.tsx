import type { ReactNode } from "react";
import { edFont, edTitle } from "../_editorial/fonts";
import { EditorialFooter } from "../_editorial/footer";
import { EditorialHeader } from "../_editorial/header";
import "../_editorial/editorial.css";
import "../_landing/landing.css";
import "../_marketing/site.css";
import "../_marketing/editorial-skin.css";

// Páginas públicas (negocios, funciones, precios) con la barra, el pie y el
// tema de la portada: el contenido (.lp) lleva la piel editorial (.lp-ed).
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`ed flex flex-col ${edFont.variable} ${edTitle.variable}`}>
      <EditorialHeader />
      <div className="lp lp-ed flex-1">{children}</div>
      <EditorialFooter />
    </div>
  );
}
