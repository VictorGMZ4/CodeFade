import { formatDayShort } from "@/lib/time";

export function Star({ filled }: { filled: boolean }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z" />
  </svg>;
}

type Review = { customerName: string; createdAt: Date; rating: number; comment: string | null };

export function ReviewDetails({ review, timezone }: { review: Review; timezone: string }) {
  return <>
    <div role="img" aria-label={`${review.rating} de 5 estrellas`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => <Star key={n} filled={n <= review.rating} />)}
    </div>
    <div className="flex flex-wrap items-baseline gap-x-3 mt-2">
      <strong>{review.customerName}</strong>
      <time dateTime={review.createdAt.toISOString()} className="text-sm text-muted">{formatDayShort(review.createdAt, timezone)}</time>
    </div>
    {review.comment && <p className="mt-2 whitespace-pre-wrap break-words">{review.comment}</p>}
  </>;
}
