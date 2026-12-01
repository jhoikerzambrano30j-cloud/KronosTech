"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildProductMessage,
  whatsappShareUrl,
  type ShareProduct,
  WHATSAPP_DISPLAY,
} from "@/lib/share-message";

export default function ProductPublish({ product }: { product: ShareProduct }) {
  const generated = useMemo(() => buildProductMessage(product), [product]);
  const [message, setMessage] = useState(generated);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [message]);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="publicar" className="publish-panel">
      <div className="publish-head">
        <div>
          <p className="publish-kicker">Publicar</p>
          <h2 className="publish-title">Publicación para WhatsApp</h2>
        </div>
        <span className="publish-number">{WHATSAPP_DISPLAY}</span>
      </div>

      <p className="publish-help">
        Se genera con el nombre, almacenamiento, batería, Face ID y True Tone
        del equipo. Puedes ajustar el texto antes de enviarlo.
      </p>

      <textarea
        ref={textareaRef}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        rows={14}
        className="publish-textarea"
        spellCheck={false}
      />

      <div className="publish-actions">
        <a
          href={whatsappShareUrl(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="publish-wa"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z" />
            <path d="M8.5 9.5c.4 2.4 2.6 4.6 5 5 .8.1 1.5-.4 1.5-1.2v-.8l-1.8-.7-.8.8c-1-.5-1.8-1.3-2.3-2.3l.8-.8-.7-1.8h-.8c-.8 0-1.3.7-1.2 1.5z" />
          </svg>
          Abrir en WhatsApp
        </a>
        <button type="button" onClick={copyMessage} className="publish-secondary">
          {copied ? "Mensaje copiado" : "Copiar mensaje"}
        </button>
        <button
          type="button"
          onClick={() => setMessage(generated)}
          className="publish-ghost"
        >
          Restablecer
        </button>
      </div>

      <p className="publish-foot">
        Se abrirá tu chat de WhatsApp con el mensaje listo para enviar.
      </p>
    </section>
  );
}
