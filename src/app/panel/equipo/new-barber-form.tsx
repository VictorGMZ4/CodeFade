"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { createBarber } from "@/app/actions/panel";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { ColorPicker } from "@/components/color-picker";

export function NewBarberForm() {
  const [state, action, pending] = useActionState(createBarber, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} onSubmit={(ev) => {
        ev.preventDefault();
        const data = new FormData(ev.currentTarget);
        startTransition(() => action(data));
      }} className="grid gap-3">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <Field label="Nombre" error={state?.errors?.name}>
        <input name="name" required className={inputClass} aria-invalid={!!state?.errors?.name} />
      </Field>
      <Field label="WhatsApp" hint="Aquí recibirá los avisos de reservas." error={state?.errors?.phone}>
        <input name="phone" type="tel" required autoComplete="tel" className={inputClass} aria-invalid={!!state?.errors?.phone} />
      </Field>
      <ColorPicker name="color" legend="Color" allowAuto value={null} error={state?.errors?.color} />
      <Button type="submit" disabled={pending}>
        {pending ? "Añadiendo…" : "Añadir"}
      </Button>
    </form>
  );
}
