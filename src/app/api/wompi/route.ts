import { applyTransaction, fetchTransaction, wompiConfig } from "@/lib/payments";
import { isValidEvent } from "@/lib/wompi-signature";

// Aviso de Wompi con el resultado de cada transacción (configurar esta URL en
// el panel de Wompi: https://<dominio>/api/wompi). Solo se acepta si la firma
// del evento es válida.
export async function POST(request: Request) {
  const { eventsSecret } = wompiConfig();
  let event: { event?: string; data?: { transaction?: Record<string, unknown> } } & Parameters<typeof isValidEvent>[0];
  try {
    event = await request.json();
  } catch {
    return new Response("JSON no válido", { status: 400 });
  }
  if (!event || typeof event !== "object") return new Response("JSON no válido", { status: 400 });
  if (!isValidEvent(event, eventsSecret, request.headers.get("x-event-checksum"))) {
    return new Response("Firma no válida", { status: 401 });
  }
  // Otros tipos de evento se confirman sin hacer nada.
  const id = event.data?.transaction?.id;
  if (event.event !== "transaction.updated" || typeof id !== "string" || !id) return Response.json({ ok: true });

  // El evento solo dice qué transacción cambió: el estado, el monto y la
  // referencia se leen de la API de Wompi, no del cuerpo recibido.
  const tx = await fetchTransaction(id);
  // Sin respuesta de Wompi se devuelve error para que reintente el aviso.
  if (!tx) return new Response("No se pudo consultar la transacción", { status: 503 });
  const result = await applyTransaction(tx);
  return Response.json({ ok: true, result });
}
