"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Button, Field, inputClass, Notice } from "@/components/ui";
import { Star } from "@/components/review";
import { submitReview } from "./actions";

export function ReviewForm({ token, slug }: { token: string; slug: string }) {
  const [state, action, pending] = useActionState(submitReview.bind(null, token), {});
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  if (state.message) return <div className="grid gap-4">
    <Notice tone="ok">{state.message}</Notice>
    <Link className="underline" href={`/b/${slug}`}>Volver al negocio</Link>
  </div>;
  return <form action={action} className="grid gap-5">
    <fieldset>
      <legend className="font-semibold">¿Cómo calificarías tu visita?</legend>
      <div className="mt-2 flex gap-1">
        {[1, 2, 3, 4, 5].map(n => <label key={n} className="cursor-pointer">
          <input className="peer sr-only" type="radio" name="rating" value={n} required
            checked={rating === n} onChange={() => setRating(n)} />
          <span className="sr-only">{n} {n === 1 ? "estrella" : "estrellas"}</span>
          <span className="grid size-11 place-items-center rounded-full peer-checked:bg-brand peer-checked:text-brand-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
            <Star filled={n <= rating} />
          </span>
        </label>)}
      </div>
    </fieldset>
    <Field label="Comentario (opcional)">
      <textarea className={`${inputClass} min-h-28 py-3`} name="comment" maxLength={500}
        aria-describedby="review-count" value={comment} onChange={e => setComment(e.target.value)} />
    </Field>
    <p id="review-count" className="-mt-4 text-right text-sm text-muted">{comment.length} de 500 caracteres</p>
    {state.error && <Notice tone="error">{state.error}</Notice>}
    <Button disabled={pending}>{pending ? "Enviando…" : "Enviar reseña"}</Button>
  </form>;
}
