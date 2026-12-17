# AppTuServicio · Reporte de avances

**Periodo:** del 3 al 12 de noviembre de 2026 · **Estado al 12 de noviembre:** producto completo para empezar a vender; el cobro en línea espera las llaves de Wompi.

Este reporte resume qué se construyó, en qué estado está y qué falta. Está escrito para leerlo sin conocimientos técnicos. Los detalles técnicos están en [REQUISITOS.md](REQUISITOS.md) y en el [flujo de trabajo](FLUJO-DE-TRABAJO.md); el uso paso a paso, en el [manual de flujos](MANUAL-DE-FLUJOS.md).

---

## 1. Qué es AppTuServicio

Una agenda online para **barberías, peluquerías, uñas, estética, spa y cejas y pestañas**. Cada negocio se registra, configura sus servicios, su equipo y sus horarios, y recibe un **enlace propio** donde sus clientes reservan desde el celular, sin crear cuenta. Antes de cada cita, al cliente le llega un **recordatorio por WhatsApp** con un enlace para cambiarla o cancelarla.

**Cómo se diferencia** (según la investigación de competidores del 12 de noviembre): la agenda más simple de configurar, WhatsApp de verdad (para el cliente y para el profesional) y un **precio claro en pesos, sin complementos ni comisiones por reserva o por mensaje**.

---

## 2. Qué funciona hoy

| Área | Lo que ya hace |
|---|---|
| **Registro** | El dueño crea su negocio en minutos: elige tipo de negocio, país, moneda y zona horaria; queda con un horario de ejemplo. |
| **Página de reservas** | El cliente elige servicio, profesional (o «el primero libre»), día y hora. Solo ve horas libres de verdad; dos personas no pueden quedarse con la misma hora. Muestra logo, portada, galería, dirección con mapa, horario y **reseñas verificadas**. Los servicios se pueden filtrar por categoría y, con 6 o más, buscar por nombre. La tarjeta del nombre y el horario toma el color del negocio. |
| **Enlace de la cita** | Tras reservar, el cliente recibe un enlace para ver su cita, añadirla a su calendario, **cambiarla** (hasta 2 veces, con la antelación que fije el negocio) o **cancelarla**. El enlace caduca cuando termina la cita. |
| **Recordatorios** | Por WhatsApp (y por correo si el cliente lo deja), con las horas de antelación que elija el negocio. |
| **Avisos al equipo** | Cada reserva, cancelación o cambio llega al WhatsApp del profesional y a la campana del panel. |
| **Agenda** | El día de todo el equipo o de cada profesional; marcar atendida, no vino o cancelada; citas manuales para quien llama o llega sin cita. |
| **Equipo** | Horario de cada profesional con varias franjas por día, ausencias por días u horas, acceso propio para cada profesional (solo ve lo suyo). |
| **Clientes** | Lista con búsqueda sin tildes y por teléfono en cualquier formato; ficha con historial, notas y WhatsApp. |
| **Métricas** | Reservas, ingresos realizados y previstos, ticket promedio, no vino, cancelaciones, ocupación, clientes nuevos; gráficos por día, profesional, servicio y hora. |
| **Fotos** | Logo, portada, foto de cada profesional y galería. Las fotos se reducen en el celular antes de subirse. |
| **Planes y cobro** | Prueba gratis de 14 días; planes Individual (1 profesional), Básico (2 a 6), Equipo (2 a 15) y Pro (2 a 20), con la cantidad de profesionales que elija el dueño (cada plan incluye 2 y cada adicional suma un valor fijo al mes); pago por 1, 3, 6 o 12 meses con descuento; códigos de descuento; pago con Wompi (tarjeta, PSE, Nequi, Bancolombia) que activa el plan solo. Al vencer sin pago, la página deja de aceptar reservas nuevas (no se borra nada). |
| **Reseñas** | Tras una cita atendida, el cliente recibe un enlace (correo y WhatsApp) para calificar con estrellas y un comentario. Solo una reseña por cita, durante 30 días. El dueño las ve en **Reseñas** y puede ocultarlas. |
| **Administración** | Panel `/admin` para el dueño de la plataforma: ver negocios, registrar pagos manuales, alargar pruebas, pausar, crear códigos de descuento y ver los pagos. |
| **Web pública** | Portada con reserva de prueba interactiva, menús «Negocios» y «Funciones», 6 páginas por tipo de negocio, 10 páginas por función y página de precios. |
| **Diseño** | Marca propia (azul noche, celeste eléctrico), tipografía Bricolage Grotesque + DM Sans e íconos animados propios (trazo grueso, solo SVG y CSS), pensado primero para el celular. |

