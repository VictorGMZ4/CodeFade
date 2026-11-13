import type { CSSProperties, ReactNode } from "react";
import { AnimatedIcon, type AnimatedIconName } from "@/components/animated-icon";
import "./bento.css";

// «Todo en un solo lugar»: cada bloque es un área del negocio con lo que
// incluye y una imagen de cómo se ve dentro de un negocio real. Solo lista lo
// que la app ya hace. Las imágenes son decorativas (aria-hidden) y sus
// detalles se animan al aparecer en pantalla ([data-reveal="in"]).

const i = (n: number) => ({ "--i": n }) as CSSProperties;

function Block({ area, title, items, children }: { area: string; title: string; items: string[]; children: ReactNode }) {
  return (
    <article className={`lp-bento-card lp-bento-${area}`} data-reveal>
      <div>
        <h3 className="lp-bento-title">{title}</h3>
        <ul className="lp-bento-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <div className="lp-bento-stage" aria-hidden>{children}</div>
    </article>
  );
}

function IconTiles({ icons }: { icons: AnimatedIconName[] }) {
  return (
    <div className="lp-bento-tiles">
      {icons.map((icon, n) => (
        <span key={icon} className="lp-bento-tile"><AnimatedIcon name={icon} size={34} mode="loop" delay={n * 700} /></span>
      ))}
    </div>
  );
}

export function Bento() {
  return (
    <div className="lp-bento">
      <Block area="citas" title="Gestión de citas" items={["Agenda del día por profesional", "Reservas online las 24 horas", "Recordatorios por WhatsApp y correo", "El cliente cambia o cancela su cita", "Citas manuales para quien llega sin cita"]}>
        <div className="lp-bento-wa">
          <span className="lp-bento-wa-icon"><AnimatedIcon name="chat" size={20} /></span>
          <span>
            <b>Barbería El Bigote</b> <small>ahora</small>
            <br />Hola, Laura. Te esperamos mañana a las 10:30 para tu corte + barba con Camilo.
          </span>
        </div>
        <div className="lp-bento-agenda">
          <div className="lp-bento-agenda-head"><small>Noviembre</small><b>Jueves 13</b></div>
          <div className="lp-bento-agenda-cols"><span>Camilo</span><span>Andrés</span></div>
          <div className="lp-bento-agenda-grid">
            <span className="lp-bento-hour" style={{ gridRow: 1 }}>9:00</span>
            <span className="lp-bento-hour" style={{ gridRow: 3 }}>10:30</span>
            <span className="lp-bento-hour" style={{ gridRow: 5 }}>12:00</span>
            <span className="lp-bento-appt lp-appt-a" style={{ gridColumn: 2, gridRow: "1 / span 2", ...i(0) }}><b>Laura Gómez</b>Corte + barba</span>
            <span className="lp-bento-appt lp-appt-b" style={{ gridColumn: 3, gridRow: "2 / span 2", ...i(1) }}><b>Juan Pérez</b>Corte clásico</span>
            <span className="lp-bento-appt lp-appt-c" style={{ gridColumn: 2, gridRow: "4 / span 2", ...i(2) }}><b>Sofía Ruiz</b>Arreglo de barba</span>
            <span className="lp-bento-appt lp-appt-a" style={{ gridColumn: 3, gridRow: "5 / span 1", ...i(3) }}><b>Mateo</b>Corte niño</span>
          </div>
        </div>
      </Block>

      <Block area="clientes" title="Clientes" items={["Ficha de cada cliente", "Historial de citas", "Notas internas", "Búsqueda por nombre o teléfono", "Registro de quién no vino"]}>
        <IconTiles icons={["id-card", "calendar-check", "chat"]} />
      </Block>

      <Block area="equipo" title="Equipo y horarios" items={["Horario por profesional con pausas", "Ausencias por días u horas", "Acceso propio para cada profesional", "Avisos de cada reserva por WhatsApp"]}>
        <IconTiles icons={["users", "clock", "bell"]} />
      </Block>

      <Block area="pagina" title="Tu página de reservas" items={["Tu enlace para Instagram y WhatsApp", "Servicios con duración y precio", "Logo, portada y galería de trabajos", "Dirección con mapa y horario", "Sin cuenta ni descargas para el cliente"]}>
        <div className="lp-bento-phone">
          <div className="lp-bento-shop">
            <span className="lp-bento-logo">B</span>
            <span><b>Barbería El Bigote</b><small>Cra. 7 #45-12, Bogotá</small></span>
          </div>
          <div className="lp-bento-row"><span>Profesionales</span><span className="lp-bento-avatars"><i>C</i><i>A</i><i>+1</i></span></div>
          <div className="lp-bento-service">
            <b>Corte + barba</b>
            <small>50 min</small>
            <strong>$ 40.000</strong>
            <span className="lp-bento-photos"><i /><i /><i /></span>
            <span className="lp-bento-book">Reservar</span>
          </div>
        </div>
      </Block>

      <Block area="metricas" title="Métricas del negocio" items={["Reservas e ingresos", "Ocupación del equipo", "Servicios más pedidos", "Horas más ocupadas", "Comparación con el periodo anterior"]}>
        <div className="lp-bento-metrics">
          <dl className="lp-bento-summary">
            <div><dt>Reservas</dt><dd>214 <em>+12 %</em></dd></div>
            <div><dt>Ingresos realizados</dt><dd>$ 7.840.000 <em>+8 %</em></dd></div>
            <div><dt>Ocupación</dt><dd>78 %</dd></div>
          </dl>
          <div className="lp-bento-chart">
            <b>Citas por día</b>
            <div className="lp-bento-bars">
              {[42, 58, 50, 74, 66, 92, 38].map((h, n) => <span key={n} className="lp-bento-bar" style={{ height: `${h}%`, ...i(n) }} />)}
            </div>
            <div className="lp-bento-days">{["L", "M", "X", "J", "V", "S", "D"].map((d) => <span key={d}>{d}</span>)}</div>
          </div>
        </div>
      </Block>

      <Block area="avisos" title="Avisos al instante" items={["Reserva nueva", "Cambio de hora, con la hora anterior", "Cancelación", "En WhatsApp y en la campana del panel"]}>
        <ul className="lp-bento-notices">
          <li style={i(0)}><span className="lp-bento-notice-icon"><AnimatedIcon name="calendar-check" size={20} /></span><span><b>Nueva reserva</b><small>Laura · jue 10:30</small></span></li>
          <li style={i(1)}><span className="lp-bento-notice-icon"><AnimatedIcon name="refresh" size={20} /></span><span><b>Cita reprogramada</b><small>Juan · antes mar 11:00</small></span></li>
          <li style={i(2)}><span className="lp-bento-notice-icon"><AnimatedIcon name="bell" size={20} /></span><span><b>Cancelación</b><small>Sofía · vie 16:00</small></span></li>
        </ul>
      </Block>
    </div>
  );
}
