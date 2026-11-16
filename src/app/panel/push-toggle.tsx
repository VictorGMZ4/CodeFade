"use client";

import { useEffect, useId, useState } from "react";
import { subscribePush, unsubscribePush } from "@/app/actions/push";
import { cx } from "@/components/ui";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function applicationServerKey(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), (char) => char.charCodeAt(0));
}

async function readyRegistration() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("La app aún no está lista. Inténtalo de nuevo.")), 8_000); }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export function PushToggle() {
  const descriptionId = useId();
  const [supported, setSupported] = useState(false);
  const [installIOS, setInstallIOS] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let disposed = false;
    async function inspect() {
      // Estas lecturas son solo del navegador, después de la hidratación.
      await Promise.resolve();
      if (disposed) return;
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
      setInstallIOS(ios && !standalone);
      const available = window.isSecureContext && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
      setSupported(available);
      if (!available || (ios && !standalone)) { setBusy(false); return; }
      setPermission(Notification.permission);
      try {
        const registration = await readyRegistration();
        const existing = await registration.pushManager.getSubscription();
        if (disposed) return;
        setSubscription(existing);
        if (existing && Notification.permission === "granted") {
          // Reconcilia el navegador con la cuenta actual (p. ej. cambio de usuario).
          const result = await subscribePush(existing.toJSON());
          if (disposed) return;
          setActive(result.ok);
          if (!result.ok) setError(result.error);
        }
      } catch {
        if (!disposed) setError("No se pudo consultar el estado de los avisos. Inténtalo de nuevo.");
      } finally {
        if (!disposed) setBusy(false);
      }
    }
    void inspect();
    return () => { disposed = true; };
  }, []);

  async function toggle() {
    if (busy) return;
    setBusy(true); setError("");
    try {
      if (active && subscription) {
        const result = await unsubscribePush(subscription.endpoint);
        if (!result.ok) { setError(result.error); return; }
        await subscription.unsubscribe();
        setSubscription(null); setActive(false);
      } else {
        if (!publicKey) { setError("Los avisos no están disponibles por ahora."); return; }
        // El permiso se pide únicamente desde el clic, antes de otras esperas.
        const nextPermission = await Notification.requestPermission();
        setPermission(nextPermission);
        if (nextPermission !== "granted") return;
        const registration = await readyRegistration();
        const existing = await registration.pushManager.getSubscription();
        const next = existing ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationServerKey(publicKey) });
        setSubscription(next);
        const result = await subscribePush(next.toJSON());
        if (!result.ok) {
          if (!existing) { await next.unsubscribe(); setSubscription(null); }
          setError(result.error); return;
        }
        setActive(true);
      }
    } catch {
      setError("No se pudo cambiar el estado de los avisos. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  const blocked = permission === "denied";
  const status = busy ? "Consultando…" : !supported ? "No soportado" : blocked ? "Bloqueado por el navegador" : active ? "Activado" : "Desactivado";
  return (
    <div className="border-b border-line bg-surface px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">Avisos en este celular</p>
          <p id={descriptionId} role="status" className="text-xs text-muted">{status}</p>
        </div>
        <button type="button" role="switch" aria-checked={active} aria-label="Avisos en este celular" aria-describedby={descriptionId}
          disabled={busy || !supported || installIOS || (!active && (blocked || !publicKey))} onClick={() => void toggle()}
          className={cx("press min-h-11 shrink-0 rounded-xl border border-line px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink disabled:opacity-50", active ? "bg-accent-soft text-accent-ink" : "bg-surface text-ink")}>
          {active ? "Desactivar" : "Activar"}
        </button>
      </div>
      {installIOS && <p className="mt-2 text-xs text-muted">En iPhone, primero instala la app (Compartir → Agregar a inicio)</p>}
      {blocked && <p className="mt-2 text-xs text-muted">Permite las notificaciones en la configuración del navegador.</p>}
      {!publicKey && <p className="mt-2 text-xs text-muted">Los avisos no están disponibles por ahora.</p>}
      {error && <p role="alert" className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}
