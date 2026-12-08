"use client";

import { useActionState } from "react";
import { requestAdminCode, verifyAdminCode } from "@/app/actions/admin-login";
import { Button, Field, Notice, inputClass } from "@/components/ui";

export function AdminCodeForm() {
  const [sendState, send, sending] = useActionState(requestAdminCode, undefined);
  const [verifyState, verify, verifying] = useActionState(verifyAdminCode, undefined);
  const sent = sendState?.sent || verifyState?.sent;
  const message = verifyState?.message ?? sendState?.message;

  return (
    <div className="grid gap-4">
      {sent && (
        <form action={verify} className="grid gap-3">
          <Field label="Código">
            <input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6}
              className={`${inputClass} tracking-[0.4em] text-xl tabular-nums`} autoFocus />
          </Field>
          <Button type="submit" disabled={verifying}>Entrar</Button>
        </form>
      )}
      {sendState?.sent && !verifyState?.message && <Notice tone="ok">Le enviamos el código. Revise su correo.</Notice>}
      {message && <Notice tone="error">{message}</Notice>}
      <form action={send}>
        <Button type="submit" variant={sent ? "secondary" : "primary"} disabled={sending} className="w-full">
          {sent ? "Enviar otro código" : "Enviarme el código"}
        </Button>
      </form>
    </div>
  );
}
