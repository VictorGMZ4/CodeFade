# AppTuServicio · Manual de flujos de uso

Cómo usa la app cada persona, paso a paso. Hay cuatro: el **dueño** del negocio, el **profesional** de su equipo, el **cliente** que reserva y el **administrador** de la plataforma.

```
Cliente ──reserva──▶ Página del negocio (/b/negocio) ──▶ Cita + enlace (/cita/…)
                                │                              │
                                ▼                              ▼
                 Aviso al profesional (WhatsApp + panel)   Recordatorio por WhatsApp
                                │
Dueño y profesional ◀───────────┘  Panel (/panel): agenda, clientes, métricas…
Administrador ── /admin: negocios, pagos, códigos
```

---

## 1. Dueño del negocio

### 1.1 Crear el negocio
1. Entra a la portada y pulsa **«Crear mi negocio»** (o escribe el nombre en «Empieza hoy»).
2. En **/registro** llena: tipo de negocio, nombre, su nombre, su WhatsApp, correo, contraseña, país (moneda y zona horaria) y acepta el aviso de privacidad.
3. Queda dentro del panel con:
   - una **prueba gratis de 14 días** con todo incluido;
   - él mismo como **primer profesional**, con horario de lunes a sábado (9:00–13:00 y 14:00–19:00);
   - un aviso que lo lleva a **añadir sus servicios**.

### 1.2 Configurar (una sola vez)
| Paso | Dónde | Qué hacer |
|---|---|---|
| Servicios | Panel → **Servicios** | Nombre, duración, precio y una **categoría** opcional (Cabello, Barba, Cejas…). Se pueden desactivar sin borrarlos. |
| Equipo | Panel → **Equipo** | Añadir profesionales con nombre y WhatsApp (obligatorio: ahí llegan los avisos). |
| Horarios | Equipo → un profesional | Franjas por día (por ejemplo con hora de almuerzo) y **ausencias** por días u horas. |
| Accesos | Equipo → un profesional | Crear su cuenta para que entre con su correo (ve solo sus citas). |
| Ajustes | Panel → **Ajustes** | Enlace del negocio, tipo, cada cuántos minutos hay turnos, antelación mínima (vale para reservar y para cambiar una cita), días hacia adelante y horas del recordatorio. Cada regla tiene un botón **«?»** que explica qué hace, con un ejemplo. También el **color** de la página de reservas, que pinta los botones y la tarjeta del nombre y el horario. |
| Imagen | Ajustes y **Galería** | Logo, portada y fotos de trabajos. |
| Reseñas | Panel → **Reseñas** | Ver las calificaciones de sus clientes y **ocultar** las que no quiera mostrar (puede volver a mostrarlas). |

### 1.3 Compartir el enlace
En **Ajustes** está «Tu enlace de reservas» (`/b/nombre-del-negocio`): se copia (o se comparte desde el celular) y se pone en la bio de Instagram, el estado de WhatsApp o Google.

### 1.4 El día a día
- **Agenda:** el día de todo el equipo o de un profesional. Cada cita se marca como **atendida**, **no vino** o **cancelada**; desde la cita se puede escribir al cliente por WhatsApp.
  - Un menú cambia la vista entre **Día**, **Semana**, **Mes** y **Año**, con flechas para avanzar o retroceder y «Hoy». **Semana:** cuadrícula por horas en computador y lista por día en el celular. **Mes:** cada día con un anillo que se llena según su ocupación (horas reservadas sobre las horas de trabajo); los días sin horario salen punteados. **Año:** los doce meses con un anillo pequeño por día. Tocar un día abre su vista Día. El filtro por profesional vale para las cuatro vistas.
  - **Vista Día:** arriba el día en grande («Mié. 16») y una franja de días con un punto en los que tienen citas. El **resumen del día** muestra el número de citas con las atendidas y las que no vinieron, y un **medidor en arco**: se llena con la ocupación del día y un sol marca la hora entre la apertura y el cierre; abajo, los ingresos del día y la próxima cita. El medidor se puede **ocultar** (queda recordado en ese equipo). Las citas se ven en una línea de tiempo con la hora a la izquierda, el color de su servicio, botón para llamar y la línea de «ahora».
- **Nueva cita** (manual): para quien llama o llega sin cita; bloquea esa hora.
- **Avisos:** la campana muestra reservas nuevas, cancelaciones y cambios.
- **App en el celular:** el panel avisa «Instala la app en tu celular» (en Android con el botón Instalar; en iPhone, Compartir → Agregar a inicio). Instalada, abre directo en la agenda, a pantalla completa, y sin internet muestra «Sin conexión» hasta que vuelva la señal.
- **Avisos en este celular:** en la campana se activan las notificaciones push del teléfono (reserva nueva, cambio de hora y cancelación), además del WhatsApp. En iPhone primero hay que instalar la app.
- **Clientes:** buscar por nombre (sin importar tildes) o teléfono; ver historial, «no vino» y dejar notas.
- **Métricas:** hoy, esta semana, este mes o un rango; por todo el equipo o por profesional.

