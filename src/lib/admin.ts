// Administradores de la plataforma: correos en ADMIN_EMAILS, separados por comas.
// Sin dependencias de servidor para usarlo en acciones y pruebas.

/** true si el correo tiene acceso al panel de administración. */
export function isAdminEmail(email: string) {
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return admins.includes(email.trim().toLowerCase());
}
