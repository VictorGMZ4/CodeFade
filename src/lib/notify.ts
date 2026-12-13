import "server-only";
import { formatDayLong, formatTime } from "@/lib/time";

// Canales de recordatorio. Si falta la clave de un proveedor, en desarrollo el
// mensaje se escribe en la consola para probar el flujo completo. En producción
// nunca: los registros no deben guardar enlaces de cita, de recuperación ni datos
// personales, y el envío cuenta como fallido.
const simulate = process.env.NODE_ENV !== "production";

function missing(channel: string) {
  console.warn(`[${channel}] Canal sin configurar en producción: no se envió el mensaje.`);
}

export type ReminderData = {
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  shopName: string;
  shopAddress: string | null;
  serviceName: string;
  barberName: string;
  startsAt: Date;
  timezone: string;
  manageUrl: string;
};

type ChannelResult = { channel: "email" | "whatsapp"; ok: boolean; detail?: string };

export type BarberNoticeData = {
  type: "NEW_BOOKING" | "CLIENT_CANCELLED" | "MANUAL_BY_OWNER" | "CLIENT_RESCHEDULED";
  barberName: string;
  barberPhone: string;
  previousStartsAt?: Date;
  customerName: string;
  serviceName: string;
  startsAt: Date;
  timezone: string;
};

export async function sendBarberNotice(data: BarberNoticeData): Promise<void> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const day = formatDayLong(data.startsAt, data.timezone);
  const time = formatTime(data.startsAt, data.timezone);
  const isNew = data.type === "NEW_BOOKING" || data.type === "MANUAL_BY_OWNER";
  const changed = data.type === "CLIENT_RESCHEDULED";
  if (changed && !data.previousStartsAt) throw new Error("Falta la hora anterior de la cita.");
  const previous = data.previousStartsAt
    ? [formatDayLong(data.previousStartsAt, data.timezone), formatTime(data.previousStartsAt, data.timezone)] : [];
  const template = changed ? (process.env.WHATSAPP_TEMPLATE_BARBER_RESCHEDULE ?? "aviso_reprogramacion_barbero")
    : isNew ? (process.env.WHATSAPP_TEMPLATE_BARBER_NEW ?? "aviso_reserva_barbero")
    : (process.env.WHATSAPP_TEMPLATE_BARBER_CANCEL ?? "aviso_cancelacion_barbero");
  if (!token || !phoneId) {
    if (!simulate) return missing("aviso:whatsapp");
    console.info(`[aviso:whatsapp] ${data.barberPhone}: Hola ${data.barberName}, ${changed ? `cita reprogramada (antes: ${previous.join(" a las ")})` : isNew ? "nueva reserva" : "cancelación del cliente"}: ${data.customerName}, ${data.serviceName}, ${day} a las ${time}.`);
    return;
  }
  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp", to: data.barberPhone.replace("+", ""), type: "template",
      template: {
        name: template,
        language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? "es" },
        components: [{ type: "body", parameters: [data.barberName, data.customerName, data.serviceName, ...(changed ? previous : []), day, time].map((text) => ({ type: "text", text })) }],
      },
    }),
  });
  if (!res.ok) throw new Error(`WhatsApp rechazó el aviso (${res.status}): ${await res.text()}`);
}

type ClientMessage = {
  label: "recordatorio" | "cambio" | "volver" | "reseña";
  template: string;
  parameters: string[];
  text: string;
  subject: string;
  html: string;
};

export async function sendReminder(data: ReminderData): Promise<ChannelResult[]> {
  return sendClientMessage(data, () => {
    const day = formatDayLong(data.startsAt, data.timezone);
    const time = formatTime(data.startsAt, data.timezone);
    return {
      label: "recordatorio",
      template: process.env.WHATSAPP_TEMPLATE ?? "recordatorio_cita",
      // Parámetros esperados: {{1}} nombre, {{2}} barbería, {{3}} día, {{4}} hora, {{5}} enlace.
      parameters: [data.customerName, data.shopName, day, time, data.manageUrl],
      text: `Hola ${data.customerName}, te recordamos tu cita en ${data.shopName} el ${day} a las ${time}. Gestiónala aquí: ${data.manageUrl}`,
      subject: `Recordatorio: tu cita en ${data.shopName} el ${day} a las ${time}`,
      html: `
    <div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto;color:#18181b">
      <p>Hola ${escapeHtml(data.customerName)},</p>
      <p>Te recordamos tu cita en <strong>${escapeHtml(data.shopName)}</strong>:</p>
      <p style="font-size:18px;margin:16px 0"><strong>${day}, ${time}</strong><br>
      ${escapeHtml(data.serviceName)} con ${escapeHtml(data.barberName)}</p>
      ${data.shopAddress ? `<p>${escapeHtml(data.shopAddress)}</p>` : ""}
      <p><a href="${data.manageUrl}">Ver o cancelar la cita</a></p>
    </div>`,
    };
  });
}

