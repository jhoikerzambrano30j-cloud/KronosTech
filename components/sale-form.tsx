"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Product = {
  id: string;
  brand: string;
  model: string;
  price_usd: number;
  imei: string | null;
  imei_2: string | null;
  status: string;
  stock: number;
  category: { name: string } | null;
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#5FE8FF]/60";

const labelClass =
  "mb-2 block text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45";

export default function SaleForm({
  products,
  defaultWarrantyDays = 30,
  paymentMethods = ["Pago móvil", "Transferencia", "Efectivo", "Zelle", "Binance / USDT"],
}: {
  products: Product[];
  defaultWarrantyDays?: number;
  paymentMethods?: string[];
}) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [price, setPrice] = useState(
    products[0] ? String(products[0].price_usd) : ""
  );
  const [qty, setQty] = useState("1");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [warrantyDays, setWarrantyDays] = useState(
    String(defaultWarrantyDays ?? 30)
  );
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0] ?? "Efectivo");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{
    saleId: string;
    invoiceNumber: string;
  } | null>(null);

  const selected = useMemo(
    () => products.find((product) => product.id === productId) ?? null,
    [products, productId]
  );
  const uniqueDevice =
    Boolean(selected?.imei || selected?.imei_2) ||
    /iphone|telefono|teléfono/i.test(selected?.category?.name ?? "");

  function handleProductChange(value: string) {
    setProductId(value);
    const product = products.find((item) => item.id === value);
    if (product) {
      setPrice(String(product.price_usd));
      setQty("1");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!selected) {
      setError("Selecciona un producto.");
      return;
    }

    const quantity = Number(qty);
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("La cantidad debe ser un número entero mayor a 0.");
      return;
    }

    if (quantity > selected.stock) {
      setError(`Solo hay ${selected.stock} unidades disponibles.`);
      return;
    }

    if (uniqueDevice && quantity !== 1) {
      setError("Los equipos con IMEI se venden de una unidad a la vez.");
      return;
    }

    setSaving(true);

    const response = await fetch("/api/ventas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        customerName: name,
        customerPhone: phone,
        customerDocument: documentId,
        price: Number(price),
        qty: Number(qty),
        warrantyDays: Number(warrantyDays),
        paymentMethod,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      setError(data?.error ?? "No se pudo registrar la venta.");
      setSaving(false);
      return;
    }

    setResult({
      saleId: data.saleId,
      invoiceNumber: data.invoiceNumber,
    });
    setSaving(false);
    router.refresh();
  }

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-5 py-6 text-sm text-amber-200">
        No hay productos disponibles para vender. Carga un producto y vuelve a
        intentarlo.
        <Link
          href="/admin/productos/nuevo"
          className="mt-3 block text-[#5FE8FF]"
        >
          + Cargar producto
        </Link>
      </div>
    );
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-[#5FE8FF]/30 bg-[#5FE8FF]/[0.06] p-6">
        <p className="text-[10px] uppercase tracking-[0.24em] text-[#5FE8FF]">
          Venta registrada
        </p>
        <h2 className="mt-3 font-heading text-2xl font-semibold">
          {result.invoiceNumber}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/55">
          El inventario se descontó automáticamente y la garantía fue creada. Ya
          puedes descargar la factura en PDF.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`/api/facturas/${result.saleId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-[#5FE8FF] px-5 py-3 text-sm font-semibold text-black"
          >
            Descargar factura PDF
          </a>
          <Link
            href="/admin/ventas"
            className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white/70"
          >
            Ver ventas
          </Link>
          <Link
            href="/admin/ventas/nueva"
            className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white/70"
          >
            Nueva venta
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="product" className={labelClass}>
          Producto *
        </label>
        <select
          id="product"
          value={productId}
          onChange={(event) => handleProductChange(event.target.value)}
          className={inputClass}
        >
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.brand} {product.model} — $
              {Number(product.price_usd).toFixed(2)} · {product.stock} en stock
              {product.status === "reservado" ? " (reservado)" : ""}
            </option>
          ))}
        </select>
        {selected ? (
          <p className="mt-2 text-[11px] text-white/35">
            {selected.category?.name ?? "Tecnología"} · IMEI{" "}
            {selected.imei ?? "sin registrar"}
            {selected.imei_2 ? ` / ${selected.imei_2}` : ""}
          </p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="customer" className={labelClass}>
            Cliente *
          </label>
          <input
            id="customer"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nombre y apellido"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Teléfono
          </label>
          <input
            id="phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+58 000-0000000"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="document" className={labelClass}>
            CI / RIF
          </label>
          <input
            id="document"
            value={documentId}
            onChange={(event) => setDocumentId(event.target.value)}
            placeholder="V-00000000"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="qty" className={labelClass}>
            Cantidad *
          </label>
          <input
            id="qty"
            type="number"
            min={1}
            max={uniqueDevice ? 1 : selected?.stock ?? 1}
            step="1"
            required
            value={uniqueDevice ? "1" : qty}
            onChange={(event) => setQty(event.target.value)}
            className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
            disabled={uniqueDevice}
          />
          {selected ? (
            <p className="mt-2 text-[10px] text-white/30">
              {uniqueDevice
                ? "Equipo único por IMEI"
                : `${selected.stock} disponibles`}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="price" className={labelClass}>
            Precio unitario (USD) *
          </label>
          <input
            id="price"
            type="number"
            min={0}
            step="0.01"
            required
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="warranty" className={labelClass}>
            Garantía (días)
          </label>
          <input
            id="warranty"
            type="number"
            min={0}
            max={365}
            value={warrantyDays}
            onChange={(event) => setWarrantyDays(event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="payment" className={labelClass}>
            Método de pago
          </label>
          <select
            id="payment"
            value={paymentMethod}
            onChange={(event) => setPaymentMethod(event.target.value)}
            className={inputClass}
          >
            {paymentMethods.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-[#5FE8FF]/20 bg-[#5FE8FF]/[0.04] px-4 py-3">
        <span className="text-[10px] uppercase tracking-[0.18em] text-white/45">
          Total a facturar
        </span>
        <span className="font-heading text-xl text-[#5FE8FF]">
          ${((Number(price) || 0) * (Number(qty) || 0)).toFixed(2)}
        </span>
      </div>

      {error ? (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#5FE8FF] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff] disabled:opacity-60"
        >
          {saving ? "Generando factura…" : "Generar factura y descontar stock"}
        </button>
        <Link
          href="/admin/ventas"
          className="rounded-xl border border-white/10 px-6 py-3 text-sm text-white/60"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
