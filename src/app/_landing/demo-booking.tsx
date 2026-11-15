"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DEMO_PROS, DEMO_SERVICES, DEMO_SHOP, formatPrice, formatTime, openDays } from "./demo-data";
import { useNow } from "./use-now";

const ANY = "";
type Step = "servicio" | "profesional" | "dia" | "hora" | "fin";

/**
 * La reserva de un negocio de ejemplo, funcionando: el visitante elige como
 * lo haría su cliente y ve el WhatsApp que le llegaría. Los días y las horas
 * salen de la hora real de Bogotá en su navegador.
 *
 * Los pasos se despliegan uno a uno: al elegir, el paso se resume en una
 * línea con «Cambiar» y se abre el siguiente debajo.
 */
export function DemoBooking() {
  const now = useNow();
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [proId, setProId] = useState<string | null>(null);
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [time, setTime] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const resultRef = useRef<HTMLParagraphElement>(null);
  const stepRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const service = DEMO_SERVICES.find((s) => s.id === serviceId) ?? null;
  const days = now === null || !service || proId === null ? [] : openDays(now, proId || null, service.minutes);
  const day = days.find((d) => d.key === dayKey) ?? null;
  const start = time !== null && day?.slots.includes(time) ? time : null;
  const step: Step = !service ? "servicio" : proId === null ? "profesional" : !day ? "dia" : start === null ? "hora" : "fin";

  // Al abrir un paso nuevo, el foco pasa a su primera opción (no al cargar).
  useEffect(() => {
    if (confirmed) { resultRef.current?.focus(); return; }
    if (moved.current) stepRef.current?.querySelector<HTMLElement>("button, input")?.focus();
  }, [step, confirmed]);

  if (now === null) return <StaticBooking />;

  // Con «el primero libre», el profesional que está libre a esa hora.
  const pro = DEMO_PROS.find((p) => p.id === proId) ?? DEMO_PROS[start !== null && day ? day.pros[day.slots.indexOf(start)] : 0];
  const go = (update: () => void) => { moved.current = true; update(); };
  const reset = (from: Step) => go(() => {
    if (from === "servicio") setServiceId(null);
    if (from === "servicio" || from === "profesional") setProId(null);
    if (from !== "hora") setDayKey(null);
    setTime(null);
  });

  if (confirmed && service && day && start !== null) {
    return (
      <div data-ui className="lp-ui lp-demo">
        <p className="lp-ui-title" ref={resultRef} tabIndex={-1}>Así le llega a tu cliente</p>
        <div className="lp-wa">
          <p className="lp-wa-from">{DEMO_SHOP}</p>
          <p>
            Hola{name.trim() ? `, ${name.trim()}` : ""}. Tu cita quedó para el {day.long} a las {formatTime(start)}: {service.name} con{" "}
            {pro.name} ({formatPrice(service.price)}). Te la recordamos un día antes.
          </p>
        </div>
        <p className="lp-ui-note">Y a {pro.name} le llega un aviso con la cita nueva.</p>
        <button type="button" className="lp-ui-btn lp-ui-btn-quiet" onClick={() => { reset("servicio"); setConfirmed(false); }}>Reservar otra</button>
      </div>
    );
  }

  return (
    <form data-ui className="lp-ui lp-demo" onSubmit={(e) => { e.preventDefault(); if (start !== null) setConfirmed(true); }}>
      <p className="lp-ui-title">{DEMO_SHOP}</p>
      {service && <Done label="Servicio" value={service.name} note={`${service.minutes} min · ${formatPrice(service.price)}`} onChange={() => reset("servicio")} />}
      {proId !== null && <Done label="Profesional" value={proId ? pro.name : "El primero libre"} onChange={() => reset("profesional")} />}
      {day && <Done label="Día" value={day.long} onChange={() => reset("dia")} />}
      {start !== null && <Done label="Hora" value={formatTime(start)} onChange={() => reset("hora")} />}

      <div ref={stepRef} key={step} className="lp-demo-step">
        {step === "servicio" && (
          <Choices label="Elige el servicio" wide onChange={(id) => go(() => setServiceId(id))}
            items={DEMO_SERVICES.map((s) => ({ id: s.id, text: s.name, note: `${s.minutes} min · ${formatPrice(s.price)}` }))} />
        )}
        {step === "profesional" && (
          <Choices label="¿Con quién?" onChange={(id) => go(() => setProId(id))}
            items={[...DEMO_PROS.map((p) => ({ id: p.id, text: p.name })), { id: ANY, text: "El primero libre" }]} />
        )}
        {step === "dia" && (
          <Choices label="¿Qué día?" onChange={(key) => go(() => setDayKey(key))}
            items={days.map((d) => ({ id: d.key, text: d.label }))} />
        )}
        {step === "hora" && day && (
          <Choices label="¿A qué hora?" grid onChange={(t) => go(() => setTime(Number(t)))}
            items={day.slots.map((t) => ({ id: String(t), text: formatTime(t) }))} />
        )}
        {step === "fin" && start !== null && (
          <div className="lp-demo-end">
            <label className="lp-ui-field">
              <span>Tu nombre</span>
              <input value={name} onChange={(e) => setName(e.target.value.slice(0, 30))} placeholder="Laura" autoComplete="off" />
            </label>
            <button type="submit" className="lp-ui-btn">Reservar a las {formatTime(start)}</button>
          </div>
        )}
      </div>
    </form>
  );
}

/** Un paso ya elegido, resumido en una línea con la opción de cambiarlo. */
function Done({ label, value, note, onChange }: { label: string; value: string; note?: string; onChange: () => void }) {
  return (
    <div className="lp-demo-done">
      <span className="lp-demo-done-label">{label}</span>
      <span className="lp-demo-done-value">{value}{note && <span className="lp-ui-note">{note}</span>}</span>
      <button type="button" className="lp-demo-change" onClick={onChange} aria-label={`Cambiar ${label.toLowerCase()}`}>Cambiar</button>
    </div>
  );
}

type Item = { id: string; text: string; note?: string };

function Choices({ label, items, onChange, wide, grid }: {
  label: string; items: Item[]; onChange: (id: string) => void; wide?: boolean; grid?: boolean;
}) {
  return (
    <fieldset className="lp-ui-group">
      <legend>{label}</legend>
      <div className={wide ? "lp-ui-rows" : grid ? "lp-ui-grid" : "lp-ui-chips"}>
        {items.map((item) => (
          <button key={item.id} type="button" onClick={() => onChange(item.id)} className={wide ? "lp-ui-row" : "lp-ui-chip"}>
            <span>{item.text}</span>
            {item.note && <span className="lp-ui-note">{item.note}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Sin JavaScript: los servicios y un enlace a la reserva de ejemplo real. */
function StaticBooking() {
  return (
    <div data-ui className="lp-ui lp-demo">
      <p className="lp-ui-title">{DEMO_SHOP}</p>
      <ul className="lp-ui-rows">
        {DEMO_SERVICES.map((s) => (
          <li key={s.id} className="lp-ui-row">
            <span>{s.name}</span>
            <span className="lp-ui-note">{s.minutes} min · {formatPrice(s.price)}</span>
          </li>
        ))}
      </ul>
      <Link href="/b/demo" className="lp-ui-btn">Probar la reserva de ejemplo</Link>
    </div>
  );
}
