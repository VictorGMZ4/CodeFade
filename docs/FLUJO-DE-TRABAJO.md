# AppTuServicio · Flujo de trabajo del proyecto

Cómo se desarrolla, se prueba y se publica cada mejora. Sirve para trabajar igual cada vez y para que alguien nuevo entienda el proceso.

---

## 1. Quién hace qué

| Rol | Responsabilidad |
|---|---|
| **Dueño del proyecto** (tú) | Decide qué se hace y cómo: alcance, diseño, precios. **Aprueba** migraciones, commits y publicaciones. Hace lo externo: Vercel, Wompi, Meta (WhatsApp), Resend, dominio, imágenes. |
| **Claude** | Diseña la solución, escribe o integra el código, prueba, verifica en el navegador y documenta. Pregunta el alcance antes de cada tarea. |
| **Codex** | Implementa tareas acotadas cuando se le delegan (se usó en rendimiento, fotos, reprogramar y búsqueda). |
| **ECC** (agentes revisores) | Revisan solo leyendo: seguridad, React, accesibilidad, base de datos. No editan. |

Reglas acordadas:
- Todo en **español**.
- **Preguntar el alcance** antes de empezar; no hacer cambios no pedidos.
- **Migraciones**, cambios de datos, **commits** y **publicaciones** solo con aprobación explícita.
- Los commits van **sin líneas de atribución**.
- **Nunca** pegar secretos (contraseñas, llaves) en el chat: van en el archivo `.env` o en Vercel.

---

## 2. Ciclo de cada mejora

```
1. Pedido ──▶ 2. Alcance ──▶ 3. Plan ──▶ 4. Implementar ──▶ 5. Pruebas
                                                               │
9. Publicar ◀── 8. Commit ◀── 7. Verificar en local ◀── 6. Revisión ECC
```

1. **Pedido:** describes lo que quieres (con referencias si las hay).
2. **Alcance:** Claude pregunta lo necesario (qué pantallas, qué opciones, quién implementa) y propone una opción recomendada.
3. **Plan:** lista de pasos visible en la app; si hay **migración** se pide aprobación aparte.
4. **Implementar:** Claude o Codex. La lógica pura va en `src/lib/` para poder probarla.
5. **Pruebas:** `npm test` (pruebas automáticas), `npm run typecheck` (tipos) y `npm run lint` (estilo). Se añaden pruebas para lo nuevo.
6. **Revisión ECC:** un agente revisa el cambio; se corrigen los hallazgos críticos, altos y los medios razonables. Lo que se deja se explica.
7. **Verificar en local** (obligatorio antes de publicar): servidor de desarrollo con la base local, recorrer en el navegador los flujos afectados en computador y celular, y revisar errores en la consola.
8. **Commit:** con tu aprobación, mensaje en español del tipo «Área: qué cambió».
9. **Publicar:** con tu aprobación, `git push` a `main`; Vercel despliega solo y aplica las migraciones.

---

## 3. Trabajar en local

### Primera vez
```bash
npm install
npm run db:start      # base de datos local (PGlite, sin Docker)
npm run db:migrate    # aplica migraciones y genera el cliente
npm run db:seed       # negocio de ejemplo
npm run dev           # http://localhost:3000
```
Copia `.env.example` a `.env` y completa los valores (ver la sección 6).

### Cuentas de prueba (solo local)
- Dueño: `demo@codefade.test` / `demo1234` (también es administrador en local).
- Profesional: `camilo@codefade.test` / `demo1234`.
- Reserva de ejemplo: http://localhost:3000/b/demo

### Problemas conocidos de la base local
- **No responde** (`Can't reach database server`): está apagada. `npm run db:start`.
- **«Lock file is already being held»** al encenderla: esperar unos segundos y reintentar.
- Después de cambiar `.env` o el esquema, **reiniciar** el servidor de desarrollo.
- Si una página no muestra los cambios de un archivo, reiniciar el servidor (a veces se queda con una versión vieja).

---

## 4. Cambios en la base de datos (migraciones)

1. Se edita `prisma/schema.prisma` y se crea la carpeta `prisma/migrations/<fecha>_<nombre>/migration.sql`.
2. **Se pide tu aprobación** explicando qué cambia y si toca datos existentes.
3. Se aplica en local: `npx prisma migrate dev` y `npx prisma generate`.
4. En producción se aplica sola al publicar (`vercel-build` ejecuta `prisma migrate deploy`).

Reglas: una migración publicada no se edita (se crea otra); las que añaden columnas llevan valores por defecto; nunca se borran datos sin aprobación.

---

## 5. Estructura del código

