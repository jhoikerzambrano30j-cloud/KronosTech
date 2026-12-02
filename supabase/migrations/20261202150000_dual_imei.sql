-- Hasta 2 IMEI por teléfono (dual SIM), con validación de duplicados.
alter table public.products
  add column if not exists imei_2 text;

alter table public.sale_items
  add column if not exists imei_2 text;

create unique index if not exists products_imei_2_key
  on public.products (imei_2)
  where imei_2 is not null;

create or replace function public.enforce_product_imeis()
returns trigger
language plpgsql
as $$
begin
  if new.imei is not null then
    new.imei := trim(new.imei);
    if length(new.imei) <> 15 then
      raise exception 'El IMEI 1 debe tener exactamente 15 dígitos';
    end if;
  end if;

  if new.imei_2 is not null then
    new.imei_2 := trim(new.imei_2);
    if length(new.imei_2) <> 15 then
      raise exception 'El IMEI 2 debe tener exactamente 15 dígitos';
    end if;
  end if;

  if new.imei is not null
     and new.imei_2 is not null
     and new.imei = new.imei_2 then
    raise exception 'Los dos IMEI deben ser diferentes';
  end if;

  if new.imei is not null and exists (
    select 1 from public.products
     where id is distinct from new.id
       and (imei = new.imei or imei_2 = new.imei)
  ) then
    raise exception 'El IMEI 1 ya está registrado en otro producto'
      using errcode = '23505';
  end if;

  if new.imei_2 is not null and exists (
    select 1 from public.products
     where id is distinct from new.id
       and (imei = new.imei_2 or imei_2 = new.imei_2)
  ) then
    raise exception 'El IMEI 2 ya está registrado en otro producto'
      using errcode = '23505';
  end if;

  return new;
end;
$$;

drop trigger if exists products_enforce_imeis on public.products;
create trigger products_enforce_imeis
  before insert or update of imei, imei_2 on public.products
  for each row execute function public.enforce_product_imeis();

create or replace function public.force_unique_device_stock()
returns trigger
language plpgsql
as $$
begin
  if (new.imei is not null or new.imei_2 is not null)
     and new.stock <> 1 then
    new.stock := 1;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Venta con cantidad + hasta 2 IMEI
-- ---------------------------------------------------------------------------
drop function if exists public.create_sale(
  uuid, text, text, text, numeric, integer, integer, text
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

  if (v_product.imei is not null or v_product.imei_2 is not null)
     and v_qty <> 1 then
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
    sale_id, product_id, description, imei, imei_2, qty, unit_price_usd
  )
  values (
    v_sale_id, v_product.id,
    v_product.brand || ' ' || v_product.model,
    v_product.imei, v_product.imei_2, v_qty, p_price_usd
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
