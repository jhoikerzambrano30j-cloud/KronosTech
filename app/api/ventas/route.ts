import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Body = {
  productId?: string;
  customerName?: string;
  customerPhone?: string;
  customerDocument?: string;
  price?: number;
  qty?: number;
  warrantyDays?: number;
  paymentMethod?: string;
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Body | null;

  if (!body?.productId || !body.customerName) {
    return NextResponse.json(
      { error: "Faltan datos de la venta" },
      { status: 400 }
    );
  }

  const price = Number(body.price);
  const qty = Number(body.qty ?? 1);
  const warrantyDays = Number(body.warrantyDays ?? 30);

  if (!Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "Precio inválido" }, { status: 400 });
  }

  if (!Number.isInteger(qty) || qty < 1 || qty > 1000) {
    return NextResponse.json({ error: "Cantidad inválida" }, { status: 400 });
  }

  if (!Number.isInteger(warrantyDays) || warrantyDays < 0 || warrantyDays > 365) {
    return NextResponse.json(
      { error: "Días de garantía inválidos" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase.rpc("create_sale", {
    p_product_id: body.productId,
    p_customer_name: body.customerName,
    p_customer_phone: body.customerPhone ?? null,
    p_customer_document: body.customerDocument ?? null,
    p_price_usd: price,
    p_qty: qty,
    p_warranty_days: warrantyDays,
    p_payment_method: body.paymentMethod ?? null,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message || "No se pudo registrar la venta" },
      { status: 400 }
    );
  }

  const result = data as {
    sale_id?: string;
    invoice_number?: string;
  } | null;

  if (!result?.sale_id) {
    return NextResponse.json(
      { error: "La venta no devolvió un identificador" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    saleId: result.sale_id,
    invoiceNumber: result.invoice_number ?? "KST",
  });
}
