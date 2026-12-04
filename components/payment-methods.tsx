import type { PaymentSettings } from "@/lib/site-settings";

export default function PaymentMethods({
  payment,
  compact = false,
}: {
  payment: PaymentSettings;
  compact?: boolean;
}) {
  const methods = payment.methods.filter(
    (method) => method.enabled && method.name.trim()
  );

  if (methods.length === 0) {
    return (
      <p className="payment-empty">
        Configura tus métodos de pago en Configuración.
      </p>
    );
  }

  return (
    <div className={`payment-methods ${compact ? "is-compact" : ""}`}>
      {methods.map((method) => (
        <div key={method.id} className="payment-method">
          <span className="payment-method-mark" aria-hidden="true">
            {method.name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="payment-method-copy">
            <b>{method.name}</b>
            {method.details.trim() ? (
              <span>
                {method.details
                  .split("\n")
                  .filter((line) => line.trim())
                  .map((line, index) => (
                    <span key={`${line}-${index}`} className="payment-line">
                      {line}
                    </span>
                  ))}
              </span>
            ) : (
              <span className="payment-line payment-line-muted">
                Datos al confirmar por WhatsApp.
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
