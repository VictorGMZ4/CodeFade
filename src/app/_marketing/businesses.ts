// Páginas por tipo de negocio (/para/[negocio]). Solo describen lo que la app
// hace hoy: si se añade una promesa aquí, debe existir en el producto.

import type { IconName } from "./icons";

export type Business = {
  slug: string;
  /** Nombre en el menú. */
  name: string;
  icon: IconName;
  /** Titular en bloque (mayúsculas por CSS), corto. */
  title: string;
  intro: string;
  /** Ejemplo de servicios para la vista previa de la página de reservas. */
  services: { name: string; minutes: number; price: number }[];
  /** Problemas del día a día y cómo los resuelve la app. */
  wins: { title: string; text: string }[];
  faq: [string, string][];
};

export const BUSINESSES: Business[] = [
  {
    slug: "barberias",
    name: "Barberías",
    icon: "scissors",
    title: "Tu barbería reserva sola",
    intro: "Tus clientes eligen corte, barbero y hora desde el celular. Tú dejas de contestar mensajes para agendar y te concentras en la silla.",
    services: [
      { name: "Corte clásico", minutes: 30, price: 25000 },
      { name: "Corte + barba", minutes: 50, price: 40000 },
      { name: "Arreglo de barba", minutes: 20, price: 18000 },
      { name: "Corte niño", minutes: 25, price: 20000 },
    ],
    wins: [
      { title: "Cada barbero con su agenda", text: "Cada uno tiene su horario, sus pausas y sus ausencias. El cliente elige con quién o deja que le toque el primero libre." },
      { title: "Menos sillas vacías", text: "El recordatorio por WhatsApp llega con un enlace para cambiar la hora: el cliente reprograma en lugar de no llegar." },
      { title: "Sin chats para agendar", text: "Comparte tu enlace en Instagram y en tu estado de WhatsApp. Las citas entran solas, sin ida y vuelta de mensajes." },
    ],
    faq: [
      ["¿Mis barberos pueden ver solo sus citas?", "Sí. Cada barbero puede tener su propio acceso: ve sus citas y gestiona su horario y sus ausencias, sin tocar lo demás del negocio."],
      ["¿Y los clientes que llegan sin cita?", "Los registras desde el panel como cita manual. Así ese hueco se bloquea y nadie más lo reserva."],
      ["¿Puedo cobrar distinto por cada servicio?", "Sí. Cada servicio tiene su duración y su precio, y el cliente los ve antes de reservar."],
    ],
  },
  {
    slug: "peluquerias",
    name: "Peluquerías",
    icon: "comb",
    title: "Tu peluquería con agenda llena",
    intro: "Servicios largos y cortos en la misma agenda, sin solaparse. Tus clientas reservan a cualquier hora y les llega el recordatorio antes de venir.",
    services: [
      { name: "Corte y peinado", minutes: 45, price: 45000 },
      { name: "Tinte completo", minutes: 120, price: 140000 },
      { name: "Mechas", minutes: 150, price: 180000 },
      { name: "Cepillado", minutes: 40, price: 35000 },
    ],
    wins: [
      { title: "Cada servicio con su tiempo", text: "Un tinte de dos horas ocupa dos horas. La agenda solo ofrece huecos donde el servicio cabe completo." },
      { title: "Varias estilistas, una sola agenda", text: "Ves el día de todo el equipo o el de cada estilista, con sus horarios y sus días libres." },
      { title: "Historial de cada clienta", text: "Consulta sus citas anteriores y deja notas, por ejemplo el tono de tinte que usaste." },
    ],
    faq: [
      ["¿La clienta puede cambiar su cita?", "Sí, desde el enlace de su cita, hasta dos veces y con la antelación que tú definas. A la estilista le llega el aviso."],
      ["¿Cómo evito huecos pequeños que nadie usa?", "Defines cada cuántos minutos se ofrecen turnos (por ejemplo cada 15 o 30) y la antelación mínima para reservar."],
      ["¿Funciona en el celular de las estilistas?", "Sí. El panel funciona en el navegador del celular y cada estilista puede tener su acceso."],
    ],
  },
  {
    slug: "unas",
    name: "Uñas",
    icon: "nail",
    title: "Tu estudio de uñas, siempre reservado",
    intro: "Manicure, pedicure, acrílicas o semipermanente: cada servicio con su duración y su precio. Tus clientas reservan y te llega el aviso al momento.",
    services: [
      { name: "Manicure semipermanente", minutes: 60, price: 45000 },
      { name: "Pedicure spa", minutes: 60, price: 50000 },
      { name: "Uñas acrílicas", minutes: 120, price: 110000 },
      { name: "Retiro y limpieza", minutes: 30, price: 20000 },
    ],
    wins: [
      { title: "Tu catálogo a la vista", text: "Muestra fotos de tus trabajos en tu página de reservas: tus clientas eligen viendo lo que haces." },
      { title: "Avisos en tu WhatsApp", text: "Cada reserva nueva, cambio o cancelación te llega por WhatsApp, aunque no tengas el panel abierto." },
      { title: "Menos citas perdidas", text: "El recordatorio sale solo con las horas de antelación que elijas, con un enlace para cambiar la hora." },
    ],
    faq: [
      ["¿Puedo subir fotos de mis diseños?", "Sí. La galería aparece en tu página de reservas y las fotos se optimizan solas para cargar rápido."],
      ["¿Trabajo sola, me sirve?", "Sí. Con una sola profesional la reserva es más corta: el cliente elige servicio y hora directamente."],
      ["¿Y si un día no atiendo?", "Marcas la ausencia en tu horario y ese día no se ofrecen turnos."],
    ],
  },
  {
    slug: "estetica",
    name: "Estética",
    icon: "face",
    title: "Tu centro de estética, organizado",
    intro: "Limpiezas faciales, depilación y tratamientos con su duración exacta. Tus clientes reservan online y tú ves el día completo de tu equipo.",
    services: [
      { name: "Limpieza facial profunda", minutes: 60, price: 90000 },
      { name: "Depilación de piernas", minutes: 45, price: 60000 },
      { name: "Hidratación facial", minutes: 50, price: 80000 },
      { name: "Masaje reductor", minutes: 60, price: 85000 },
    ],
    wins: [
      { title: "Agenda por profesional", text: "Cada esteticista con su horario y sus ausencias. El cliente ve solo las horas en que de verdad hay alguien libre." },
      { title: "Clientes con historial", text: "Consulta las citas anteriores de cada cliente y deja notas para la siguiente sesión." },
      { title: "Métricas del negocio", text: "Mira tus ingresos, tu ocupación, los servicios más pedidos y las horas con más movimiento." },
    ],
    faq: [
      ["¿Puedo pedir que reserven con anticipación?", "Sí. Defines la antelación mínima para reservar y hasta cuántos días hacia adelante se puede agendar."],
      ["¿Los datos de mis clientes están protegidos?", "Cada negocio solo ve sus propios datos, y tus clientes aceptan el aviso de privacidad al reservar."],
      ["¿Necesitan instalar algo?", "No. Tus clientes reservan desde el navegador del celular, sin crear cuenta."],
    ],
  },
  {
    slug: "spa",
    name: "Spa",
    icon: "lotus",
    title: "Tu spa, con reservas en calma",
    intro: "Masajes, rituales y circuitos con su duración y su precio. Tus clientes reservan a cualquier hora y llegan con su recordatorio.",
    services: [
      { name: "Masaje relajante", minutes: 60, price: 120000 },
      { name: "Piedras calientes", minutes: 75, price: 150000 },
      { name: "Ritual facial", minutes: 50, price: 110000 },
      { name: "Masaje en pareja", minutes: 60, price: 220000 },
    ],
    wins: [
      { title: "Reservas a cualquier hora", text: "Tus clientes reservan por la noche o el fin de semana, sin esperar a que alguien conteste." },
      { title: "Terapeutas sin cruces", text: "Cada terapeuta con su horario: la app no ofrece una hora si ya está ocupada." },
      { title: "Tu marca en tu página", text: "Logo, portada, fotos de tus espacios y tu dirección con enlace al mapa." },
    ],
    faq: [
      ["¿Puedo mostrar fotos de mis espacios?", "Sí. Subes tu portada, tu logo y una galería que aparece en tu página de reservas."],
      ["¿El cliente puede cancelar?", "Sí, desde el enlace de su cita. Al terapeuta le llega el aviso y el horario queda libre."],
      ["¿Funciona fuera de Colombia?", "Sí. Al crear el negocio eliges el país; la agenda usa su hora, su moneda y su prefijo telefónico."],
    ],
  },
  {
    slug: "cejas-y-pestanas",
    name: "Cejas y pestañas",
    icon: "lash",
    title: "Cejas y pestañas sin chats para agendar",
    intro: "Lifting, extensiones, laminado o diseño de cejas: tus clientas eligen el servicio y la hora, y les llega el recordatorio antes de su cita.",
    services: [
      { name: "Diseño de cejas", minutes: 30, price: 30000 },
      { name: "Lifting de pestañas", minutes: 60, price: 70000 },
      { name: "Extensiones clásicas", minutes: 120, price: 150000 },
      { name: "Laminado de cejas", minutes: 45, price: 60000 },
    ],
    wins: [
      { title: "Servicios largos sin enredos", text: "Unas extensiones de dos horas bloquean dos horas. Nadie más puede reservar en ese tiempo." },
      { title: "Tus trabajos en tu página", text: "Sube fotos de tus resultados a la galería: es la mejor forma de que te elijan." },
      { title: "Recordatorios automáticos", text: "Por WhatsApp, y también por correo si la clienta lo deja, con un enlace para cambiar la hora o cancelar." },
    ],
    faq: [
      ["¿Puedo atender sola?", "Sí. Con una sola profesional el cliente elige directamente servicio y hora."],
      ["¿Cómo comparto mi enlace?", "Copias tu enlace de reservas desde el panel (en el celular también puedes compartirlo directo) y lo pones en tu Instagram o en tu WhatsApp."],
      ["¿Qué pasa si una clienta no llega?", "La marcas como «no vino» y queda en su historial y en tus métricas."],
    ],
  },
];

export function businessBySlug(slug: string) {
  return BUSINESSES.find((b) => b.slug === slug);
}