**Seguridad:** política de seguridad de contenido (solo se cargan recursos de la propia app; no se puede incrustar en otros sitios), límite de intentos al ingresar, registro de errores con Sentry sin datos personales (se activa con su clave) y ruta de salud para el monitoreo de caídas.

**Calidad:** 371 pruebas automáticas en verde, revisiones de seguridad y de código con agentes especializados (ECC) en cada etapa, y verificación en el navegador antes de cada entrega.

---

## 3. Cronología

| Fecha (2026) | Hito |
|---|---|
| **3 nov** | Primera versión («Turno»): agenda y reservas online para barberías. |
| **4 nov** | Estilo inicial, portada resistente a fallos; nombre CodeFade; cuentas para cada barbero con permisos; avisos al barbero. |
| **5 nov** | Reglas de reserva configurables, citas manuales, clientes con ficha y notas, métricas. Nace **AppTuServicio**: nombre, aviso de privacidad, tipos de negocio y primer sistema visual. |
| **6 nov** | Ajustes de diseño; fotos del negocio y de los profesionales. |
| **7 nov** | Preparación para el lanzamiento y correcciones de seguridad; el enlace de la cita caduca al terminar; WhatsApp obligatorio para cada profesional. |
| **8 nov** | Auditoría completa con ECC (prioridades 1 y 2); mejoras de rendimiento en reserva, base de datos y paneles; fotos reducidas antes de subirse. |
| **9 nov** | El cliente puede **reprogramar** su cita; búsqueda de clientes sin tildes y por teléfono. |
| **10 nov** | **Rediseño fase 1:** nueva portada con la reserva funcionando; fase 2: página de reservas y enlace de la cita. |
| **11 nov** | **Rediseño fase 3:** la marca en el panel, el ingreso y toda la app. |
| **12 nov** | **Cobro:** planes, prueba gratis, pagos con Wompi y códigos de descuento. Nueva tipografía. Investigación de competidores. **Web pública ampliada:** menús, páginas por negocio, por función y de precios; nuevo tipo «Cejas y pestañas». Documentación del proyecto. **Seguridad y errores:** política de seguridad de contenido, Sentry y ruta de salud. **Íconos animados** en la portada, los menús, las páginas y el panel. **Portada:** la sección «Todo en un solo lugar» pasa a un mosaico de 6 bloques (citas, clientes, equipo y horarios, página de reservas, métricas y avisos) que muestran cómo se ve la app dentro de un negocio. |
| **13 nov** | **Agenda con calendario:** vistas Día, Semana, Mes y Año en el panel. Prueba de diseño de un nuevo inicio para la portada (/prueba-inicio). |
| **14 nov** | Prueba del nuevo inicio pulida: titular cromado, cabecera y menú del celular de vidrio líquido, más profundidad. La demo «Pruébalo como tu cliente» de la portada ahora va paso a paso: cada elección se resume y se abre la siguiente. |
| **15 nov** | **Nueva portada:** el inicio de espacio con titular cromado y vidrio líquido pasa a ser la portada principal; se quita el inicio anterior y /prueba-inicio redirige a la portada. |
| **16 nov** | **App instalable (PWA):** el panel se instala en el celular con su ícono, abre en la agenda y tiene página «Sin conexión». **Notificaciones push** de cada reserva, cambio y cancelación al celular del profesional, además del WhatsApp. |
| **16 nov** | **Portada con continuidad:** al bajar, cada sección lleva una etiqueta numerada y su título cromado como el inicio; un hilo de luz con una órbita une las secciones, y el final vuelve al espacio (túnel invertido, pie oscuro y cabecera de vidrio oscuro). |
| **16 nov** | **Viaje por el túnel:** toda la portada pasa dentro de un túnel. Al bajar, la cámara avanza: los anillos vienen hacia ti y las paredes se ven detrás de cada sección, que ahora es un panel de vidrio oscuro. Al final el túnel se abre y se sale al espacio del cierre. En desarrollo ya no se registra el service worker (servía estilos viejos). |
| **16 nov** | **Entrada al vórtice:** al bajar del inicio, el espacio se acerca a la garganta del túnel y el titular queda atrás; al cruzar, las paredes giran en remolino y las estelas de luz se alargan a velocidad warp, y luego se calma. Sin bibliotecas nuevas. |
| **17 nov** | **Prueba editorial** (`/prueba-editorial`, sin indexar): portada alternativa clara y minimalista a partir de un video de referencia. Titulares gigantes, esferas de vidrio que refractan el texto (Three.js), galería de la app que se arrastra, manifiesto y scroll suave (Lenis). La portada actual no cambia. |
| **17 nov** | **Prueba editorial · portátil:** en el inicio, en lugar de las esferas, un portátil 3D sobre una roca detrás del titular, con la reserva de ejemplo funcionando en su pantalla. |
| **17 nov** | **Prueba editorial · celular:** el inicio pasa a un celular 3D detrás del titular, con la reserva funcionando, sobre un fondo degradado difuso; el portátil sobre la roca se mueve junto al título de «Al servicio de tu negocio». |
| **18 nov** | **Prueba editorial · rediseño:** tema oscuro con celeste, títulos con Royal Imperial (pendiente el archivo) y textos en IBM Plex Sans; nuevo orden (Cómo funciona, Al servicio, Beneficios, Precios, Preguntas). La pantalla del celular pasa a ser una imagen y la entrada ya no se traba. |
| **18 nov** | **Prueba editorial · cierre:** las esferas de «Empieza hoy» pasan a vidrio celeste (borde y reflejos claros, sin discos negros ni cortes bajo la barra), titular más grande en celular y nuevo pie de página con negocios, funciones y enlaces de la empresa. |
| **18 nov** | **Prueba editorial · fondo claro:** la página pasa de noche a pastel celeste (fondo celeste muy pálido, tarjetas blancas, textos azul noche y celeste de la marca en botones); barra, inicio, vidrio del cierre y pie de página también claros. |
| **19 nov** | **Prueba editorial · textos:** se decide que esta página será el nuevo inicio. Textos reescritos en tono profesional (de «usted»): titular «Sus clientes reservan solos», pasos, beneficios, precios, seis preguntas frecuentes (nueva: duración de la prueba) y cierre «Empiece hoy»; botones «Comenzar prueba gratuita». El recordatorio de ejemplo copia el mensaje real. |
| **20 nov** | **Prueba editorial · funciones:** las 4 tarjetas de beneficios pasan a 4 grupos de funciones (Reservas en línea, Agenda y equipo, Clientes y recordatorios, Métricas del negocio), cada uno con su lista y una mini pantalla de la app sobre bandeja celeste. Solo funciones que ya existen. Título «Una agenda que trabaja por usted» centrado y un poco más pequeño. |
| **24 nov** | **Nueva portada:** la prueba editorial pasa a ser la página principal (`/`), ya indexable. Se borró la portada anterior (túnel cósmico) y sus piezas; `/prueba-editorial` deja de existir. Quien tiene sesión abierta sigue entrando directo a su panel. |
| **24 nov** | **Tema de la portada en las demás páginas:** precios, cada tipo de negocio y cada función usan ahora la barra de vidrio, el pie y los colores y letras de la portada (pastel celeste, Royal Imperial e IBM Plex Sans), con tarjetas blancas, vistas previas sobre bandeja celeste y cierre claro. Ingresar, registro y recuperar contraseña también, con la insignia de la marca. El panel y la página de reservas no cambian. Los textos quedan como estaban. |
| **24 nov** | **Menú en el celular:** la barra tiene un botón «Menú» que abre un panel con Funciones, Precios, Preguntas, Ingresar, los tipos de negocio y todas las funciones (en grupos que se despliegan) y el botón para crear el negocio. Se cierra con Escape, tocando fuera o al elegir un enlace. En computador la barra no cambia. |
| **25 nov** | **Mini pantallas animadas y páginas públicas como la portada:** las cuatro mini pantallas de funciones se animan una vez al aparecer (se marca la hora, llega el aviso, la nota se escribe, crecen las barras); quietas con movimiento reducido. Las páginas de cada negocio y función tienen el titular gigante centrado con la vista previa debajo, y en ellas y en precios el cierre es «Empieza hoy» con las esferas de vidrio de la portada (se quitó la frase para escribir el nombre del negocio). |
| **25 nov** | **Imagen al compartir:** al pegar un enlace en WhatsApp, Instagram o Facebook sale una tarjeta con el tema de la portada (fondo pastel celeste, insignia, titular en Royal Imperial y esferas de vidrio). Una general para el inicio y una propia para precios, cada tipo de negocio y cada función. La dirección de la web sale de `APP_URL` (o del dominio de producción de Vercel). |
| **25 nov** | **Selector de meses en precios:** en la página de precios y en la portada, botones de 1, 3, 6 y 12 meses. Cada plan muestra el precio por mes con el descuento, el normal tachado y el total con lo que se ahorra; el total es el mismo que se cobra en «Mi plan». Empieza en 1 mes; en el celular las opciones van en 2 × 2. |
| **25 nov** | **Carga más pulida en celular:** mientras se descargan el celular y el portátil en 3D se ve una silueta clara con un brillo que pasa, en el mismo sitio, que se desvanece al aparecer el 3D. En celulares con poca memoria, pocos núcleos o ahorro de datos, el 3D y las esferas de vidrio se dibujan con menos calidad (sin sombras proyectadas, menos resolución y menos muestras) para que la página no se ponga lenta. |
| **3 dic** | **Textos del inicio concretos y directos:** frases cortas en todas las secciones (pasos, funciones, precios y preguntas), botón «Probar 14 días gratis» y una pregunta menos (la duración de la prueba ya está en precios). Se retoma el reparto de trabajo: ECC revisa, Codex implementa lo acotado y Claude integra y verifica. |
| **3 dic** | **Menú «Negocios» en computador:** en la barra, «Negocios» abre un panel con los 6 tipos de negocio en dos grupos (Cabello; Estética y belleza), cada uno con su ícono. Se abre al pasar el mouse o con clic y se cierra con Escape, clic fuera o al elegir. En el celular sigue el menú completo. |
| **3 dic** | **Planes con funciones distintas:** Básico (1 profesional) trae reservas, agenda, recordatorios, cambios del cliente e historial; Equipo (hasta 5) suma notas, galería, acceso propio para cada profesional, aviso por WhatsApp al profesional y métricas de hoy y de la semana; Pro (sin límite) suma métricas completas y comparación. Se aplica de verdad en la app (servidor y panel, con aviso «Ver planes»); en la prueba de 14 días todo está incluido. Lo que ya existía no se borra: se ve, y fotos y notas se pueden borrar. Precios y portada muestran lo que incluye cada plan. Revisado con ECC (seguridad y código): sin hallazgos graves. |
| **3 dic** | **Aparatos sin 3D, con el sistema funcionando:** el celular 3D del inicio y el portátil 3D se cambiaron por aparatos hechos con CSS (estilo de los ejemplos del usuario). El inicio muestra un celular inclinado delante del titular con la reserva: se marca la hora y llega «¡Reserva confirmada!». «Al servicio de su negocio» muestra un portátil con la agenda del día del dueño y un celular con la reserva; al bajar entran la reserva nueva y su aviso. Three.js ya no se descarga al abrir la página: solo al acercarse al cierre con las esferas de vidrio. En celular, el aparato va entre el titular y el botón. |
| **5 dic** | **Toda la web y el panel en «usted»:** precios, tipos de negocio, funciones, ingreso, registro, recuperar contraseña, panel del dueño y mensajes de error pasan a «usted». Lo que ve el cliente final (página de reservas, su cita, WhatsApp y correos) sigue en «tú», porque así le habla el negocio. Trabajo repartido: Codex hizo el panel y las páginas de negocios y funciones; Claude, precios, ingreso, avisos de plan, integración y revisión. |
| **5 dic** | **Acceso del equipo según el plan:** si el negocio queda en Básico (o vence en ese plan), los profesionales con cuenta propia ven «Su acceso está en pausa» y no entran al panel ni reciben avisos de reservas; sus cuentas se conservan y vuelven a funcionar solas al pasar a Equipo o Pro. Quien es profesional en un negocio y dueño de otro entra a su propio negocio. Además, las listas de Equipo y Pro en precios salen de las mismas funciones que bloquea la app (no pueden quedar distintas) y las métricas de Equipo ya no calculan lo que solo muestra Pro. Codex lo programó; Claude lo revisó con ECC (seguridad) y lo probó en local. |
| **5 dic** | **Guía de primeros pasos:** el dueño que acaba de registrarse ve arriba de la agenda una tarjeta «Primeros pasos» con su avance y 4 pasos: añadir servicios, revisar el horario, subir el logo (la portada es opcional) y compartir el enlace de reservas (se puede compartir desde la misma tarjeta). Si el plan permite equipo, aparece además «Añada a su equipo» como opcional. Cada paso se marca solo; la guía se cierra para siempre al terminar o con «Ocultar guía». A los negocios que ya existían no les aparece. Codex lo programó; Claude ajustó el diseño (barra de avance y marcas), aplicó la revisión ECC y lo probó en local con un negocio nuevo, en computador y celular. |
| **5 dic** | **Confirmación al cliente cuando cambia su cita:** cuando el cliente cambia la fecha u hora desde su enlace, recibe por WhatsApp (si dejó teléfono) y por correo (si dejó correo) la hora anterior y la nueva, con el profesional y el enlace para ver o cancelar la cita. Antes solo se le avisaba al profesional. El WhatsApp necesita que Meta apruebe la plantilla «cambio_cita_cliente»; mientras tanto sale solo el correo. Codex lo programó; Claude aplicó la revisión ECC y lo probó en local reservando y cambiando una cita. |
| **7 dic** | **Borrar la cuenta, descargar los datos y ayuda por WhatsApp:** en Ajustes, la nueva sección «Sus datos» permite al dueño descargar un ZIP con clientes, citas, servicios, equipo y pagos (archivos que se abren en Excel) y borrar su cuenta al instante, confirmando con la contraseña y el nombre del negocio; se borran el negocio y todo lo suyo, incluidas las fotos. Un profesional puede borrar su propio usuario desde «Mi horario» sin tocar el negocio. Si el dueño tiene otro negocio, no se borra nada y se le pide escribir a soporte. En el panel aparece «Ayuda», que abre WhatsApp con el número de soporte (variable `SUPPORT_WHATSAPP`). Lo pide la ley de datos personales. Codex lo programó; Claude aplicó la revisión ECC y lo probó en local con un negocio de prueba. |
| **7 dic** | **Recordatorio para volver (planes Equipo y Pro):** en Servicios, cada servicio puede tener «Recordatorio para volver (días)», por ejemplo 28 para un corte. Cuando pasan esos días desde la última visita y el cliente no tiene otra cita reservada, le llega una sola invitación por WhatsApp y correo con el enlace para reservar ese mismo servicio y otro para no recibir más. La ficha del cliente muestra si pidió no recibirlos. Cuenta como visita una cita marcada «Atendida» o una reservada que ya pasó. **Arreglo de paso:** el envío automático de los recordatorios de cita fallaba en la base de datos por un problema de tipos en la consulta; quedó corregido. El WhatsApp necesita que Meta apruebe la plantilla «recordatorio_volver» (de tipo Marketing); mientras tanto sale solo el correo. Codex lo programó; Claude aplicó la revisión ECC y lo probó en local. |
| **7 dic** | **Portada más directa, menú de funciones y página de precios completa:** la portada quedó con lo concreto: «Sus clientes reservan solos», «Así funciona», «Al servicio de su negocio» con el carrusel y las funciones en resumen (cada una lleva a su página y hay un botón «Ver todas las funciones»), una franja «Desde $29.900 al mes · 14 días gratis» con «Ver planes», y el cierre. El menú «Funciones» se abre en 3 grupos con íconos (Reciba reservas, Organice su negocio, Haga crecer su negocio); en el celular, como lista. Nuevas páginas: «Todas las funciones», «Recordatorio para volver» y «Sus datos seguros». Precios ahora tiene «Cómo adquirir su plan» (pasos, medios de pago y descuentos por meses), la tabla «Compare los planes» y las preguntas frecuentes. Codex lo programó (se quedó sin cupo al final); Claude lo terminó, ajustó el menú para pantallas medianas y lo probó en computador y celular. |
| **7 dic** | **Panel de administrador y plan cortesía:** el panel /admin, solo para los correos de `ADMIN_EMAILS`, ahora pide además un código de 6 dígitos que llega al correo (vence en 10 minutos; la sesión dura 12 horas y se cierra al salir de la cuenta). Tiene seis secciones: **Resumen** (negocios activos, en cortesía, en prueba y vencidos; ingresos y reservas del mes; negocios nuevos por semana; avisos de lo que hay que revisar), **Negocios** (buscador por nombre, dirección, teléfono o correo, y una ficha con clientes, citas, equipo, pagos, historial y las acciones: registrar pago, alargar prueba, pausar, dar o quitar el plan cortesía y borrar el negocio), **Usuarios** (enviar enlace para cambiar contraseña, cerrar sus sesiones, bloquear o desbloquear el acceso), **Pagos y códigos**, **Envíos** (cada ejecución del envío automático con los recordatorios que fallaron; se guarda 30 días) e **Historial** (todo lo que se hace en el panel). El **plan cortesía** exime a un negocio de pagar sin fecha de fin: se elige el plan (Básico, Equipo o Pro) y un motivo; el dueño ve «Plan … cortesía» en «Mi plan» y no le aparece el cobro. Codex se quedó sin cupo; Claude lo programó, aplicó la revisión de seguridad ECC (sin hallazgos críticos ni altos) y lo probó en local. |
| **7 dic** | **Titular de la portada en movimiento:** «Sus clientes» y «reservan solos» ahora corren como dos cintas infinitas hacia la izquierda, de borde a borde y sin pausa (unos 30 segundos por vuelta; la segunda línea un poco más lenta). Quien tiene activado «reducir movimiento» en su equipo ve el titular quieto, y los lectores de pantalla leen la frase una sola vez. Probado en computador y celular. Ajuste del mismo día: en pantallas muy anchas o con el zoom reducido la cinta dejaba un lado vacío; ahora tiene el doble de repeticiones (misma velocidad) y cruza de borde a borde en todos los tamaños probados, de celular a 4K. |
| **9 dic** | **Portada más compacta:** el espacio vacío entre las secciones del inicio se redujo a la mitad, para que la página se lea seguida sin huecos grandes. Probado en computador y celular. |
| **9 dic** | **«Así funciona» mejor explicado:** los tres pasos de la portada ahora cuentan qué pasa en cada uno: la página de reservas con el nombre del negocio, cómo reserva el cliente sin crear cuenta y solo en horas libres, y el recordatorio por WhatsApp o correo con enlace para cambiar o cancelar. Se añadió una frase de entrada y el texto se lee más grande. |
| **9 dic** | **Cierre sin burbujas:** se quitaron las esferas de vidrio del cierre «Empiece hoy» en la portada y en las páginas de precios, funciones y negocios. Ahora el título se ve limpio y las páginas ya no descargan la librería 3D, así que cargan más rápido. |
| **9 dic** | **Panel del negocio renovado y con más color:** el panel tiene una barra lateral de íconos (en el celular, una barra flotante abajo) y una cabecera con el nombre del negocio y las iniciales del usuario. Arriba de la agenda del día aparece el **resumen del día**: el número de citas en grande, la comparación con el mismo día de la semana pasada, un medidor de ocupación y cuatro tarjetas de colores (ingresos del día, próxima cita, atendidas y no vinieron) que llevan a su detalle. Debajo, la **agenda por profesional**: una fila por persona con sus citas como bloques de su color sobre las horas, las horas fuera de su horario rayadas y una línea en la hora actual; tocar un bloque lleva a la cita. Clientes, Equipo y Métricas usan los mismos colores. Probado en computador, tablet y celular. |
| **10 dic** | **Cada negocio elige sus colores:** en Servicios, cada servicio puede tener su color, y así se pintan sus citas en la agenda del día. En Equipo, cada profesional tiene el suyo, que se usa en su fila de la agenda y en su inicial. En Ajustes, el negocio elige el color de su página de reservas (botones y lo elegido). Se escoge de una paleta de 10 colores probados para que el texto siempre se lea; si no elige, el color se asigna solo. Codex hizo la base de datos y el guardado; Claude, el selector, la agenda y la página de reservas. |
| **16 dic** | **Panel principal renovado:** el día se muestra en grande («Mié. 16») con una franja de días que marca con un punto los que tienen citas. Las tarjetas de colores se cambiaron por un **medidor en arco**: se llena con la ocupación del día, un sol avanza con la hora entre la apertura y el cierre, y abajo están los ingresos y la próxima cita; se puede ocultar. Las atendidas y las que no vinieron quedan bajo el número de citas. Las citas del día pasan a una línea de tiempo con la hora a la izquierda, tarjetas con el color del servicio, botón para llamar y la línea de «ahora». En las vistas **Mes** y **Año**, cada día tiene un anillo con su ocupación. Claude hizo el medidor y la vista diaria; Codex, el cálculo de ocupación y los anillos. Probado en computador y celular. |
| **15 dic** | **Títulos con otra tipografía:** Royal Imperial queda solo en el titular de la portada («Sus clientes reservan solos») y en el cierre «Empiece hoy». Los demás títulos de la portada y de las páginas de precios, funciones y negocios pasan a Bricolage Grotesque, la misma fuente de títulos del panel, en mayúscula inicial. No agrega descargas porque esa fuente ya se cargaba. Probado en computador y celular. |
| **12 dic** | **Planes con cantidad de profesionales, reseñas y más ayuda:** (1) nuevo plan **Individual** (1 profesional, $29.900) y en Básico (2 a 6), Equipo (2 a 15) y Pro (2 a 20) el dueño elige cuántos profesionales paga; el precio sube con cada profesional adicional, en **Mi plan** y en la página de precios, y el límite de profesionales activos es lo pagado. Los negocios que ya tenían Equipo o Pro conservan su límite anterior. No se puede pagar por menos profesionales de los activos, y el administrador elige la cantidad al registrar un pago manual. (2) Las tarjetas de planes se elevan al pasar el cursor. (3) En **Ajustes**, cada regla de reserva tiene un botón «?» con su explicación y un ejemplo. (4) La tarjeta del nombre y el horario de la página de reservas toma el color elegido por el negocio. (5) **Categorías de servicios** con buscador y botones en la página de reservas. (6) **Reseñas verificadas** de clientes atendidos, que el negocio puede ocultar. Claude hizo los planes, la ayuda, el color y la verificación; Codex, las categorías y las reseñas; un revisor de seguridad revisó el cobro. Probado en el navegador con un pago simulado y una reseña de prueba. |
| **10 dic** | **Diagnóstico diario por correo:** todos los días a las 6:00 a. m. llega a los administradores un informe de las últimas 24 horas que dice si todo está en orden o qué revisar: si la base de datos responde, si los recordatorios se están enviando y si fallaron, si alguien intentó entrar muchas veces (ingreso, registro, recuperar contraseña, reservas) o adivinar el código de administrador. Solo lleva cifras, nunca datos de clientes. Se activa al publicar. Codex programó el análisis y sus pruebas; Claude, la consulta, el correo y la programación diaria. |

