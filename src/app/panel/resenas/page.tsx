import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ReviewDetails } from "@/components/review";
import { PageSkeleton } from "@/components/skeleton";
import { Button, Card, Notice, PageTitle } from "@/components/ui";
import { requireOwner } from "@/lib/auth";
import { recentReviews, reviewSummary } from "@/lib/reviews";
import { setReviewHidden } from "./actions";

export const metadata: Metadata = { title: "Reseñas" };
type Props = { searchParams: Promise<{ pagina?: string | string[] }> };

export default function ReviewsPage(props: Props) {
  return <Suspense fallback={<PageSkeleton />}><Reviews {...props} /></Suspense>;
}

async function Reviews({ searchParams }: Props) {
  const { shop } = await requireOwner();
  const summary = await reviewSummary(shop.id, false);
  const pages = Math.max(1, Math.ceil(summary.count / 50));
  const requested = Number((await searchParams).pagina);
  const page = Number.isSafeInteger(requested) ? Math.min(pages, Math.max(1, requested)) : 1;
  const reviews = await recentReviews(shop.id, { visibleOnly: false, take: 50, skip: (page - 1) * 50 });
  return <>
    <PageTitle title="Reseñas" description="Elija qué reseñas se muestran en su página de reservas." />
    {summary.count === 0 ? <Notice>Aún no ha recibido reseñas.</Notice> : <>
      <p className="mb-4">Promedio de todas sus reseñas: <strong>{summary.average} de 5</strong> ({summary.count})</p>
      <ul className="grid gap-3">{reviews.map(review => <li key={review.id}>
        <Card className="p-5">
          <ReviewDetails review={review} timezone={shop.timezone} />
          <form action={setReviewHidden.bind(null, review.id, !review.hiddenAt)} className="flex items-center justify-between mt-4">
            <span className="text-sm text-muted">{review.hiddenAt ? "Oculta" : "Visible"}</span>
            <Button variant="secondary">{review.hiddenAt ? "Mostrar" : "Ocultar"}</Button>
          </form>
        </Card>
      </li>)}</ul>
      {pages > 1 && <nav aria-label="Páginas de reseñas" className="flex gap-4 items-center mt-5">
        {page > 1 && <Link className="underline" href={`?pagina=${page - 1}`}>Anterior</Link>}
        <span>Página {page} de {pages}</span>
        {page < pages && <Link className="underline" href={`?pagina=${page + 1}`}>Siguiente</Link>}
      </nav>}
    </>}
  </>;
}
