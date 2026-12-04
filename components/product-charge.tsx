"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import PaymentMethods from "@/components/payment-methods";
import type { PaymentSettings } from "@/lib/site-settings";

type ChargeProduct = {
  brand: string;
  model: string;
  price_usd: number;
  photos: string[] | null;
  category: { name: string } | null;
};

export default function ProductCharge({
  product,
  payment,
}: {
  product: ChargeProduct;
  payment: PaymentSettings;
}) {
  const [copied, setCopied] = useState(false);
  const title = `${product.brand} ${product.model}`.trim();
  const total = Number(product.price_usd).toFixed(2);
  const methods = payment.methods.filter(
    (method) => method.enabled && method.name.trim()
  );

  const message = useMemo(() => {
    const lines = [
      "💳 COBRO · KRONOSTECH",
      `📱 ${title}`,
      `💰 Total: $${total}`,
      "",
      payment.subtitle,
      "",
    ];

    for (const method of methods) {
      lines.push(`• ${method.name}`);
      if (method.details.trim()) {
        for (const detail of method.details
          .split("\n")
          .filter((line) => line.trim())) {
          lines.push(`   ${detail.trim()}`);
        }
      }
      lines.push("");
    }

    if (payment.note.trim()) {
      lines.push(payment.note.trim());
      lines.push("");
    }

    lines.push("Envíame el comprobante por WhatsApp para confirmar tu compra.");
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }, [methods, payment.note, payment.subtitle, title, total]);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function shareMessage() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Cobro KRONOSTECH · ${title}`,
          text: message,
        });
        return;
      } catch {
        return;
      }
    }
    await copyMessage();
  }

  return (
    <section className="charge-panel">
      <div className="charge-head">
        <div>
          <p className="charge-kicker">Cobro</p>
          <h2 className="charge-title">Comparte el cobro</h2>
        </div>
        <span className="charge-badge">Datos guardados en configuración</span>
      </div>

      <p className="charge-help">
        Métodos de pago configurados para toda la tienda. Comparte el cobro con
        el cliente por WhatsApp o cualquier otra app.
      </p>

      <div className="charge-layout">
        <div className="charge-preview">
          <div className="charge-preview-head">
            <span>KRONOSTECH</span>
            <span>COBRO</span>
          </div>

          <div className="charge-product">
            {product.photos?.[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.photos[0]} alt={title} loading="lazy" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/brand/isotipo-1024.png" alt="" />
            )}
            <div>
              <span>{product.category?.name ?? "Tecnología"}</span>
              <b>{title}</b>
            </div>
          </div>

          <div className="charge-amount">
            <span>Total a cobrar</span>
            <b>${total}</b>
          </div>

          <div className="charge-methods">
            <p>{payment.title}</p>
            <PaymentMethods payment={payment} compact />
          </div>

          {payment.note ? <p className="charge-note">{payment.note}</p> : null}
        </div>

        <div className="charge-side">
          {methods.length === 0 ? (
            <div className="charge-warning">
              No hay métodos activos.{" "}
              <Link href="/admin/configuracion">Configura tus datos de pago.</Link>
            </div>
          ) : null}

          <button
            type="button"
            onClick={shareMessage}
            disabled={methods.length === 0}
            className="charge-share"
          >
            Compartir cobro
          </button>
          <button
            type="button"
            onClick={copyMessage}
            disabled={methods.length === 0}
            className="charge-copy"
          >
            {copied ? "Cobro copiado" : "Copiar datos del cobro"}
          </button>

          <p className="charge-hint">
            En el teléfono se abre el menú para enviarlo por WhatsApp, Instagram
            o el medio que prefieras.
          </p>

          <Link href="/admin/configuracion" className="charge-config">
            Editar métodos de pago →
          </Link>
        </div>
      </div>
    </section>
  );
}
