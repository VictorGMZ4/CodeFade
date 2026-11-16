"use client";

import { useEffect } from "react";
import { buttonClass } from "@/components/ui";

/** Vuelve a la página que se quería abrir en cuanto regresa la conexión. */
export function RetryWhenOnline() {
  useEffect(() => {
    const retry = () => window.location.reload();
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, []);

  return (
    <button type="button" className={buttonClass("primary")} onClick={() => window.location.reload()}>
      Reintentar
    </button>
  );
}
