import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Card, Notice, PageTitle } from "@/components/ui";
import { reviewVisit } from "@/lib/reviews";
import { formatDayLong } from "@/lib/time";
import { ReviewForm } from "./review-form";

export const metadata: Metadata = { title: "Califica tu visita", robots: { index: false, follow: false } };
type Props = { params: Promise<{ token: string }> };

export default function ReviewPage(props: Props) {
  return <main className="w-full max-w-lg mx-auto px-4 py-8">
    <Suspense fallback={<PageSkeleton />}><Visit {...props} /></Suspense>
  </main>;
}

async function Visit({ params }: Props) {
  const { token } = await params;
  // Si el enlace sigue vigente depende de la hora actual: se resuelve en cada visita.
  await connection();
  const visit = await reviewVisit(token);
  if (!visit) notFound();
  return <Card className="p-6">
    <PageTitle title={visit.shop.name} description={`${visit.service.name} · ${formatDayLong(visit.startsAt, visit.shop.timezone)}`} />
    {visit.review ? <div className="grid gap-4">
      <Notice tone="ok">Ya calificaste esta visita, gracias</Notice>
      <Link className="underline" href={`/b/${visit.shop.slug}`}>Volver al negocio</Link>
    </div> : <ReviewForm token={token} slug={visit.shop.slug} />}
  </Card>;
}
