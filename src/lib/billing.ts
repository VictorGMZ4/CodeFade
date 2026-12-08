// Planes y estado de pago de cada negocio. Sin dependencias de servidor para
// poder probarlo y usarlo tanto en acciones como en páginas.

export const TRIAL_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

export type PlanId = "BASICO" | "EQUIPO" | "PRO";

// Precios mensuales en pesos colombianos. Son de ejemplo: cámbialos aquí.
export const PLANS: Record<PlanId, { name: string; maxBarbers: number | null; priceCop: number }> = {
  BASICO: { name: "Básico", maxBarbers: 1, priceCop: 29_900 },
  EQUIPO: { name: "Equipo", maxBarbers: 5, priceCop: 59_900 },
  PRO: { name: "Pro", maxBarbers: null, priceCop: 99_900 },
};
export const PLAN_IDS = Object.keys(PLANS) as PlanId[];

// Meses que se pueden pagar de una vez y su descuento (%). Cámbialos aquí.
export const MONTH_OPTIONS = [1, 3, 6, 12] as const;
export type MonthOption = (typeof MONTH_OPTIONS)[number];
export const VOLUME_DISCOUNT: Record<MonthOption, number> = { 1: 0, 3: 5, 6: 10, 12: 15 };

export type Quote = {
  /** Precio sin descuentos. */
  subtotal: number;
  volumePercent: number;
  volumeDiscount: number;
  codePercent: number;
  codeDiscount: number;
  /** Total a cobrar, en pesos enteros. */
  total: number;
};

/**
 * Total de un pago: primero el descuento por meses y luego el del código,
 * sobre lo que queda. Todo en pesos enteros, redondeando a favor del cliente.
 */
export function quote(plan: PlanId, months: MonthOption, codePercent = 0): Quote {
  const subtotal = PLANS[plan].priceCop * months;
  const volumePercent = VOLUME_DISCOUNT[months];
  const volumeDiscount = Math.ceil((subtotal * volumePercent) / 100);
  const percent = Math.min(100, Math.max(0, Math.trunc(codePercent)));
  const codeDiscount = Math.ceil(((subtotal - volumeDiscount) * percent) / 100);
  return { subtotal, volumePercent, volumeDiscount, codePercent: percent, codeDiscount, total: subtotal - volumeDiscount - codeDiscount };
}

export type PlanPrice = {
  /** Precio por mes con el descuento por meses (redondeado a pesos). */
  perMonth: number;
  /** Precio normal por mes, sin descuento. */
  regularPerMonth: number;
  /** Total a pagar por los meses elegidos: el mismo que cobra quote(). */
  total: number;
  percent: number;
  /** Lo que se ahorra frente a pagar mes a mes. */
  saving: number;
};

/** Precio de un plan para mostrar en la web según los meses que se pagan de una vez. */
export function planPrice(plan: PlanId, months: MonthOption): PlanPrice {
  const q = quote(plan, months);
  return {
    perMonth: Math.round(q.total / months),
    regularPerMonth: PLANS[plan].priceCop,
    total: q.total,
    percent: q.volumePercent,
    saving: q.volumeDiscount,
  };
}

export type DiscountCodeRow = { active: boolean; expiresAt: Date | null; maxUses: number | null; uses: number };

/** Motivo por el que un código no sirve; null si se puede usar. */
export function discountCodeError(code: DiscountCodeRow | null, now: Date = new Date()) {
  if (!code || !code.active) return "Ese código no existe o ya no está activo.";
  if (code.expiresAt && code.expiresAt <= now) return "Ese código ya venció.";
  if (code.maxUses !== null && code.uses >= code.maxUses) return "Ese código ya alcanzó su límite de usos.";
  return null;
}

export type BillingShop = {
  plan: PlanId; trialEndsAt: Date | null; paidUntil: Date | null; isDemo?: boolean;
  /** Plan cortesía: exento de pagar desde esta fecha hasta que el administrador lo quite. */
  billingExemptAt: Date | null;
};

export type BillingStatus = {
  state: "DEMO" | "EXEMPT" | "TRIAL" | "ACTIVE" | "EXPIRED";
  /** Fin de la prueba o del periodo pagado; null si no aplica. */
  endsAt: Date | null;
  /** Días completos que quedan (0 si vence hoy o ya venció). */
  daysLeft: number;
  /** La página pública acepta reservas nuevas. */
  canAcceptBookings: boolean;
  /** Profesionales activos permitidos; null = sin límite. */
  maxBarbers: number | null;
};

const daysUntil = (end: Date, now: Date) => Math.max(0, Math.ceil((end.getTime() - now.getTime()) / DAY_MS));

