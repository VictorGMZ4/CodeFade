import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { Button, Notice } from "@/components/ui";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Acceso en pausa" };

export default function PaginaAccesoPausado() {
  return <Suspense fallback={<p>Cargando…</p>}><AvisoDePausa /></Suspense>;
}

async function AvisoDePausa() {
  const usuario = await getUser();
  if (!usuario) redirect("/ingresar");

  return (
    <>
      <h1 className="brand-display brand-display-md mb-8">Su acceso está en pausa</h1>
      <Notice>
        El negocio cambió a un plan que no incluye accesos para el equipo. Su cuenta se conserva
        y volverá a funcionar cuando el negocio active el plan Equipo o Pro. Si tiene dudas, consulte con el dueño.
      </Notice>
      <form action={logout} className="mt-6">
        <Button type="submit">Salir</Button>
      </form>
    </>
  );
}
