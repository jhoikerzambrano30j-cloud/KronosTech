"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
};

const DISMISS_KEY = "kronostech-install-dismissed-at";
const DISMISS_DAYS = 14;

export default function PwaInstall() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(
    null
  );
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (
      dismissedAt &&
      Date.now() - dismissedAt < DISMISS_DAYS * 24 * 60 * 60 * 1000
    ) {
      return;
    }

    const isIos =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !/crios|fxios/i.test(navigator.userAgent);
    setIos(isIos);

    let timer = 0;
    if (isIos) {
      timer = window.setTimeout(() => setVisible(true), 3500);
    }

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
      setVisible(true);
    };
    const onInstalled = () => {
      setVisible(false);
      setPromptEvent(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (ios || !promptEvent) {
      setShowHelp(true);
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") setVisible(false);
    setPromptEvent(null);
  }

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="pwa-install" role="dialog" aria-label="Instalar KRONOSTECH">
      <div className="pwa-install-main">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={44} height={44} />
        <div className="pwa-install-copy">
          <b>Lleva KRONOSTECH contigo</b>
          <span>Instala la app y ábrela como una aplicación.</span>
        </div>
        <button type="button" className="pwa-install-btn" onClick={install}>
          Instalar
        </button>
        <button
          type="button"
          className="pwa-install-close"
          onClick={dismiss}
          aria-label="Cerrar"
        >
          ×
        </button>
      </div>

      {showHelp ? (
        <div className="pwa-install-help">
          {ios ? (
            <>
              <b>En iPhone o iPad:</b>
              <span>
                Abre esta página en Safari, toca el botón Compartir y elige
                “Añadir a pantalla de inicio”.
              </span>
            </>
          ) : (
            <>
              <b>En tu navegador:</b>
              <span>
                Abre el menú (⋮) y elige “Instalar aplicación” o “Añadir a la
                pantalla de inicio”.
              </span>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
