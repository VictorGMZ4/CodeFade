"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui";

// Aviso discreto en el panel para instalar la app en el celular.
// - Android/Chrome: botón «Instalar» con el aviso nativo del navegador.
// - iPhone/iPad (Safari): instrucciones de «Compartir → Agregar a inicio».
// - No aparece si la app ya está instalada ni durante 30 días tras cerrarlo.

const DISMISS_KEY = "apptuservicio:instalar-cerrado";
const DISMISS_DAYS = 30;

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

function isInstalled() {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia("(display-mode: standalone)").matches;
}

function isIos() {
  // iPadOS se presenta como Mac con pantalla táctil.
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function wasDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return Number.isFinite(at) && at > 0 && Date.now() - at < DISMISS_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

export function InstallBanner() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [mode, setMode] = useState<"hidden" | "android" | "ios">("hidden");

  useEffect(() => {
    if (isInstalled() || wasDismissed()) return;
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
      setMode("android");
    };
    const onInstalled = () => setMode("hidden");
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    // Safari no tiene aviso de instalación: se explican los pasos.
    const timer = isIos() ? window.setTimeout(() => setMode("ios"), 0) : undefined;
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.clearTimeout(timer);
    };
  }, []);

  if (mode === "hidden") return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* sin almacenamiento: solo se oculta */ }
    setMode("hidden");
  };
  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    setPrompt(null);
    if (outcome === "accepted") setMode("hidden");
  };

  return (
    <aside aria-label="Instalar la app" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-field text-field-ink p-4">
      <Image src="/icons/icon-192.png" alt="" width={44} height={44} className="rounded-xl shrink-0" />
      <div className="flex-1 min-w-[12rem]">
        <p className="font-semibold">Instala la app en tu celular</p>
        <p className="text-sm text-field-muted">
          {mode === "ios"
            ? "En Safari toca Compartir y luego «Agregar a inicio». Así recibes los avisos de cada reserva."
            : "Ábrela desde tu pantalla de inicio, a pantalla completa, y recibe los avisos de cada reserva."}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {mode === "android" && (
          <button type="button" onClick={install} className={buttonClass("primary")}>Instalar</button>
        )}
        <button type="button" onClick={dismiss} className="press rounded-full px-3 py-2 text-sm text-field-muted hover:text-field-ink focus-visible:outline-2 focus-visible:outline-brand">
          Ahora no
        </button>
      </div>
    </aside>
  );
}