---

## 4. Estado de publicación

| | Estado |
|---|---|
| **En producción** (apptuservicio.vercel.app) | Todo hasta el 15 de diciembre: planes por cantidad de profesionales, reseñas, categorías, diagnóstico diario, panel de administrador, app instalable y el resto de lo listado arriba. Publicado el 15 dic; los negocios existentes empezaron su prueba de 14 días. |
| **Pagos en línea** | Aún desactivados: faltan las llaves de Wompi (esperan los datos del negocio). En «Mi plan» el negocio ve que debe escribir para activar su plan. |
| **Correo** | Temporal con `onboarding@resend.dev`: solo llegan los correos al administrador (código de `/admin` y diagnóstico). Con dominio propio llegarán también los de negocios y clientes. |

---

## 5. Costos estimados de operación

Para 20 a 100 negocios (en pesos colombianos, dólar a 3.250; estimados a confirmar con cada proveedor):

| | 20 negocios | 100 negocios |
|---|---|---|
| Operación al mes (hosting, base de datos, WhatsApp, correo) | ≈ 142.000 | ≈ 440.000 – 555.000 |
| Por negocio al mes | ≈ 7.100 | ≈ 4.400 – 5.500 |
| Inversión inicial (Google Play y dominio) | ≈ 115.000 | ≈ 115.000 |
| Publicidad (opcional) | 300.000 – 1.000.000 al mes | 300.000 – 1.000.000 al mes |

