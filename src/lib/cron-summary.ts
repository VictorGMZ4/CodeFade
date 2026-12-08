// Lectura segura del resumen que guarda cada ejecución del cron (CronRun.summary).
// Sin dependencias de servidor para poder probarla.

export type CronFailure = { id: string; detail?: string; kind: "cita" | "volver" };

export type CronSummary = {
  checked: number;
  sent: number;
  returnSent: number;
  failures: CronFailure[];
  /** Fallos generales: la búsqueda de recordatorios para volver o la limpieza. */
  problems: string[];
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const count = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

function failureList(value: unknown, kind: CronFailure["kind"]): CronFailure[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isObject).map((item) => ({
    id: typeof item.id === "string" ? item.id : "",
    detail: typeof item.detail === "string" ? item.detail : undefined,
    kind,
  }));
}

/** Resume el JSON guardado sin lanzar nunca, aunque venga incompleto. */
export function summarizeCronRun(summary: unknown): CronSummary {
  const data = isObject(summary) ? summary : {};
  const back = isObject(data.returnReminders) ? data.returnReminders : {};
  const cleaned = isObject(data.cleaned) ? data.cleaned : {};
  const problems: string[] = [];
  if (typeof back.error === "string") problems.push(back.error);
  if (typeof cleaned.error === "string") problems.push(cleaned.error);
  return {
    checked: count(data.checked),
    sent: count(data.sent),
    returnSent: count(back.sent),
    failures: [...failureList(data.failures, "cita"), ...failureList(back.failures, "volver")],
    problems,
  };
}
