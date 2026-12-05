import type { Metadata } from "next";
import { Suspense } from "react";
import { Notice } from "@/components/ui";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar" };

type Props = { searchParams: Promise<{ restablecida?: string }> };

export default function LoginPage({ searchParams }: Props) {
  return (
    <>
      <h1 className="brand-display brand-display-md mb-8">Hola de nuevo</h1>
      <Suspense fallback={null}><ResetNotice searchParams={searchParams} /></Suspense>
      <LoginForm />
      <Link href="/recuperar" className="inline-block mt-5 text-accent-ink underline underline-offset-4">¿Olvidó su contraseña?</Link>
      <p className="text-[15px] text-muted mt-6">
        ¿Aún no tiene cuenta?{" "}
        <Link href="/registro" className="font-semibold text-accent-ink underline underline-offset-4">
          Cree su negocio
        </Link>
      </p>
    </>
  );
}

async function ResetNotice({ searchParams }: Props) {
  const { restablecida } = await searchParams;
  return restablecida === "1" ? <div className="mb-4"><Notice tone="ok">Contraseña actualizada. Ya puede ingresar.</Notice></div> : null;
}
