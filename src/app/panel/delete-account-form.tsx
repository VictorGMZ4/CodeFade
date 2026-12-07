"use client";

import { startTransition, useActionState, useState } from "react";
import { deleteMyAccount } from "@/app/actions/account";
import { Button, Field, Notice, inputClass } from "@/components/ui";

type Props = { isOwner: boolean; shopName: string };

export function DeleteAccountForm(props: Props) {
  const [open, setOpen] = useState(false);
  return open ? <Confirmation {...props} cancel={() => setOpen(false)} /> : (
    <Button type="button" variant="danger" onClick={() => setOpen(true)}>Borrar mi cuenta</Button>
  );
}

function Confirmation({ isOwner, shopName, cancel }: Props & { cancel: () => void }) {
  const [state, action, pending] = useActionState(deleteMyAccount, undefined);
  return (
    <form className="grid gap-4" onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      {isOwner ? <div className="text-sm text-muted">
        <p>Si usted es el único dueño, el borrado es permanente. Se borran el negocio, su página de reservas, clientes, citas, equipo, fotos y pagos. No se puede deshacer.</p>
        <p>Si hay otro dueño, el negocio se conserva.</p>
      </div> : <p className="text-sm text-muted">Se borra su usuario. Sus citas y su perfil en el negocio se conservan.</p>}
      <Field label="Su contraseña" error={state?.errors?.password}>
        <input className={inputClass} type="password" name="password" autoComplete="current-password" required aria-invalid={Boolean(state?.errors?.password)} />
      </Field>
      {isOwner && <Field label={`Escriba el nombre del negocio: ${shopName}`} error={state?.errors?.confirmation}>
        <input className={inputClass} name="confirmation" required autoComplete="off" aria-invalid={Boolean(state?.errors?.confirmation)} />
      </Field>}
      {state?.message && <Notice tone="error">{state.message}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="danger" disabled={pending}>Borrar definitivamente</Button>
        <Button type="button" variant="secondary" onClick={cancel} disabled={pending}>Cancelar</Button>
      </div>
    </form>
  );
}