| Carpeta | Qué contiene |
|---|---|
| `src/app/(marketing)/` | Web pública: portada, `/para/[negocio]`, `/funciones/[funcion]`, `/precios`. |
| `src/app/_landing/`, `src/app/_marketing/` | Piezas y estilos de la web pública; contenido de negocios y funciones. |
| `src/app/(auth)/` | Ingreso, registro, recuperar y cambiar contraseña, completar WhatsApp. |
| `src/app/b/[slug]/` | Página de reservas del cliente. |
| `src/app/cita/[token]/` | Enlace de la cita: ver, reprogramar, cancelar. |
| `src/app/panel/` | Panel del negocio: agenda, clientes, métricas, equipo, servicios, ajustes, galería, Mi plan. |
| `src/app/admin/` | Panel del administrador. |
| `src/app/api/` | Tareas programadas (recordatorios) y aviso de Wompi (`/api/wompi`). |
| `src/app/actions/` | Acciones del servidor (guardar, reservar, pagar…). Validan todo lo que llega. |
| `src/lib/` | Lógica: disponibilidad, reservas, avisos, planes (`billing.ts`), pagos (`payments.ts`), sesión. |
| `prisma/` | Esquema, migraciones y datos de ejemplo. |
| `tests/` | Pruebas automáticas (`node --test`). |
| `docs/` | Documentación (este archivo, el reporte, el manual y los requisitos). |

**Tecnología:** Next.js 16, React 19, TypeScript, Tailwind 4, Prisma 7 y PostgreSQL (Neon en producción). Hosting en Vercel. WhatsApp (Meta Cloud API), correo (Resend), fotos (Vercel Blob), pagos (Wompi).

---

## 6. Configuración y publicación

### Variables de entorno
Están documentadas en `.env.example`. Las principales:

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Base de datos. |
| `SESSION_SECRET`, `CRON_SECRET` | Firmas de sesión y protección de la tarea programada. |
| `APP_URL` | Dirección pública (enlaces de recordatorios y regreso de Wompi). |
| `BLOB_READ_WRITE_TOKEN` | Fotos en producción. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Correos. |
| `WHATSAPP_*` | WhatsApp y nombres de las plantillas aprobadas en Meta. La de pedir reseña es `WHATSAPP_TEMPLATE_REVIEW` (por defecto `pedir_resena`, 3 variables: cliente, negocio, enlace). |
| `ADMIN_EMAILS` | Correos con acceso a `/admin`. |
| `WOMPI_PUBLIC_KEY`, `WOMPI_INTEGRITY_SECRET`, `WOMPI_EVENTS_SECRET` | Pagos. En producción la llave debe empezar por `pub_prod_`. |
| `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | Registro de errores (la misma DSN en las dos). Vacías = desactivado. |

### Errores y monitoreo
- **Sentry** (sentry.io, plan gratis): crear un proyecto «Next.js», copiar la DSN en las dos variables de Vercel y volver a desplegar. Llega un correo con cada error nuevo. No se envían datos personales ni los enlaces privados de las citas.
- **UptimeRobot** (uptimerobot.com, gratis): crear un monitor HTTP a `<APP_URL>/api/salud` cada 5 minutos. Responde `{"ok":true}` si la app y la base de datos funcionan y avisa por correo si se cae.
- **Diagnóstico diario** (`/api/cron/diagnostico`): Vercel Cron lo llama todos los días a las **6:00 a. m. de Colombia** (`vercel.json`, 11:00 UTC) con el `CRON_SECRET`. Revisa si la base responde, si el envío de recordatorios está corriendo y si falló, los intentos bloqueados por tipo (ingreso, registro, recuperar contraseña, código de administrador, reservas…) y los códigos de administrador fallidos. Manda el informe por correo a `ADMIN_EMAILS` (necesita `RESEND_API_KEY` y `EMAIL_FROM`) y lo guarda en el historial de ejecuciones. Solo lleva conteos, sin correos, teléfonos ni IP. Para consultarlo sin enviar correo: `curl -H "Authorization: Bearer $CRON_SECRET" "<APP_URL>/api/cron/diagnostico?enviar=0"`. Si Vercel repite la llamada, no se envía dos veces en 20 horas; para reenviarlo a propósito, `?forzar=1`.
- **Política de seguridad de contenido (CSP):** está en `next.config.ts`. Si se añade un servicio externo (scripts, imágenes, conexiones), hay que permitir su dominio ahí; si algo deja de cargar, la consola del navegador lo muestra como «Content Security Policy».

### Lista antes de publicar
- [ ] Verificado en local (navegador y pruebas).
- [ ] Migraciones aprobadas.
- [ ] Variables nuevas añadidas en Vercel (Settings → Environment Variables).
- [ ] Sentry configurado y monitor de UptimeRobot creado.
- [ ] `CRON_SECRET`, `ADMIN_EMAILS`, `RESEND_API_KEY` y `EMAIL_FROM` en Vercel para el diagnóstico diario; al día siguiente, confirmar que llegó el correo de las 6:00 a. m.
- [ ] Para el cobro: cuenta en la app creada **antes** de poner el correo en `ADMIN_EMAILS`; llaves de Wompi de producción; URL de eventos en Wompi: `<APP_URL>/api/wompi`; Vercel en plan Pro.
- [ ] Tras publicar: revisar que el despliegue terminó y abrir la portada, una reserva y el panel en producción.

---

## 7. Documentación relacionada
- [Reporte de avances](REPORTE-DE-AVANCES.md): qué se hizo, estado y pendientes.
- [Manual de flujos de uso](MANUAL-DE-FLUJOS.md): cómo usa la app cada persona.
- [Requisitos, métricas y estado](REQUISITOS.md): detalle técnico de requisitos.
