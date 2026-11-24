import Link from "next/link";
import { edFont, edTitle } from "../_editorial/fonts";
import { BubbleMark } from "../_editorial/header";
import "../_editorial/editorial.css";
import "./auth.css";

// Tema de la portada: formulario en tarjeta blanca a la izquierda; en
// computador, la bandeja celeste con el titular a la derecha.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`ed auth-ed ${edFont.variable} ${edTitle.variable}`}>
      <div className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-10 lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center">
        <div>
          <Link href="/" className="auth-ed-mark press mb-8 lg:mb-10" aria-label="AppTuServicio, inicio">
            <span className="auth-ed-badge"><BubbleMark size={26} /></span>
            <span>AppTuServicio</span>
          </Link>
          <main className="brand-card p-6 sm:p-9 max-w-[480px]">{children}</main>
        </div>
        <div aria-hidden className="auth-ed-stage hidden lg:flex items-end h-[min(780px,calc(100svh-80px))] p-12">
          <p className="brand-display text-[clamp(56px,5.6vw,92px)]">
            Tus clientes reservan solos
          </p>
        </div>
      </div>
    </div>
  );
}
