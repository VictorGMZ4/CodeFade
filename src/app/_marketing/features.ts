// Páginas por función (/funciones/[funcion]). Solo lo que la app ya hace:
// cada promesa de aquí debe existir en el producto.

import type { IconName } from "./icons";

export type FeatureGroup = "Atrae" | "Organiza" | "Fideliza";
export type Preview = "booking" | "link" | "gallery" | "agenda" | "team" | "customers" | "reminder" | "reschedule" | "metrics" | "notice";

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

export const GROUP_TEXT: Record<FeatureGroup, string> = {
  Atrae: "Que te encuentren y reserven",
  Organiza: "Tu día y tu equipo en orden",
  Fideliza: "Que vuelvan y no fallen",
};

export const FEATURES: Feature[] = [
  {
    slug: "reservas-online",
    name: "Reservas online",
    group: "Atrae",
    icon: "calendar-check",
    summary: "Tus clientes reservan solos, 24/7",
    title: "Reservas online sin chats",
    intro: "Tu cliente elige servicio, profesional, día y hora desde el celular. Sin crear cuenta, sin descargar nada y a cualquier hora.",
    preview: "booking",
    steps: [
      { title: "Elige el servicio", text: "Ve la duración y el precio de cada uno." },
      { title: "Elige con quién y cuándo", text: "Solo aparecen las horas libres de verdad." },
      { title: "Confirma con su WhatsApp", text: "Recibe un enlace para ver, cambiar o cancelar." },
    ],
    points: [
      "Dos clientes no pueden quedarse con la misma hora: se comprueba al confirmar.",
      "Tú decides cada cuántos minutos se ofrecen turnos, la antelación mínima y hasta cuántos días se puede reservar.",
      "Si no tienes preferencia de profesional, el cliente puede pedir «el primero libre».",
      "Funciona en cualquier país, con su hora, su moneda y su prefijo telefónico.",
    ],
  },
  {
    slug: "enlace-de-reservas",
    name: "Tu enlace de reservas",
    group: "Atrae",
    icon: "link",
    summary: "Para Instagram, WhatsApp y Google",
    title: "Un enlace para todas tus redes",
    intro: "Tu negocio tiene su propia página de reservas con tu nombre. Ponla en la bio de Instagram, en tu estado de WhatsApp o en tu perfil de Google.",
    preview: "link",
    steps: [
      { title: "Crea tu negocio", text: "Tu enlace queda listo al instante." },
      { title: "Compártelo", text: "Cópialo o compártelo desde el panel." },
      { title: "Recibe reservas", text: "Cada visita a tu enlace puede ser una cita." },
    ],
    points: [
      "Tu página muestra tu logo, tu portada, tu dirección con enlace al mapa y tu teléfono.",
      "Tu horario de atención aparece en tu página.",
    ],
  },
  {
    slug: "galeria",
    name: "Galería de trabajos",
    group: "Atrae",
    icon: "image",
    summary: "Tus mejores trabajos a la vista",
    title: "Tus trabajos venden por ti",
    intro: "Sube fotos de tus cortes, diseños o tratamientos. Aparecen en tu página de reservas para que tus clientes elijan viendo lo que haces.",
    preview: "gallery",
    steps: [
      { title: "Sube tus fotos", text: "Desde el celular o el computador." },
      { title: "Se optimizan solas", text: "Se reducen para cargar rápido, sin perder calidad." },
      { title: "Aparecen en tu página", text: "Justo debajo de la reserva." },
    ],
    points: [
      "También puedes poner foto a cada profesional.",
      "Cada profesional puede subir fotos de sus propios trabajos.",
      "Las fotos grandes del celular se reducen antes de subirse, así no gastas datos.",
    ],
  },
  {
    slug: "agenda",
    name: "Agenda del día",
    group: "Organiza",
    icon: "calendar",
    summary: "Todo tu día en una pantalla",
    title: "Tu día completo en una pantalla",
    intro: "Ve las citas del día de todo el equipo o de cada profesional, con el cliente, el servicio y lo que vas a cobrar.",
    preview: "agenda",
    steps: [
      { title: "Abre tu agenda", text: "Desde el celular o el computador." },
      { title: "Marca cada cita", text: "Atendida, no vino o cancelada, con un toque." },
      { title: "Agenda a mano", text: "Para quien llama o llega sin cita." },
    ],
    points: [
      "Escribe al cliente por WhatsApp directamente desde su cita.",
      "Las citas manuales bloquean la hora para que nadie más la reserve.",
      "Ves de un vistazo cuántas citas tienes y cuánto has previsto cobrar en el día.",
    ],
  },
  {
    slug: "equipo-y-horarios",
    name: "Equipo y horarios",
    group: "Organiza",
    icon: "users",
    summary: "Horarios, pausas y ausencias",
    title: "Cada profesional con su horario",
    intro: "Define el horario de cada persona con sus pausas, marca sus días libres y dale acceso propio para que vea sus citas.",
    preview: "team",
    steps: [
      { title: "Añade a tu equipo", text: "Con su nombre, foto y WhatsApp." },
      { title: "Pon su horario", text: "Varias franjas por día, por ejemplo con hora de almuerzo." },
      { title: "Dale su acceso", text: "Ve solo sus citas y gestiona su horario." },
    ],
    points: [
      "Ausencias por días o por horas: vacaciones, citas médicas, días libres.",
      "El profesional con acceso propio no ve los ajustes ni los datos del negocio.",
      "Puedes desactivar a alguien sin borrar su historial.",
    ],
  },
  {
    slug: "clientes",
    name: "Clientes",
    group: "Organiza",
    icon: "id-card",
    summary: "Historial y notas de cada cliente",
    title: "Conoce a cada cliente",
    intro: "Cada reserva crea o actualiza la ficha del cliente. Consulta su historial de citas y deja notas para la próxima visita.",
    preview: "customers",
    steps: [
      { title: "Reserva y queda guardado", text: "Sin tener que escribir nada." },
      { title: "Búscalo como quieras", text: "Por nombre, sin importar tildes, o por teléfono en cualquier formato." },
      { title: "Deja notas", text: "Preferencias, el tono de tinte, lo que pidió." },
    ],
    points: [
      "Ve cuántas veces ha venido, cuándo fue su última cita y cuántas veces no llegó.",
      "Escríbele por WhatsApp desde su ficha.",
      "Tus clientes aceptan el aviso de privacidad al reservar.",
    ],
  },
  {
    slug: "recordatorios",
    name: "Recordatorios por WhatsApp",
    group: "Fideliza",
    icon: "chat",
    summary: "Menos clientes que no llegan",
    title: "Recordatorios que sí se leen",
    intro: "Antes de cada cita reservada online le llega al cliente un WhatsApp con el día, la hora, el servicio y un enlace para cambiarla o cancelarla. Si dejó su correo, también por email.",
    preview: "reminder",
    steps: [
      { title: "Eliges la antelación", text: "Por ejemplo 24 horas antes." },
      { title: "Sale solo", text: "No tienes que enviar nada a mano." },
      { title: "El cliente confirma o cambia", text: "Si no puede venir, libera la hora." },
    ],
    points: [
      "Por WhatsApp, donde de verdad se leen los mensajes.",
      "Sin cobros extra por mensaje: los recordatorios van incluidos en tu plan.",
      "El enlace del recordatorio lleva a la cita, donde puede reprogramar o cancelar.",
    ],
  },
  {
    slug: "cambios-y-cancelaciones",
    name: "Cambios y cancelaciones",
    group: "Fideliza",
    icon: "refresh",
    summary: "El cliente reprograma solo",
    title: "Tu cliente cambia su cita solo",
    intro: "Desde el enlace de su cita, el cliente elige otro día, otra hora o incluso otro profesional. La hora anterior queda libre para otra persona.",
    preview: "reschedule",
    steps: [
      { title: "Abre su enlace", text: "El de la confirmación o el del recordatorio." },
      { title: "Elige otra hora", text: "Solo ve horas libres." },
      { title: "Listo", text: "Al profesional le llega el aviso del cambio." },
    ],
    points: [
      "Hasta dos cambios por cita, con la antelación que tú definas.",
      "Si cancela, la hora vuelve a estar disponible al instante.",
      "Sin llamadas ni mensajes para mover una cita.",
    ],
  },
  {
    slug: "metricas",
    name: "Métricas",
    group: "Fideliza",
    icon: "chart",
    summary: "Ingresos, ocupación y más",
    title: "Los números de tu negocio",
    intro: "Mira tus reservas, tus ingresos y tu ocupación, compáralos con el periodo anterior y descubre qué servicios y qué horas se piden más.",
    preview: "metrics",
    steps: [
      { title: "Elige el periodo", text: "Esta semana, este mes o las fechas que quieras." },
      { title: "Filtra por profesional", text: "O mira todo el negocio." },
      { title: "Compara", text: "Cada número contra el periodo anterior." },
    ],
    points: [
      "Ingresos realizados y previstos, ticket promedio y clientes nuevos.",
      "Cuántos no llegaron y cuántas citas se cancelaron.",
      "Ingresos por profesional, servicios más pedidos y horas más ocupadas.",
    ],
  },
  {
    slug: "avisos-al-equipo",
    name: "Avisos al equipo",
    group: "Fideliza",
    icon: "bell",
    summary: "Cada reserva llega a tu WhatsApp",
    title: "Te enteras de cada cambio",
    intro: "Cuando entra una reserva, se cancela o se reprograma, al profesional le llega un WhatsApp y un aviso en el panel. Nadie se entera tarde.",
    preview: "notice",
    steps: [
      { title: "El cliente reserva o cambia", text: "Desde tu página o su enlace." },
      { title: "Llega el aviso", text: "Al WhatsApp del profesional y a la campana del panel." },
      { title: "Lo ves en tu agenda", text: "Un toque y vas al día de la cita." },
    ],
    points: [
      "Avisos de reserva nueva, cancelación y cambio de hora.",
      "En el cambio de hora se ve la hora anterior y la nueva.",
      "Cada profesional recibe solo los avisos de sus citas.",
    ],
  },
];

export function featureBySlug(slug: string) {
  return FEATURES.find((f) => f.slug === slug);
}
