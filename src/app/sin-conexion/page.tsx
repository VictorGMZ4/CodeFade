import type { Metadata } from "next";
import { RetryWhenOnline } from "./retry";

export const metadata: Metadata = { title: "Sin conexión", robots: { index: false, follow: false } };

// Página que la app instalada muestra cuando no hay internet. Es estática: el
// service worker (public/sw.js) la guarda al instalarse y la sirve sin red.
export default function SinConexion() {
  return (
    <main className="flex-1 flex items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-surface shadow-card p-6 sm:p-9">
        <p className="text-muted mb-3">Sin conexión</p>
        <h1 className="brand-display brand-display-md mb-4">No hay internet</h1>
        <p className="text-muted mb-6">
          Revisa tu señal o el wifi. Tu agenda está guardada en línea: en cuanto vuelva la conexión, la página se
          abrirá sola con los datos al día.
        </p>
        <RetryWhenOnline />
      </div>
    </main>
  );
}
