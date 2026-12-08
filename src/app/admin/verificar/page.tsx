import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Card } from "@/components/ui";
import { requireAdminIdentity } from "@/lib/auth";
import { AdminCodeForm } from "./code-form";

export const metadata: Metadata = { title: "Código de administrador", robots: { index: false, follow: false } };

export default function VerifyAdminPage() {
  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-16">
      <Link href="/panel" className="press inline-block text-[22px] font-bold tracking-[-0.02em] mb-6">AppTuServicio</Link>
      <Suspense fallback={<PageSkeleton />}>
        <VerifyContent />
      </Suspense>
    </main>
  );
}

async function VerifyContent() {
  const user = await requireAdminIdentity();
  return (
    <Card className="p-6 grid gap-4">
      <h1 className="font-display text-2xl">Confirme que es usted</h1>
      <p className="text-muted">Le enviaremos un código de 6 dígitos a <strong className="text-ink break-all">{user.email}</strong>. Vence en 10 minutos y la sesión de administrador dura 12 horas.</p>
      <AdminCodeForm />
    </Card>
  );
}
