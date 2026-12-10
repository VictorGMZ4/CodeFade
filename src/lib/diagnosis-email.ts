// Correo del diagnóstico diario. Puro (sin servidor) para poder probarlo.
// Solo muestra conteos: nunca correos, teléfonos ni IP de nadie.
import type { Diagnosis } from "@/lib/diagnosis";

export type DiagnosisEmail = { subject: string; html: string };

const STATUS_TEXT: Record<Diagnosis["status"], { title: string; color: string }> = {
  ok: { title: "Todo en orden", color: "#1f7a4d" },
  revisar: { title: "Hay cosas para revisar", color: "#a16207" },
  urgente: { title: "Requiere atención urgente", color: "#b42318" },
};

/** Cuántos tipos de intento se listan como máximo en la tabla. */
const MAX_ATTACK_ROWS = 10;

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function findingsHtml(d: Diagnosis) {
  if (d.findings.length === 0) return "<p>No se encontraron ataques ni fallas en las últimas 24 horas.</p>";
  const items = d.findings.map((f) => {
    const tag = f.level === "urgente" ? "🔴 Urgente" : "🟡 Revisar";
    return `<li style="margin-bottom:6px"><strong>${tag}:</strong> ${escapeHtml(f.message)}</li>`;
  });
  return `<ul style="padding-left:18px">${items.join("")}</ul>`;
}

function remindersHtml(d: Diagnosis) {
  const r = d.reminders;
  const last = r.minutesSinceLastRun === null ? "nunca" : `hace ${r.minutesSinceLastRun} min`;
  return `<p>Última ejecución: ${last} · Ejecuciones: ${r.runs} (con fallos: ${r.failedRuns})<br>`
    + `Recordatorios de cita enviados: ${r.sent} · Para volver: ${r.returnSent} · Envíos fallidos: ${r.failures}</p>`;
}

function attacksHtml(d: Diagnosis) {
  if (d.attacks.length === 0) return "<p>Sin intentos registrados.</p>";
  const cell = "padding:4px 8px;border-bottom:1px solid #e5e5e5";
  const rows = d.attacks.slice(0, MAX_ATTACK_ROWS).map((a) => {
    const over = a.overLimitSources > 0 ? `<strong style="color:#b42318">${a.overLimitSources}</strong>` : "0";
    return `<tr><td style="${cell}">${escapeHtml(a.label)}</td><td style="${cell};text-align:right">${a.attempts}</td>`
      + `<td style="${cell};text-align:right">${a.sources}</td><td style="${cell};text-align:right">${over}</td></tr>`;
  });
  const head = `<tr><th style="${cell};text-align:left">Tipo</th><th style="${cell}">Intentos</th><th style="${cell}">Orígenes</th><th style="${cell}">Sobre el límite</th></tr>`;
  return `<p>Total: ${d.totalAttempts} intentos.</p><table style="border-collapse:collapse;font-size:14px">${head}${rows.join("")}</table>`;
}

/** Arma el asunto y el cuerpo del correo a partir del diagnóstico. */
export function renderDiagnosisEmail(d: Diagnosis, opts: { dateLabel: string; adminUrl: string }): DiagnosisEmail {
  const status = STATUS_TEXT[d.status];
  const subject = `${d.status === "ok" ? "✅" : d.status === "urgente" ? "🔴" : "🟡"} Diagnóstico diario · ${status.title} · AppTuServicio`;
  const a = d.admin;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto;color:#1a1a1a">`
    + `<p style="color:#666">Diagnóstico del ${escapeHtml(opts.dateLabel)} (últimas 24 horas)</p>`
    + `<h2 style="color:${status.color};margin:0 0 12px">${status.title}</h2>`
    + findingsHtml(d)
    + `<h3>Recordatorios</h3>${remindersHtml(d)}`
    + `<h3>Intentos y posibles ataques</h3>${attacksHtml(d)}`
    + `<h3>Panel de administrador</h3><p>Códigos pedidos: ${a.codesRequested} · Intentos fallidos: ${a.wrongAttempts} · Códigos agotados: ${a.exhaustedCodes}</p>`
    + `<p><a href="${escapeHtml(opts.adminUrl)}">Abrir el panel de administrador</a></p>`
    + `<p style="color:#888;font-size:12px">Errores de la app: revise Sentry. Caídas: UptimeRobot avisa aparte.</p></div>`;
  return { subject, html };
}
