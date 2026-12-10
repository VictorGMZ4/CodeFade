// Administradores de la plataforma: correos en ADMIN_EMAILS, separados por comas.
// Sin dependencias de servidor para usarlo en acciones y pruebas.

/** Correos de administrador configurados, en minúsculas y sin vacíos. */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

/** true si el correo tiene acceso al panel de administración. */
export function isAdminEmail(email: string) {
  return adminEmails().includes(email.trim().toLowerCase());
}
