import { formatPrice } from "../_landing/demo-data";
import type { Business } from "./businesses";
import type { Preview } from "./features";

// Fragmentos estáticos de la app (decorativos) para las páginas de negocios y
// funciones. Reutilizan los estilos .lp-ui de la portada.

export function BookingPreview({ business }: { business: Business }) {
  return (
    <div className="lp-ui" aria-hidden>
      <p className="lp-ui-title">Su negocio · {business.name}</p>
      <p className="lp-ui-note" style={{ marginBottom: 8 }}>Elige un servicio</p>
      <ul className="lp-ui-rows">
        {business.services.map((s, i) => (
          <li key={s.name} className="lp-ui-row" aria-current={i === 0 || undefined}>
            <span>{s.name}<span className="lp-ui-note">{s.minutes} min</span></span>
            <span className="lp-ui-price">{formatPrice(s.price)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const Row = ({ left, note, right, active }: { left: string; note?: string; right: string; active?: boolean }) => (
  <li className="lp-ui-row" aria-current={active || undefined}>
    <span>{left}{note && <span className="lp-ui-note">{note}</span>}</span>
    <span className="lp-ui-price">{right}</span>
  </li>
);

const PREVIEWS: Record<Preview, () => React.ReactNode> = {
  booking: () => (
    <>
      <p className="lp-ui-title">Barbería El Bigote</p>
      <ul className="lp-ui-rows">
        <Row left="Corte + barba" note="50 min · Camilo" right="$ 40.000" active />
      </ul>
      <p className="lp-ui-note" style={{ margin: "14px 0 8px" }}>Jueves 13</p>
      <div className="lp-ui-grid">
        {["9:00", "9:30", "10:00", "10:30", "11:00", "11:30", "15:00", "15:30"].map((t, i) => (
          <span key={t} className="lp-ui-chip" data-active={i === 3 || undefined}>{t}</span>
        ))}
      </div>
    </>
  ),
  link: () => (
    <>
      <p className="lp-ui-title">Su enlace de reservas</p>
      <p className="lp-ui-link">apptuservicio.vercel.app/b/su-negocio</p>
      <div className="lp-ui-chips">
        <span className="lp-ui-chip" data-active>Copiar enlace</span>
        <span className="lp-ui-chip">Compartir en WhatsApp</span>
      </div>
      <p className="lp-ui-note" style={{ marginTop: 12 }}>Póngalo en su biografía de Instagram, en su estado de WhatsApp o en Google.</p>
    </>
  ),
  gallery: () => (
    <>
      <p className="lp-ui-title">Nuestros trabajos</p>
      <div className="lp-preview-gallery">
        {["#cfe3fb", "#b9d6fa", "#dceafe", "#a9ccf6", "#c4ddfa", "#e3effd"].map((c) => <span key={c} style={{ background: c }} />)}
      </div>
    </>
  ),
  agenda: () => (
    <>
      <p className="lp-ui-title">Hoy · 3 citas · $ 98.000 previstos</p>
      <ul className="lp-ui-rows">
        <Row left="9:00 · Laura" note="Corte + barba · Camilo" right="Atendida" />
        <Row left="10:30 · Juan" note="Corte clásico · Andrés" right="Reservada" active />
        <Row left="12:00 · Sofía" note="Arreglo de barba · Camilo" right="Reservada" />
      </ul>
    </>
  ),
  team: () => (
    <>
      <p className="lp-ui-title">Camilo · horario</p>
      <dl className="lp-ui-dl">
        <dt>Lunes a viernes</dt><dd>9:00 – 13:00 · 14:00 – 19:00</dd>
        <dt>Sábado</dt><dd>9:00 – 15:00</dd>
        <dt>Domingo</dt><dd>Libre</dd>
      </dl>
      <span className="lp-ui-chip" data-active>Ausencia: viernes 21, todo el día</span>
    </>
  ),
  customers: () => (
    <>
      <p className="lp-ui-title">Laura Gómez</p>
      <dl className="lp-ui-dl">
        <dt>Visitas</dt><dd>12 atendidas</dd>
        <dt>Última</dt><dd>Hace 3 semanas</dd>
        <dt>Nota</dt><dd>Prefiere degradado bajo</dd>
      </dl>
      <span className="lp-ui-chip" data-active>Escribir por WhatsApp</span>
    </>
  ),
  reminder: () => (
    <>
      <p className="lp-ui-title">WhatsApp · miércoles, 10:30</p>
      <div className="lp-wa">
        <p className="lp-wa-from">Barbería El Bigote</p>
        <p>Hola, Laura. Te esperamos mañana jueves a las 10:30 para tu Corte + barba con Camilo. ¿Necesitas cambiarla? Hazlo aquí: apptuservicio.vercel.app/cita/…</p>
      </div>
    </>
  ),
  reschedule: () => (
    <>
      <p className="lp-ui-title">Reprogramar tu cita</p>
      <p className="lp-ui-note" style={{ marginBottom: 10 }}>Ahora: jueves 13, 10:30 · Corte + barba</p>
      <div className="lp-ui-grid">
        {["Vie 14", "Sáb 15", "Lun 17", "Mar 18"].map((d, i) => <span key={d} className="lp-ui-chip" data-active={i === 1 || undefined}>{d}</span>)}
      </div>
      <span className="lp-ui-chip" data-active style={{ marginTop: 12 }}>Cambiar a sábado 15, 11:00</span>
    </>
  ),
  metrics: () => (
    <>
      <p className="lp-ui-title">Este mes</p>
      <dl className="lp-ui-dl">
        <dt>Reservas</dt><dd>214 · +12 %</dd>
        <dt>Ingresos</dt><dd>$ 7.840.000 · +8 %</dd>
        <dt>Ocupación</dt><dd>78 %</dd>
        <dt>Clientes nuevos</dt><dd>37</dd>
      </dl>
      <div className="lp-preview-bars">{[40, 62, 55, 80, 70, 92, 48].map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}</div>
    </>
  ),
  return: () => (
    <>
      <p className="lp-ui-title">Corte de cabello</p>
      <dl className="lp-ui-dl"><dt>Invitar a volver</dt><dd>28 días después de la visita</dd></dl>
    </>
  ),
  privacy: () => (
    <>
      <p className="lp-ui-title">Ajustes del negocio</p>
      <ul className="lp-ui-rows">
        <Row left="Descargar mis datos" note="Clientes, citas, servicios, equipo y pagos" right="Excel" />
        <Row left="Borrar mi cuenta" note="Confirmación con contraseña" right="" />
      </ul>
    </>
  ),
  notice: () => (
    <>
      <p className="lp-ui-title">Avisos</p>
      <ul className="lp-ui-rows">
        <Row left="Nueva reserva" note="Laura · jueves 10:30" right="Ahora" active />
        <Row left="Cita reprogramada" note="Juan · antes mar 11:00" right="Hace 1 h" />
        <Row left="Cancelación" note="Sofía · viernes 16:00" right="Ayer" />
      </ul>
    </>
  ),
};

export function FeaturePreview({ preview }: { preview: Preview }) {
  const Content = PREVIEWS[preview];
  return <div className="lp-ui" aria-hidden><Content /></div>;
}