export async function sendRescheduleNotice(data: ReminderData & { previousStartsAt: Date }): Promise<ChannelResult[]> {
  return sendClientMessage(data, () => {
    const previousDay = formatDayLong(data.previousStartsAt, data.timezone);
    const previousTime = formatTime(data.previousStartsAt, data.timezone);
    const day = formatDayLong(data.startsAt, data.timezone);
    const time = formatTime(data.startsAt, data.timezone);
    return {
      label: "cambio",
      template: process.env.WHATSAPP_TEMPLATE_CLIENT_RESCHEDULE ?? "cambio_cita_cliente",
      // {{1}} cliente, {{2}} negocio, {{3}} día anterior, {{4}} hora anterior,
      // {{5}} día nuevo, {{6}} hora nueva, {{7}} profesional, {{8}} enlace.
      parameters: [data.customerName, data.shopName, previousDay, previousTime, day, time, data.barberName, data.manageUrl],
      text: `Hola ${data.customerName}, tu cita en ${data.shopName} cambió. Antes: ${previousDay} a las ${previousTime}. Ahora: ${day} a las ${time}, con ${data.barberName}. Gestiónala aquí: ${data.manageUrl}`,
      subject: `Tu cita en ${data.shopName} cambió: ${day} a las ${time}`,
      html: `
    <div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto;color:#18181b">
      <p>Hola ${escapeHtml(data.customerName)},</p>
      <p>Tu cita en <strong>${escapeHtml(data.shopName)}</strong> cambió.</p>
      <p>Antes: <s>${previousDay}, ${previousTime}</s></p>
      <p style="font-size:18px;margin:16px 0">Ahora: <strong>${day}, ${time}</strong><br>
      ${escapeHtml(data.serviceName)} con ${escapeHtml(data.barberName)}</p>
      ${data.shopAddress ? `<p>${escapeHtml(data.shopAddress)}</p>` : ""}
      <p><a href="${escapeHtml(data.manageUrl)}">Ver o cancelar la cita</a></p>
    </div>`,
    };
  });
}

type ReturnReminderData = Pick<ReminderData, "customerName" | "customerPhone" | "customerEmail" | "shopName" | "serviceName"> & {
  bookingUrl: string;
  optOutUrl: string;
};

