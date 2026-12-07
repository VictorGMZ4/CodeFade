"use client";

import { useActionState } from "react";
import { Button, Notice } from "@/components/ui";
import { optOut } from "./actions";

export function OptOutForm({ token, shopName, optedOut }: { token: string; shopName: string; optedOut: boolean }) {
  const [result, action, pending] = useActionState(optOut.bind(null, token), undefined);
  if (optedOut || (result && "ok" in result)) return (
    <Notice tone="ok">Listo, no te enviaremos más recordatorios para volver. Tus citas y sus recordatorios siguen igual.</Notice>
  );
  return <form action={action} className="grid gap-5">
    <h1 className="brand-display brand-display-md">¿No quieres más recordatorios de {shopName}?</h1>
    {result && "error" in result && <Notice tone="error">{result.error}</Notice>}
    <Button type="submit" disabled={pending}>No quiero más recordatorios</Button>
  </form>;
}
