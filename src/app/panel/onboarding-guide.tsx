import Link from "next/link";
import { dismissGuide, markLinkShared } from "@/app/actions/panel";
import { Badge, Button, Card, cx } from "@/components/ui";
import type { onboarding } from "@/lib/onboarding";
import { CopyLink } from "./copy-link";

type Guide = ReturnType<typeof onboarding>;
type Step = Guide["steps"][number];

function StepMark({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 text-[13px] font-bold",
        done ? "border-ok bg-ok text-white" : "border-line bg-surface",
      )}
    >
      {done ? "✓" : ""}
    </span>
  );
}

function StepRow({ step, url }: { step: Step; url: string }) {
  const label = step.href && !step.done
    ? <Link href={step.href} className="font-medium underline underline-offset-4">{step.label}</Link>
    : <span className={cx("font-medium", step.done && "text-muted line-through")}>{step.label}</span>;
  return (
    <li className="flex gap-3 py-3">
      <StepMark done={step.done} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          {label}
          {step.done
            ? <Badge className="bg-ok-soft text-ok">Hecho</Badge>
            : <span className="text-sm text-muted">Pendiente</span>}
        </div>
        {step.id === "logo" && !step.done && <p className="text-sm text-muted">La portada es opcional.</p>}
        {step.id === "share" && !step.done && <div className="mt-2 [&>div]:mx-0"><CopyLink url={url} onSharedAction={markLinkShared} /></div>}
      </div>
    </li>
  );
}

export function OnboardingGuide({ guide, url }: { guide: Guide; url: string }) {
  const percent = Math.round((guide.completed / guide.total) * 100);
  return (
    <Card className="mb-6 p-5">
      <section aria-labelledby="guide-title">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 id="guide-title" className="text-lg font-semibold">Primeros pasos</h2>
            <p className="text-sm text-muted">Deje su negocio listo para recibir reservas: {guide.completed} de {guide.total} listos.</p>
          </div>
          <form action={dismissGuide}><Button type="submit" variant="ghost">Ocultar guía</Button></form>
        </div>
        <div
          role="progressbar" aria-label="Avance de los primeros pasos"
          aria-valuemin={0} aria-valuemax={guide.total} aria-valuenow={guide.completed} aria-valuetext={`${guide.completed} de ${guide.total}`}
          className="mt-3 h-2 overflow-hidden rounded-full bg-paper"
        >
          <div className="h-full rounded-full bg-ok transition-[width]" style={{ width: `${percent}%` }} />
        </div>
        <ol role="list" className="mt-2 divide-y divide-line">
          {guide.steps.map(step => <StepRow key={step.id} step={step} url={url} />)}
        </ol>
      </section>
    </Card>
  );
}
