import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/skeleton";
import { db } from "@/lib/db";
import { MANAGE_TOKEN } from "@/lib/manage-token";
import { OptOutForm } from "./opt-out-form";

export const metadata: Metadata = { title: "Recordatorios para volver", robots: { index: false, follow: false } };
type Props = { params: Promise<{ token: string }> };

export default function OptOutPage(props: Props) {
  return <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-12">
    <Suspense fallback={<PageSkeleton rows={2} />}><OptOutContent {...props} /></Suspense>
  </main>;
}

async function OptOutContent({ params }: Props) {
  const { token } = await params;
  if (!MANAGE_TOKEN.test(token)) notFound();
  const visit = await db.appointment.findUnique({
    where: { manageToken: token },
    select: { shop: { select: { name: true } }, customer: { select: { returnRemindersOffAt: true } } },
  });
  if (!visit) notFound();
  return <OptOutForm token={token} shopName={visit.shop.name} optedOut={!!visit.customer.returnRemindersOffAt} />;
}
