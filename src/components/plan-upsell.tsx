import Link from "next/link";
import { Notice } from "@/components/ui";

/** Aviso en el panel cuando una función no está en el plan del negocio, con el enlace a «Mi plan». */
export function PlanUpsell({ message }: { message: string }) {
  return (
    <Notice>
      {message}{" "}
      <Link href="/panel/plan" className="font-semibold text-accent-ink underline underline-offset-4">Ver planes</Link>
    </Notice>
  );
}
