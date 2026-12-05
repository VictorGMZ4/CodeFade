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
    title: "Su barbería reserva sola",
    intro: "Sus clientes eligen corte, barbero y hora desde el celular. Usted deja de contestar mensajes para agendar y se concentra en la silla.",
    services: [
      { name: "Corte clásico", minutes: 30, price: 25000 },
      { name: "Corte + barba", minutes: 50, price: 40000 },
      { name: "Arreglo de barba", minutes: 20, price: 18000 },
      { name: "Corte niño", minutes: 25, price: 20000 },
    ],
    wins: [
      { title: "Cada barbero con su agenda", text: "Cada uno tiene su horario, sus pausas y sus ausencias. El cliente elige con quién o deja que le toque el primero libre." },
      { title: "Menos sillas vacías", text: "El recordatorio por WhatsApp llega con un enlace para cambiar la hora: el cliente reprograma en lugar de no llegar." },
      { title: "Sin chats para agendar", text: "Comparta su enlace en Instagram y en su estado de WhatsApp. Las citas entran solas, sin ida y vuelta de mensajes." },
    ],
    faq: [
      ["¿Mis barberos pueden ver solo sus citas?", "Sí. Cada barbero puede tener su propio acceso: ve sus citas y gestiona su horario y sus ausencias, sin tocar lo demás del negocio."],
      ["¿Y los clientes que llegan sin cita?", "Los registra desde el panel como cita manual. Así ese hueco se bloquea y nadie más lo reserva."],
      ["¿Puedo cobrar distinto por cada servicio?", "Sí. Cada servicio tiene su duración y su precio, y el cliente los ve antes de reservar."],
    ],
  },
  {
    slug: "peluquerias",
    name: "Peluquerías",
    icon: "comb",
    title: "Su peluquería con agenda llena",
    intro: "Servicios largos y cortos en la misma agenda, sin solaparse. Sus clientas reservan a cualquier hora y les llega el recordatorio antes de venir.",
    services: [
      { name: "Corte y peinado", minutes: 45, price: 45000 },
      { name: "Tinte completo", minutes: 120, price: 140000 },
      { name: "Mechas", minutes: 150, price: 180000 },
      { name: "Cepillado", minutes: 40, price: 35000 },
    ],
    wins: [
      { title: "Cada servicio con su tiempo", text: "Un tinte de dos horas ocupa dos horas. La agenda solo ofrece huecos donde el servicio cabe completo." },
      { title: "Varias estilistas, una sola agenda", text: "Vea el día de todo el equipo o el de cada estilista, con sus horarios y sus días libres." },
      { title: "Historial de cada clienta", text: "Consulte sus citas anteriores y deje notas, por ejemplo el tono de tinte que usó." },
    ],
    faq: [
      ["¿La clienta puede cambiar su cita?", "Sí, desde el enlace de su cita, hasta dos veces y con la antelación que usted defina. A la estilista le llega el aviso."],
      ["¿Cómo evito huecos pequeños que nadie usa?", "Defina cada cuántos minutos se ofrecen turnos (por ejemplo cada 15 o 30) y la antelación mínima para reservar."],
      ["¿Funciona en el celular de las estilistas?", "Sí. El panel funciona en el navegador del celular y cada estilista puede tener su acceso."],
    ],
  },
  {
    slug: "unas",
    name: "Uñas",
    icon: "nail",
    title: "Su estudio de uñas, siempre reservado",
    intro: "Manicure, pedicure, acrílicas o semipermanente: cada servicio con su duración y su precio. Sus clientas reservan y le llega el aviso al momento.",
    services: [
      { name: "Manicure semipermanente", minutes: 60, price: 45000 },
      { name: "Pedicure spa", minutes: 60, price: 50000 },
      { name: "Uñas acrílicas", minutes: 120, price: 110000 },
      { name: "Retiro y limpieza", minutes: 30, price: 20000 },
    ],
    wins: [
      { title: "Su catálogo a la vista", text: "Muestre fotos de sus trabajos en su página de reservas: sus clientas eligen viendo lo que hace." },
      { title: "Avisos en su WhatsApp", text: "Cada reserva nueva, cambio o cancelación le llega por WhatsApp, aunque no tenga el panel abierto." },
      { title: "Menos citas perdidas", text: "El recordatorio sale solo con las horas de antelación que elija, con un enlace para cambiar la hora." },
    ],
    faq: [
      ["¿Puedo subir fotos de mis diseños?", "Sí. La galería aparece en su página de reservas y las fotos se optimizan solas para cargar rápido."],
      ["¿Trabajo sola, me sirve?", "Sí. Con una sola profesional la reserva es más corta: el cliente elige servicio y hora directamente."],
      ["¿Y si un día no atiendo?", "Marque la ausencia en su horario y ese día no se ofrecen turnos."],
    ],
  },
  {
    slug: "estetica",
    name: "Estética",
    icon: "face",
    title: "Su centro de estética, organizado",
    intro: "Limpiezas faciales, depilación y tratamientos con su duración exacta. Sus clientes reservan online y usted ve el día completo de su equipo.",
    services: [
      { name: "Limpieza facial profunda", minutes: 60, price: 90000 },
      { name: "Depilación de piernas", minutes: 45, price: 60000 },
      { name: "Hidratación facial", minutes: 50, price: 80000 },
      { name: "Masaje reductor", minutes: 60, price: 85000 },
    ],
    wins: [
      { title: "Agenda por profesional", text: "Cada esteticista con su horario y sus ausencias. El cliente ve solo las horas en que de verdad hay alguien libre." },
      { title: "Clientes con historial", text: "Consulte las citas anteriores de cada cliente y deje notas para la siguiente sesión." },
      { title: "Métricas del negocio", text: "Mire sus ingresos, su ocupación, los servicios más pedidos y las horas con más movimiento." },
    ],
    faq: [
      ["¿Puedo pedir que reserven con anticipación?", "Sí. Defina la antelación mínima para reservar y hasta cuántos días hacia adelante se puede agendar."],
      ["¿Los datos de mis clientes están protegidos?", "Cada negocio solo ve sus propios datos, y sus clientes aceptan el aviso de privacidad al reservar."],
      ["¿Necesitan instalar algo?", "No. Sus clientes reservan desde el navegador del celular, sin crear cuenta."],
    ],
  },
  {
    slug: "spa",
    name: "Spa",
    icon: "lotus",
    title: "Su spa, con reservas en calma",
    intro: "Masajes, rituales y circuitos con su duración y su precio. Sus clientes reservan a cualquier hora y llegan con su recordatorio.",
    services: [
      { name: "Masaje relajante", minutes: 60, price: 120000 },
      { name: "Piedras calientes", minutes: 75, price: 150000 },
      { name: "Ritual facial", minutes: 50, price: 110000 },
      { name: "Masaje en pareja", minutes: 60, price: 220000 },
    ],
    wins: [
      { title: "Reservas a cualquier hora", text: "Sus clientes reservan por la noche o el fin de semana, sin esperar a que alguien conteste." },
      { title: "Terapeutas sin cruces", text: "Cada terapeuta con su horario: la app no ofrece una hora si ya está ocupada." },
      { title: "Su marca en su página", text: "Logo, portada, fotos de sus espacios y su dirección con enlace al mapa." },
    ],
    faq: [
      ["¿Puedo mostrar fotos de mis espacios?", "Sí. Suba su portada, su logo y una galería que aparece en su página de reservas."],
      ["¿El cliente puede cancelar?", "Sí, desde el enlace de su cita. Al terapeuta le llega el aviso y el horario queda libre."],
      ["¿Funciona fuera de Colombia?", "Sí. Al crear el negocio elige el país; la agenda usa su hora, su moneda y su prefijo telefónico."],
    ],
  },
  {
    slug: "cejas-y-pestanas",
    name: "Cejas y pestañas",
    icon: "lash",
    title: "Cejas y pestañas sin chats para agendar",
    intro: "Lifting, extensiones, laminado o diseño de cejas: sus clientas eligen el servicio y la hora, y les llega el recordatorio antes de su cita.",
    services: [
      { name: "Diseño de cejas", minutes: 30, price: 30000 },
      { name: "Lifting de pestañas", minutes: 60, price: 70000 },
      { name: "Extensiones clásicas", minutes: 120, price: 150000 },
      { name: "Laminado de cejas", minutes: 45, price: 60000 },
    ],
    wins: [
      { title: "Servicios largos sin enredos", text: "Unas extensiones de dos horas bloquean dos horas. Nadie más puede reservar en ese tiempo." },
      { title: "Sus trabajos en su página", text: "Suba fotos de sus resultados a la galería: es la mejor forma de que elijan su negocio." },
      { title: "Recordatorios automáticos", text: "Por WhatsApp, y también por correo si la clienta lo deja, con un enlace para cambiar la hora o cancelar." },
    ],
    faq: [
      ["¿Puedo atender sola?", "Sí. Con una sola profesional el cliente elige directamente servicio y hora."],
      ["¿Cómo comparto mi enlace?", "Copie su enlace de reservas desde el panel (en el celular también puede compartirlo directo) y póngalo en su Instagram o en su WhatsApp."],
      ["¿Qué pasa si una clienta no llega?", "La marca como «no vino» y queda en su historial y en sus métricas."],
    ],
  },
];

export function businessBySlug(slug: string) {
  return BUSINESSES.find((b) => b.slug === slug);
}
