// Páginas por función (/funciones/[funcion]). Solo lo que la app ya hace:
// cada promesa de aquí debe existir en el producto.

import type { IconName } from "./icons";

const GROUP_TITLES = ["Reciba reservas", "Organice su negocio", "Haga crecer su negocio"] as const;
type FeatureGroup = (typeof GROUP_TITLES)[number];
export type Preview = "booking" | "link" | "gallery" | "agenda" | "team" | "customers" | "reminder" | "reschedule" | "metrics" | "notice" | "return" | "privacy";

export type Feature = {
  slug: string;
  name: string;
  group: FeatureGroup;
  icon: IconName;
  /** Frase corta para el menú. */
  summary: string;
  title: string;
  intro: string;
  preview: Preview;
  steps: { title: string; text: string }[];
  points: string[];
};

export const FEATURES: Feature[] = [
  {
    slug: "reservas-online",
    name: "Reservas online",
    group: "Reciba reservas",
    icon: "calendar-check",
    summary: "Sus clientes reservan solos, 24/7",
    title: "Reservas online sin chats",
    intro: "Su cliente elige servicio, profesional, día y hora desde el celular. Sin crear cuenta, sin descargar nada y a cualquier hora.",
    preview: "booking",
    steps: [
      { title: "El cliente elige el servicio", text: "Ve la duración y el precio de cada uno." },
      { title: "Elige con quién y cuándo", text: "Solo le aparecen las horas libres de verdad." },
      { title: "Confirma con su WhatsApp", text: "Recibe un enlace para ver, cambiar o cancelar." },
    ],
    points: [
      "Dos clientes no pueden quedarse con la misma hora: se comprueba al confirmar.",
      "Usted decide cada cuántos minutos se ofrecen turnos, la antelación mínima y hasta cuántos días se puede reservar.",
      "Si el cliente no tiene preferencia de profesional, puede pedir «el primero libre».",
      "Funciona en cualquier país, con su hora, su moneda y su prefijo telefónico.",
    ],
  },
  {
    slug: "enlace-de-reservas",
    name: "Su enlace de reservas",
    group: "Reciba reservas",
    icon: "link",
    summary: "Para Instagram, WhatsApp y Google",
    title: "Un enlace para todas sus redes",
    intro: "Su negocio tiene su propia página de reservas con su nombre. Póngala en la bio de Instagram, en su estado de WhatsApp o en su perfil de Google.",
    preview: "link",
    steps: [
      { title: "Cree su negocio", text: "Su enlace queda listo al instante." },
      { title: "Compártalo", text: "Cópielo o compártalo desde el panel." },
      { title: "Reciba reservas", text: "Cada visita a su enlace puede ser una cita." },
    ],
    points: [
      "Su página muestra su logo, su portada, su dirección con enlace al mapa y su teléfono.",
      "Su horario de atención aparece en su página.",
    ],
  },
  {
    slug: "recordatorios",
    name: "Recordatorios por WhatsApp",
    group: "Reciba reservas",
    icon: "chat",
    summary: "Menos clientes que no llegan",
    title: "Recordatorios que sí se leen",
    intro: "Antes de cada cita reservada online le llega al cliente un WhatsApp con el día, la hora, el servicio y un enlace para cambiarla o cancelarla. Si dejó su correo, también por email.",
    preview: "reminder",
    steps: [
      { title: "Elija la antelación", text: "Por ejemplo 24 horas antes." },
      { title: "Sale solo", text: "No tiene que enviar nada a mano." },
      { title: "El cliente confirma o cambia", text: "Si no puede venir, libera la hora." },
    ],
    points: [
      "Por WhatsApp, donde de verdad se leen los mensajes.",
      "Sin cobros extra por mensaje: los recordatorios van incluidos en su plan.",
      "El enlace del recordatorio lleva a la cita, donde puede reprogramar o cancelar.",
    ],
  },
  {
    slug: "cambios-y-cancelaciones",
    name: "Cambios y cancelaciones",
    group: "Reciba reservas",
    icon: "refresh",
    summary: "El cliente reprograma solo",
    title: "Su cliente cambia su cita solo",
    intro: "Desde el enlace de su cita, el cliente elige otro día, otra hora o incluso otro profesional. La hora anterior queda libre para otra persona.",
    preview: "reschedule",
    steps: [
      { title: "El cliente abre su enlace", text: "El de la confirmación o el del recordatorio." },
      { title: "Elige otra hora", text: "Solo ve horas libres." },
      { title: "Listo", text: "Al profesional le llega el aviso del cambio." },
    ],
    points: [
      "Hasta dos cambios por cita, con la antelación que usted defina.",
      "Si cancela, la hora vuelve a estar disponible al instante.",
      "Sin llamadas ni mensajes para mover una cita.",
    ],
  },
  {
    slug: "agenda",
    name: "Agenda del día",
    group: "Organice su negocio",
    icon: "calendar",
    summary: "Todo su día en una pantalla",
    title: "Su día completo en una pantalla",
    intro: "Vea las citas del día de todo el equipo o de cada profesional, con el cliente, el servicio y lo que va a cobrar.",
    preview: "agenda",
    steps: [
      { title: "Abra su agenda", text: "Desde el celular o el computador." },
      { title: "Marque cada cita", text: "Atendida, no vino o cancelada, con un toque." },
      { title: "Agende a mano", text: "Para quien llama o llega sin cita." },
    ],
    points: [
      "Escriba al cliente por WhatsApp directamente desde su cita.",
      "Las citas manuales bloquean la hora para que nadie más la reserve.",
      "Vea de un vistazo cuántas citas tiene y cuánto ha previsto cobrar en el día.",
    ],
  },
  {
    slug: "equipo-y-horarios",
    name: "Equipo y horarios",
    group: "Organice su negocio",
    icon: "users",
    summary: "Horarios, pausas y ausencias",
    title: "Cada profesional con su horario",
    intro: "Defina el horario de cada persona con sus pausas, marque sus días libres y dele acceso propio para que vea sus citas.",
    preview: "team",
    steps: [
      { title: "Añada a su equipo", text: "Con su nombre, foto y WhatsApp." },
      { title: "Ponga su horario", text: "Varias franjas por día, por ejemplo con hora de almuerzo." },
      { title: "Dele su acceso", text: "Ve solo sus citas y gestiona su horario." },
    ],
    points: [
      "Ausencias por días o por horas: vacaciones, citas médicas, días libres.",
      "El profesional con acceso propio no ve los ajustes ni los datos del negocio.",
      "Puede desactivar a alguien sin borrar su historial.",
    ],
  },
  {
    slug: "clientes",
    name: "Clientes",
    group: "Organice su negocio",
    icon: "id-card",
    summary: "Historial y notas de cada cliente",
    title: "Conozca a cada cliente",
    intro: "Cada reserva crea o actualiza la ficha del cliente. Consulte su historial de citas y deje notas para la próxima visita.",
    preview: "customers",
    steps: [
      { title: "Reserva y queda guardado", text: "Sin tener que escribir nada." },
      { title: "Búsquelo como quiera", text: "Por nombre, sin importar tildes, o por teléfono en cualquier formato." },
      { title: "Deje notas", text: "Preferencias, el tono de tinte, lo que pidió." },
    ],
    points: [
      "Vea cuántas veces ha venido, cuándo fue su última cita y cuántas veces no llegó.",
      "Escríbale por WhatsApp desde su ficha.",
      "Sus clientes aceptan el aviso de privacidad al reservar.",
    ],
  },
  {
    slug: "avisos-al-equipo",
    name: "Avisos al equipo",
    group: "Organice su negocio",
    icon: "bell",
    summary: "Cada reserva llega a su WhatsApp",
    title: "Se entera de cada cambio",
    intro: "Cuando entra una reserva, se cancela o se reprograma, al profesional le llega un WhatsApp y un aviso en el panel. Nadie se entera tarde.",
    preview: "notice",
    steps: [
      { title: "El cliente reserva o cambia", text: "Desde la página del negocio o el enlace de su cita." },
      { title: "Llega el aviso", text: "Al WhatsApp del profesional y a la campana del panel." },
      { title: "Lo ve en su agenda", text: "Un toque y va al día de la cita." },
    ],
    points: [
      "Avisos de reserva nueva, cancelación y cambio de hora.",
      "En el cambio de hora se ve la hora anterior y la nueva.",
      "Cada profesional recibe solo los avisos de sus citas.",
    ],
  },
  {
    slug: "metricas",
    name: "Métricas",
    group: "Haga crecer su negocio",
    icon: "chart",
    summary: "Ingresos, ocupación y más",
    title: "Los números de su negocio",
    intro: "Mire sus reservas, sus ingresos y su ocupación, compárelos con el periodo anterior y descubra qué servicios y qué horas se piden más.",
    preview: "metrics",
    steps: [
      { title: "Elija el periodo", text: "Esta semana, este mes o las fechas que quiera." },
      { title: "Filtre por profesional", text: "O mire todo el negocio." },
      { title: "Compare", text: "Cada número contra el periodo anterior." },
    ],
    points: [
      "Ingresos realizados y previstos, ticket promedio y clientes nuevos.",
      "Cuántos no llegaron y cuántas citas se cancelaron.",
      "Ingresos por profesional, servicios más pedidos y horas más ocupadas.",
    ],
  },
  {
    slug: "galeria",
    name: "Galería de trabajos",
    group: "Haga crecer su negocio",
    icon: "image",
    summary: "Sus mejores trabajos a la vista",
    title: "Sus trabajos venden por usted",
    intro: "Suba fotos de sus cortes, diseños o tratamientos. Aparecen en su página de reservas para que sus clientes elijan viendo lo que hace.",
    preview: "gallery",
    steps: [
      { title: "Suba sus fotos", text: "Desde el celular o el computador." },
      { title: "Se optimizan solas", text: "Se reducen para cargar rápido, sin perder calidad." },
      { title: "Aparecen en su página", text: "Justo debajo de la reserva." },
    ],
    points: [
      "También puede poner foto a cada profesional.",
      "Cada profesional puede subir fotos de sus propios trabajos.",
      "Las fotos grandes del celular se reducen antes de subirse, así no gasta datos.",
    ],
  },
  {
    slug: "recordatorio-para-volver",
    name: "Recordatorio para volver",
    group: "Haga crecer su negocio",
    icon: "clock",
    summary: "Una invitación para repetir el servicio",
    title: "Invite a su cliente a volver",
    intro: "Elija cuántos días después de la visita conviene repetir cada servicio. Si su cliente sigue sin cita, recibe una sola invitación por WhatsApp y correo.",
    preview: "return",
    steps: [
      { title: "Defina el plazo", text: "Por ejemplo, elija 28 días para un corte de cabello." },
      { title: "El cliente recibe la invitación", text: "Se envía al cumplirse el plazo desde su última visita, si no tiene ninguna cita reservada." },
      { title: "Puede reservar el mismo servicio", text: "Un enlace le lleva a reservar. Otro le permite dejar de recibir estas invitaciones." },
    ],
    points: [
      "La ficha del cliente indica si decidió dejar de recibir invitaciones.",
      "Disponible en Equipo, Pro y durante la prueba gratis.",
    ],
  },
  {
    slug: "datos-seguros",
    name: "Sus datos seguros",
    group: "Haga crecer su negocio",
    icon: "gear",
    summary: "Descargue sus datos o borre su cuenta",
    title: "Sus datos seguros",
    intro: "Desde Ajustes puede descargar toda la información de su negocio o eliminar su cuenta cuando lo decida.",
    preview: "privacy",
    steps: [
      { title: "Abra Ajustes", text: "Allí encontrará las opciones para descargar sus datos y borrar su cuenta." },
      { title: "Descargue sus archivos", text: "Abra en Excel los archivos de clientes, citas, servicios, equipo y pagos." },
      { title: "Confirme si desea borrar su cuenta", text: "Al confirmar con su contraseña, se eliminan la cuenta y todos los datos del negocio." },
    ],
    points: [
      "La conexión es segura (HTTPS) y las contraseñas se guardan cifradas: nadie puede leerlas.",
      "Usamos los datos de sus clientes solo para gestionar sus citas. No los vendemos.",
      "Seguimos la Ley 1581 de 2012 sobre protección de datos personales en Colombia.",
    ],
  },
];

export const FEATURE_GROUPS = GROUP_TITLES.map(title => ({
  title,
  items: FEATURES.filter(feature => feature.group === title),
}));

export function featureBySlug(slug: string) {
  return FEATURES.find((f) => f.slug === slug);
}