export function sendReturnReminder(data: ReturnReminderData): Promise<ChannelResult[]> {
  const { customerName, shopName, serviceName, bookingUrl, optOutUrl } = data;
  const intro = `Hola ${customerName}, ya es buen momento para tu próximo ${serviceName} en ${shopName}.`;
  return sendClientMessage(data, () => ({
    label: "volver",
    template: process.env.WHATSAPP_TEMPLATE_RETURN ?? "recordatorio_volver",
    parameters: [customerName, shopName, serviceName, bookingUrl, optOutUrl],
    text: `${intro} Reserva aquí: ${bookingUrl}. Si no quieres más recordatorios: ${optOutUrl}`,
    subject: `¿Reservamos tu próximo ${serviceName} en ${shopName}?`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto">
      <p>${escapeHtml(intro)}</p>
      <p><a style="display:inline-block;padding:12px 20px;background:#18181b;color:white;border-radius:8px" href="${escapeHtml(bookingUrl)}">Reserva aquí</a></p>
      <small><a href="${escapeHtml(optOutUrl)}">Si no quieres más recordatorios</a></small>
    </div>`,
  }));
}

export function sendReviewRequest(data: Pick<ReminderData, "customerName" | "customerPhone" | "customerEmail" | "shopName"> & { reviewUrl: string }) {
  return sendClientMessage(data, () => ({
    label: "reseña",
    template: process.env.WHATSAPP_TEMPLATE_REVIEW ?? "pedir_resena",
    parameters: [data.customerName, data.shopName, data.reviewUrl],
    text: `Califica tu visita a ${data.shopName}: ${data.reviewUrl}`,
    subject: `¿Cómo fue tu visita a ${data.shopName}?`,
    html: `<p>Hola ${escapeHtml(data.customerName)},</p><p>¿Cómo fue tu visita a ${escapeHtml(data.shopName)}?</p><p><a href="${escapeHtml(data.reviewUrl)}">Califica tu visita</a></p>`,
  }));
}

async function sendClientMessage(data: Pick<ReminderData, "customerPhone" | "customerEmail">, build: () => ClientMessage): Promise<ChannelResult[]> {
  const results: ChannelResult[] = [];
  if (!data.customerPhone && !data.customerEmail) return results;
  const message = build();
  if (data.customerPhone) results.push(await sendWhatsApp(data.customerPhone, message));
  if (data.customerEmail) results.push(await sendEmail(data.customerEmail, message));
  return results;
}

async function sendWhatsApp(phone: string, message: ClientMessage): Promise<ChannelResult> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneId) {
    if (!simulate) {
      missing(`${message.label}:whatsapp`);
      return { channel: "whatsapp", ok: false, detail: "WhatsApp sin configurar" };
    }
    if (message.label !== "reseña") console.info(`[${message.label}:whatsapp] ${phone}: ${message.text}`);
    return { channel: "whatsapp", ok: true, detail: "consola" };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: phone.replace("+", ""),
        type: "template",
        template: {
          name: message.template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? "es" },
          components: [
            {
              type: "body",
              parameters: message.parameters.map((text) => ({
                type: "text",
                text,
              })),
            },
          ],
        },
      }),
    });
    return { channel: "whatsapp", ok: res.ok, detail: res.ok ? undefined : await res.text() };
  } catch (error) {
    return { channel: "whatsapp", ok: false, detail: error instanceof Error ? error.message : String(error) };
  }
}

async function sendEmail(email: string, message: ClientMessage): Promise<ChannelResult> {
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    if (!simulate) {
      missing(`${message.label}:email`);
      return { channel: "email", ok: false, detail: "Correo sin configurar" };
    }
    if (message.label !== "reseña") console.info(`[${message.label}:email] ${email}: ${message.subject}`);
    return { channel: "email", ok: true, detail: "consola" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: email,
        subject: message.subject,
        html: message.html,
      }),
    });
    return { channel: "email", ok: res.ok, detail: res.ok ? undefined : await res.text() };
  } catch (error) {
    return { channel: "email", ok: false, detail: error instanceof Error ? error.message : String(error) };
  }
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Enlace wa.me para que el barbero escriba al cliente desde su propio WhatsApp. */
export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export async function sendPasswordReset({ to, name, url }: { to: string; name: string; url: string }): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (!simulate) throw new Error("Correo sin configurar: no se pudo enviar la recuperación.");
    console.info(`[recuperación:email] ${to}: Hola ${name}, cree una contraseña nueva: ${url}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM, to, subject: "Cree una contraseña nueva · AppTuServicio",
      html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto"><p>Hola ${escapeHtml(name)},</p><p><a href="${escapeHtml(url)}">Crear una contraseña nueva</a></p><p>Este enlace caduca en una hora y solo se puede usar una vez. Si no lo solicitó, ignore este correo.</p></div>`,
    }),
  });
  if (!res.ok) throw new Error(`Resend rechazó el correo de recuperación (${res.status}).`);
}

/** Código de 6 dígitos para entrar al panel de administración. */
export async function sendAdminCode({ to, code }: { to: string; code: string }): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (!simulate) throw new Error("Correo sin configurar: no se pudo enviar el código de administrador.");
    console.info(`[admin:email] ${to}: su código es ${code}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM, to, subject: "Su código de administrador · AppTuServicio",
      html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto"><p>Su código para entrar al panel de administración es:</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${escapeHtml(code)}</p><p>Vence en 10 minutos. Si no fue usted, cambie su contraseña de inmediato.</p></div>`,
    }),
  });
  if (!res.ok) throw new Error(`Resend rechazó el correo del código (${res.status}).`);
}

/** Diagnóstico diario para los administradores (solo conteos, sin datos personales). */
export async function sendDiagnosisEmail({ to, subject, html }: { to: string[]; subject: string; html: string }): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (!simulate) throw new Error("Correo sin configurar: no se pudo enviar el diagnóstico diario.");
    console.info(`[diagnostico:email] ${to.length} destinatario(s): ${subject}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html }),
  });
  if (!res.ok) throw new Error(`Resend rechazó el correo del diagnóstico (${res.status}).`);
}