/**
 * Estado del negocio: el pago manda sobre la prueba. Durante la prueba no hay
 * límite de profesionales; al vencer sin pago se pausan las reservas nuevas
 * (las citas ya hechas se respetan y no se borra nada). La exención (plan
 * cortesía) no vence: usa el límite y las funciones de su plan, sin cobro.
 */
export function billingStatus(shop: BillingShop, now: Date = new Date()): BillingStatus {
  if (shop.isDemo) return { state: "DEMO", endsAt: null, daysLeft: 0, canAcceptBookings: true, maxBarbers: null };
  if (shop.billingExemptAt) {
    return { state: "EXEMPT", endsAt: null, daysLeft: 0, canAcceptBookings: true, maxBarbers: PLANS[shop.plan].maxBarbers };
  }
  if (shop.paidUntil && shop.paidUntil > now) {
    return { state: "ACTIVE", endsAt: shop.paidUntil, daysLeft: daysUntil(shop.paidUntil, now), canAcceptBookings: true, maxBarbers: PLANS[shop.plan].maxBarbers };
  }
  if (shop.trialEndsAt && shop.trialEndsAt > now) {
    return { state: "TRIAL", endsAt: shop.trialEndsAt, daysLeft: daysUntil(shop.trialEndsAt, now), canAcceptBookings: true, maxBarbers: null };
  }
  return { state: "EXPIRED", endsAt: shop.paidUntil ?? shop.trialEndsAt, daysLeft: 0, canAcceptBookings: false, maxBarbers: PLANS[shop.plan].maxBarbers };
}

/** Fin de la prueba de un negocio que se registra ahora. */
export function trialEnd(now: Date = new Date()) {
  return new Date(now.getTime() + TRIAL_DAYS * DAY_MS);
}

/**
 * Nuevo "pagado hasta" al registrar un pago de `months` meses: se suma al
 * periodo vigente para no perder días; si ya venció, se cuenta desde hoy.
 */
export function extendPaidUntil(paidUntil: Date | null, months: number, now: Date = new Date()) {
  const base = paidUntil && paidUntil > now ? new Date(paidUntil) : new Date(now);
  const day = base.getUTCDate();
  base.setUTCMonth(base.getUTCMonth() + months);
  // 31 de enero + 1 mes no debe saltar a marzo: se queda en el último día del mes.
  if (base.getUTCDate() < day) base.setUTCDate(0);
  return base;
}

/**
 * Días de un plan que quedan pagados y cuántos equivalen en otro plan, por
 * valor: 30 días de Básico (29.900) valen ~9 días de Pro (99.900). Así cambiar
 * de plan con tiempo pagado no regala ni quita dinero.
 */
export function convertRemaining(shop: { plan: PlanId; paidUntil: Date | null }, plan: PlanId, now: Date = new Date()) {
  if (!shop.paidUntil || shop.paidUntil <= now) return { remainingMs: 0, convertedMs: 0 };
  const remainingMs = shop.paidUntil.getTime() - now.getTime();
  const factor = shop.plan === plan ? 1 : PLANS[shop.plan].priceCop / PLANS[plan].priceCop;
  return { remainingMs, convertedMs: Math.round(remainingMs * factor) };
}

/** Nuevo "pagado hasta" al pagar `months` meses de `plan`, con el tiempo vigente convertido. */
export function renewPaidUntil(shop: { plan: PlanId; paidUntil: Date | null }, plan: PlanId, months: number, now: Date = new Date()) {
  const { convertedMs } = convertRemaining(shop, plan, now);
  return extendPaidUntil(convertedMs > 0 ? new Date(now.getTime() + convertedMs) : null, months, now);
}

/** Mensaje si el plan no permite activar otro profesional; null si cabe. */
export function barberLimitError(status: BillingStatus, plan: PlanId, activeBarbers: number) {
  if (status.maxBarbers === null || activeBarbers < status.maxBarbers) return null;
  const limit = status.maxBarbers === 1 ? "1 profesional activo" : `${status.maxBarbers} profesionales activos`;
  return `Su plan ${PLANS[plan].name} permite ${limit}. Cambie de plan en «Mi plan» para añadir más.`;
}

/** Huella del estado de cobro: cambia con cada pago, prórroga o pausa. */
export function billingVersion(shop: { plan: string; paidUntil: Date | null; trialEndsAt: Date | null; billingExemptAt: Date | null }) {
  return `${shop.plan}|${shop.paidUntil?.getTime() ?? 0}|${shop.trialEndsAt?.getTime() ?? 0}|${shop.billingExemptAt?.getTime() ?? 0}`;
}

export const BOOKINGS_PAUSED = "Este negocio no está recibiendo reservas en línea por ahora.";
