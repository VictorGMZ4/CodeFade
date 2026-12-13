// Opciones comunes de Sentry (servidor y navegador). Sin dependencias para
// poder probarlas. Prioridad: no enviar datos personales ni enlaces privados.

// Las direcciones de cita, baja, reseña y restablecimiento de contraseña llevan un token que
// da acceso: nunca deben salir de la app.
const PRIVATE_PATHS = [/(\/(?:cita|baja|resena)\/)[^/?#\s"']+/g, /(\/restablecer\/)[^/?#\s"']+/g];
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
// Números de 7 o más cifras (teléfonos), con espacios, guiones o prefijo +.
const PHONE = /\+?\d[\d\s-]{5,}\d/g;
const MAX_DEPTH = 8;

/** Tapa enlaces privados, correos y teléfonos dentro de un texto. */
export function scrubUrl(value: string): string {
  return PRIVATE_PATHS.reduce((text, pattern) => text.replace(pattern, "$1[token]"), value)
    .replace(EMAIL, "[correo]")
    .replace(PHONE, "[teléfono]");
}

/** Aplica scrubUrl a todos los textos de un valor (objetos y listas incluidos). */
function scrubDeep(value: unknown, depth = 0): unknown {
  if (typeof value === "string") return scrubUrl(value);
  if (depth > MAX_DEPTH || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => scrubDeep(item, depth + 1));
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, scrubDeep(item, depth + 1)]));
}

type ScrubbableEvent = { request?: { url?: string }; user?: unknown };

/**
 * Limpia el evento entero antes de enviarlo: todos sus textos (mensajes,
 * excepciones, contextos, etiquetas, migas) pasan por scrubUrl, y además se
 * quitan el usuario y todo lo de la petición salvo la URL limpia.
 */
export function scrubEvent<T extends ScrubbableEvent>(event: T): T {
  const clean = scrubDeep(event) as T;
  const url = event.request?.url;
  return { ...clean, request: event.request ? { url: url ? scrubUrl(url) : undefined } : undefined, user: undefined };
}

/** Recolección mínima: nada de usuario, cookies, cabeceras, cuerpos ni parámetros. */
export function dataCollection() {
  return { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [] as never[], urlQueryParams: false };
}