### 1.5 Pagar el plan
1. Durante la prueba, arriba del panel aparece **«Prueba gratis: te quedan N días»**.
2. En **Mi plan** elige el plan: **Individual** (1 profesional), **Básico** (2 a 6), **Equipo** (2 a 15) o **Pro** (2 a 20). En el plan elegido indica **cuántos profesionales** paga: cada plan incluye 2 y cada profesional adicional suma un valor fijo al mes. Luego elige los meses (1, 3, 6 o 12, con descuento) y, si tiene, un **código de descuento**. El total se actualiza al momento; pulse **«Pagar»**.
3. Paga en **Wompi** (tarjeta, PSE, Nequi o Bancolombia). Al aprobarse, el plan se activa solo y vuelve a «Resultado del pago».
4. Si cambia de plan o de cantidad de profesionales teniendo días pagados, esos días se **convierten por valor** a lo nuevo.
5. Solo puede tener activos tantos profesionales como pagó; para añadir más, aumente la cantidad en **Mi plan**. No se puede pagar por menos profesionales de los que tiene activos: los planes que no alcanzan aparecen deshabilitados; para elegir menos, primero desactive profesionales en **Equipo**.
6. Si la prueba o el plan vencen sin pago: el panel lo avisa en rojo y la página de reservas **deja de aceptar citas nuevas**. Las citas ya hechas se mantienen y no se borra nada.

> Mientras no haya llaves de Wompi, en el computador de desarrollo aparece un **pago simulado** (aprobar o rechazar). En producción no existe.

---

## 2. Profesional del equipo

1. El dueño lo añade en **Equipo** y le crea un acceso; el profesional entra por **/ingresar** y la primera vez **cambia su contraseña**.
2. Si no tiene WhatsApp registrado, la app se lo pide antes de dejarlo seguir.
3. Ve **su agenda**, **clientes**, **métricas** (solo las suyas), **su horario** (puede cambiarlo y marcar ausencias) y la **galería** (puede subir fotos de sus trabajos).
4. Recibe por **WhatsApp**, en la **campana** y, si las activa, en las **notificaciones del celular** cada reserva, cancelación o cambio de sus citas.
5. No ve ajustes, servicios, el plan ni los datos de otros profesionales.

---

## 3. Cliente que reserva

### 3.1 Reservar
1. Abre el enlace del negocio (`/b/nombre-del-negocio`).
2. Elige **servicio** (puede filtrar por categoría y, con 6 o más servicios, buscar por nombre) → **profesional** (o «el primero libre») → **día** → **hora**.
3. Escribe nombre, WhatsApp, correo (opcional) y una nota (opcional); acepta el aviso de privacidad y pulsa **«Confirmar»**.
4. Ve **«¡Listo!»** con su cita y un enlace propio (`/cita/…`) para guardarla.

Si la hora se ocupó mientras reservaba, la app le avisa y le muestra las horas que quedan.

### 3.2 Antes de la cita
- Le llega un **recordatorio por WhatsApp** (y por correo si lo dejó) con un enlace a su cita.
- Desde el enlace puede **añadirla a Google Calendar**, **cambiarla** o **cancelarla**.

### 3.3 Cambiar la cita
1. En su enlace pulsa **«Cambiar fecha u hora»**.
2. Puede elegir otro **profesional**, **día** y **hora**; solo ve horas libres.
3. Confirma; la hora anterior queda libre y al profesional le llega el aviso.
4. Puede hacerlo **hasta 2 veces** por cita y con la antelación que defina el negocio.

### 3.4 Calificar la visita
Entre 1 hora y 3 días después de una cita atendida, el cliente recibe por correo y WhatsApp un enlace (`/resena/…`) para calificar con 1 a 5 estrellas y un comentario opcional. Puede hacerlo una sola vez, hasta 30 días después de la cita. La reseña aparece en la página de reservas del negocio con su nombre de pila y la inicial del apellido. Si el cliente se dio de baja de los recordatorios, no se le envía el enlace.

### 3.5 Cancelar
Pulsa **«Cancelar cita»** y confirma. La hora vuelve a estar disponible.

> El enlace de la cita **caduca cuando la cita termina**: desde entonces ya no muestra datos.

---

## 4. Administrador de la plataforma

Es administrador quien entra con un correo incluido en la variable `ADMIN_EMAILS` (en Vercel). Ese correo debe tener ya una cuenta: después nadie puede registrarse con él.

En **/admin**:
| Acción | Para qué |
|---|---|
| Ver negocios | Estado de cada uno (en prueba, activo, vencido), plan, profesionales activos, fechas. Avisa si un negocio tiene más profesionales de los que paga. |
| **Registrar pago** | Para pagos por fuera de Wompi (Nequi, transferencia): elige plan, **profesionales pagados** (dentro del rango del plan y nunca menos que los activos) y meses; se suman al periodo vigente. |
| **+7 días de prueba** | Alargar una prueba. |
| **Pausar** | Detener un negocio (deja de recibir reservas nuevas). |
| **Códigos de descuento** | Crear (porcentaje, usos máximos, vencimiento) y activar o desactivar. Cada negocio puede usar cada código una vez. |
| **Pagos** | Últimos 30 pagos en línea con su estado. |

**Diagnóstico diario:** cada día a las 6:00 a. m. (hora de Colombia) llega a los correos de `ADMIN_EMAILS` un informe de las últimas 24 horas: «Todo en orden», «Hay cosas para revisar» o «Requiere atención urgente», con lo encontrado (base de datos sin respuesta, recordatorios detenidos o con fallos, intentos repetidos de ingreso o de adivinar el código de administrador) y las cifras del día.

---

## 5. Estados de un negocio

| Estado | Cuándo | Página de reservas | Límite de profesionales |
|---|---|---|---|
| **En prueba** | 14 días desde el registro | Acepta reservas | Sin límite |
| **Activo** | Pagado hasta una fecha | Acepta reservas | Los profesionales pagados (Individual 1; Básico, Equipo y Pro según lo elegido) |
| **Vencido** | Sin prueba ni pago vigente | **No** acepta reservas nuevas | Según el último plan |
| **Demo** | El negocio de ejemplo `/b/demo` | Siempre acepta | Sin límite |
