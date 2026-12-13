"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { saveService } from "@/app/actions/panel";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { ColorPicker } from "@/components/color-picker";

type Service = { id: string; name: string; category: string | null; durationMin: number; priceCents: number; returnAfterDays: number | null; color: string | null };

export function ServiceForm({ service, currency, blocked }: { service?: Service; currency: string; blocked: string | null }) {
  const [state, action, pending] = useActionState(saveService, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const e = state?.errors ?? {};

  // Al crear, dejamos el formulario limpio para añadir el siguiente.
  useEffect(() => {
    if (state?.ok && !service) formRef.current?.reset();
  }, [state, service]);

  return (
    <form ref={formRef} onSubmit={(ev) => {
        ev.preventDefault();
        const data = new FormData(ev.currentTarget);
        startTransition(() => action(data));
      }} className="grid gap-3">
      {service && <input type="hidden" name="id" value={service.id} />}
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <Field label="Nombre" error={e.name}>
        <input
          name="name"
          required
          defaultValue={service?.name}
          placeholder="Corte clásico"
          className={inputClass}
          aria-invalid={!!e.name}
        />
      </Field>
      <Field label="Categoría" error={e.category}>
        <input type="text" name="category" list="service-categories" defaultValue={service?.category ?? ""}
          placeholder="Opcional" className={inputClass} aria-invalid={!!e.category} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Duración (min)" error={e.durationMin}>
          <input
            name="durationMin"
            type="number"
            inputMode="numeric"
            min={5}
            max={480}
            step={5}
            required
            defaultValue={service?.durationMin ?? 30}
            className={inputClass}
            aria-invalid={!!e.durationMin}
          />
        </Field>
        <Field label={`Precio (${currency})`} error={e.price}>
          <input
            name="price"
            inputMode="decimal"
            required
            defaultValue={service ? String(service.priceCents / 100) : ""}
            placeholder="25000"
            className={inputClass}
            aria-invalid={!!e.price}
          />
        </Field>
      </div>
      <Field label="Recordatorio para volver (días)" error={e.returnAfterDays}
        hint={blocked ?? "Días después de la visita para invitar al cliente a reservar otra vez. Vacío: no se envía. Ejemplo: 28 para un corte."}>
        <input name="returnAfterDays" type="number" min={7} max={180} step={1} disabled={!!blocked}
          defaultValue={service?.returnAfterDays ?? ""} aria-invalid={!!e.returnAfterDays} className={inputClass} />
      </Field>
      <ColorPicker name="color" legend="Color en la agenda" allowAuto value={service?.color}
        hint="Así se ve este servicio en la agenda del día." error={e.color} />
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending} variant={service ? "secondary" : "primary"}>
          {pending ? "Guardando…" : service ? "Guardar cambios" : "Añadir servicio"}
        </Button>
        {state?.ok && !pending && <span className="text-sm text-ok">Guardado</span>}
      </div>
    </form>
  );
}