Con los precios de ejemplo (Básico 29.900, Equipo 59.900, Pro 99.900 al mes), unos 5 negocios pagando cubren la operación del escenario de 20.

---

## 6. Lo que falta

### Para empezar a cobrar (depende de los datos del negocio)
1. **Formalizar** (RUT o empresa) y abrir la cuenta de **Wompi**.
2. Probar un pago con las llaves de prueba en local y luego **publicar**.
3. Completar el **aviso de privacidad** (titular, NIT o cédula, ciudad, correo) y escribir los **términos y condiciones**.
4. En Vercel: plan **Pro**, variables `ADMIN_EMAILS`, de Wompi y de Sentry, y el **dominio** propio. Crear la cuenta de **Sentry** y el monitor en **UptimeRobot**.
5. Terminar la aprobación de las **plantillas de WhatsApp** en Meta y configurar el aviso programado (cron).

### Mejoras que se pueden hacer ya
- **Guía de primeros pasos** al registrarse.
- **Confirmación al cliente** cuando reprograma.
- **App instalable** (PWA), paso previo para la Play Store.
- **Borrar cuenta y exportar datos**; botón de soporte en el panel.

### Ideas para destacar frente a la competencia
1. **Anticipo para reservar** (con Wompi): la mejor defensa contra quien no llega.
2. **Recordatorio para volver** («hace 4 semanas de tu corte, ¿reservas?»).
3. **Reseñas verificadas** y **mapa de negocios**.
4. **Lista de espera** para llenar cancelaciones de último minuto.
5. Más adelante: «Lo quiero ya» (solicitudes tipo InDrive), modo oscuro, app de iPhone.

### Imágenes
Están definidas 8 imágenes (objetos 3D de belleza y fotos con celular) con sus instrucciones para generarlas con IA. Cuando estén listas se integran en la portada, precios, «Así funciona», funciones e ingreso.
