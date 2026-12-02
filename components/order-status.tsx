"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const options = ["pendiente", "contactado", "cerrado", "cancelado"];

export default function OrderStatus({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function update(next: string) {
    const previous = value;
    setValue(next);
    setSaving(true);
    setError(null);

    const { error: updateError } = await supabase.rpc("set_order_status", {
      p_order_id: orderId,
      p_status: next,
    });

    if (updateError) {
      setValue(previous);
      setError(
        updateError.message.includes("stock")
          ? "No hay stock suficiente para reactivar el pedido."
          : updateError.message
      );
      setSaving(false);
      return;
    }

    setSaving(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <select
        value={value}
        disabled={saving}
        onChange={(event) => update(event.target.value)}
        className="rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#5FE8FF]/60"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? (
        <span className="max-w-[180px] text-right text-[9px] leading-tight text-red-300">
          {error}
        </span>
      ) : null}
    </div>
  );
}
