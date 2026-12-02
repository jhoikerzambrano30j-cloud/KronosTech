-- Inventario por cantidad: stock, reservas de pedidos y ventas.
-- Mantiene compatibilidad con equipos únicos que usan IMEI.

alter table public.products
  drop constraint if exists products_stock_check;

alter table public.products
  add constraint products_stock_check check (stock >= 0);

alter table public.orders
  add column if not exists stock_held boolean not null default false;

-- ---------------------------------------------------------------------------
-- Pedido del carrito: descuenta stock por cantidad y reserva solo si se agota
-- ---------------------------------------------------------------------------
create or replace function public.create_order(
  p_name text,
  p_phone text,
  p_email text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_code text;
  v_total numeric := 0;
  v_item jsonb;
  v_qty integer;
  v_product public.products%rowtype;
begin
  if p_name is null or length(trim(p_name)) < 2 then
    raise exception 'Nombre inválido';
  end if;

  if p_phone is null or length(trim(p_phone)) < 6 then
    raise exception 'Teléfono inválido';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'El carrito está vacío';
  end if;

  v_code := 'PED-' || to_char(now(), 'YYMMDD') || '-' ||
            upper(substr(md5(random()::text), 1, 6));

  insert into public.orders (
    code, customer_name, customer_phone, customer_email, notes, status,
    total_usd, stock_held
  )
  values (
    v_code,
    trim(p_name),
    trim(p_phone),
    nullif(trim(coalesce(p_email, '')), ''),
    nullif(trim(coalesce(p_notes, '')), ''),
    'pendiente',
    0,
    false
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item ->> 'qty')::integer, 1);

    if v_qty < 1 then
      raise exception 'Cantidad inválida';
    end if;

    select *
      into v_product
      from public.products
     where id = (v_item ->> 'product_id')::uuid
       and status = 'disponible'
       and is_public = true
       and stock >= v_qty
       for update;

    if not found then
      raise exception 'Uno de los productos ya no tiene stock suficiente';
    end if;

    insert into public.order_items (
      order_id, product_id, description, qty, unit_price_usd
    )
    values (
      v_order_id,
      v_product.id,
      v_product.brand || ' ' || v_product.model,
      v_qty,
      v_product.price_usd
    );

    v_total := v_total + (v_product.price_usd * v_qty);

    update public.products
       set stock = stock - v_qty,
           status = case
             when v_product.stock - v_qty <= 0 then 'reservado'
             else status
           end
     where id = v_product.id;
  end loop;

  update public.orders
     set total_usd = v_total,
         stock_held = true
   where id = v_order_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'code', v_code,
    'total', v_total
  );
end;
$$;

revoke all on function public.create_order(text, text, text, text, jsonb) from public;
grant execute on function public.create_order(text, text, text, text, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Cambiar estado de un pedido y devolver/retomar el stock reservado
-- ---------------------------------------------------------------------------
create or replace function public.set_order_status(
  p_order_id uuid,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item public.order_items%rowtype;
  v_product public.products%rowtype;
  v_new_stock integer;
begin
  if p_status not in ('pendiente', 'contactado', 'cerrado', 'cancelado') then
    raise exception 'Estado de pedido inválido';
  end if;

  select * into v_order
    from public.orders
   where id = p_order_id
     for update;

  if not found then
    raise exception 'Pedido no encontrado';
  end if;

  if v_order.status = p_status then
    return jsonb_build_object('status', p_status, 'stock_held', v_order.stock_held);
  end if;

  if p_status = 'cancelado' then
    if v_order.stock_held then
      for v_item in
        select * from public.order_items where order_id = p_order_id
      loop
        if v_item.product_id is not null then
          select * into v_product
            from public.products
           where id = v_item.product_id
             for update;

          if found and v_product.status not in ('vendido', 'garantia') then
            v_new_stock := v_product.stock + v_item.qty;
            update public.products
               set stock = v_new_stock,
                   status = case
                     when status = 'reservado' and v_new_stock > 0 then 'disponible'
                     else status
                   end
             where id = v_product.id;
          end if;
        end if;
      end loop;

      update public.orders
         set stock_held = false
       where id = p_order_id;
    end if;
  elsif not v_order.stock_held then
    for v_item in
      select * from public.order_items where order_id = p_order_id
    loop
      if v_item.product_id is not null then
        select * into v_product
          from public.products
         where id = v_item.product_id
           for update;

        if not found then
          raise exception 'Producto no encontrado';
        end if;

        if v_product.status in ('vendido', 'garantia') or v_product.stock < v_item.qty then
          raise exception 'No hay stock suficiente para reactivar el pedido';
        end if;

        update public.products
           set stock = stock - v_item.qty,
               status = case
                 when v_product.stock - v_item.qty <= 0 then 'reservado'
                 else status
               end
         where id = v_product.id;
      end if;
    end loop;

    update public.orders
       set stock_held = true
     where id = p_order_id;
  end if;

  update public.orders
     set status = p_status
   where id = p_order_id;

  return jsonb_build_object('status', p_status);
end;
$$;

revoke all on function public.set_order_status(uuid, text) from public;
grant execute on function public.set_order_status(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Venta: acepta cantidad, descuenta stock y genera factura/garantía
-- ---------------------------------------------------------------------------
drop function if exists public.create_sale(
  uuid, text, text, text, numeric, integer, text
);

create or replace function public.create_sale(
  p_product_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_customer_document text,
  p_price_usd numeric,
  p_qty integer,
  p_warranty_days integer,
  p_payment_method text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product public.products%rowtype;
  v_customer_id uuid;
  v_sale_id uuid;
  v_item_id uuid;
  v_invoice text;
  v_end date;
  v_days integer;
  v_qty integer;
  v_total numeric;
  v_new_stock integer;
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 2 then
    raise exception 'Nombre del cliente inválido';
  end if;

  if p_price_usd is null or p_price_usd < 0 then
    raise exception 'Precio inválido';
  end if;

  v_qty := coalesce(p_qty, 1);
  if v_qty < 1 or v_qty > 1000 then
    raise exception 'Cantidad inválida';
  end if;

  v_days := coalesce(p_warranty_days, 30);
  if v_days < 0 or v_days > 365 then
    raise exception 'Días de garantía inválidos';
  end if;

  select *
    into v_product
    from public.products
   where id = p_product_id
     for update;

  if not found then
    raise exception 'Producto no encontrado';
  end if;

  if v_product.status in ('vendido', 'garantia') then
    raise exception 'Este producto ya fue vendido';
  end if;

  if v_product.stock < v_qty then
    raise exception 'No hay stock suficiente. Disponible: %', v_product.stock;
  end if;

  if v_product.imei is not null and v_qty <> 1 then
    raise exception 'Los equipos con IMEI se venden de una unidad a la vez';
  end if;

  v_total := p_price_usd * v_qty;
  v_invoice := 'KST-' || lpad(nextval('public.sale_number_seq')::text, 4, '0');

  insert into public.customers (name, phone, document_id)
  values (
    trim(p_customer_name),
    nullif(trim(coalesce(p_customer_phone, '')), ''),
    nullif(trim(coalesce(p_customer_document, '')), '')
  )
  returning id into v_customer_id;

  insert into public.sales (
    invoice_number, customer_id, subtotal_usd, tax_usd, total_usd,
    payment_method, warranty_days, sold_at
  )
  values (
    v_invoice, v_customer_id, v_total, 0, v_total,
    nullif(trim(coalesce(p_payment_method, '')), ''), v_days, now()
  )
  returning id into v_sale_id;

  insert into public.sale_items (
    sale_id, product_id, description, imei, qty, unit_price_usd
  )
  values (
    v_sale_id, v_product.id,
    v_product.brand || ' ' || v_product.model,
    v_product.imei, v_qty, p_price_usd
  )
  returning id into v_item_id;

  v_end := current_date + v_days;

  insert into public.warranties (sale_item_id, start_date, end_date, status)
  values (v_item_id, current_date, v_end, 'activa');

  v_new_stock := v_product.stock - v_qty;

  update public.products
     set stock = v_new_stock,
         status = case
           when v_new_stock <= 0 then 'vendido'
           when status = 'reservado' then 'disponible'
           else status
         end
   where id = v_product.id;

  return jsonb_build_object(
    'sale_id', v_sale_id,
    'invoice_number', v_invoice,
    'warranty_end', v_end,
    'qty', v_qty,
    'stock_left', v_new_stock
  );
end;
$$;

revoke all on function public.create_sale(
  uuid, text, text, text, numeric, integer, integer, text
) from public;
grant execute on function public.create_sale(
  uuid, text, text, text, numeric, integer, integer, text
) to authenticated;
