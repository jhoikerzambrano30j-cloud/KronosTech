-- KRONOSTECH · catálogo público, categorías, pedidos y ventas

-- ---------------------------------------------------------------------------
-- Categorías
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
  on public.categories for select to anon, authenticated
  using (active = true);

drop policy if exists "categories_admin_all" on public.categories;
create policy "categories_admin_all"
  on public.categories for all to authenticated
  using (true) with check (true);

insert into public.categories (name, slug, sort_order)
values
  ('Teléfonos', 'telefonos', 1),
  ('Cargadores y energía', 'cargadores', 2),
  ('Audio', 'audio', 3),
  ('Accesorios', 'accesorios', 4),
  ('Computación', 'computacion', 5)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Productos: categoría, stock y visibilidad pública
-- ---------------------------------------------------------------------------
alter table public.products
  add column if not exists category_id uuid references public.categories (id) on delete set null,
  add column if not exists stock integer not null default 1,
  add column if not exists is_public boolean not null default true;

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_public_idx on public.products (is_public, status);

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select to anon
  using (is_public = true and status = 'disponible');

-- ---------------------------------------------------------------------------
-- Pedidos del carrito
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  notes text,
  status text not null default 'pendiente'
    check (status in ('pendiente', 'contactado', 'cerrado', 'cancelado')),
  total_usd numeric(12, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  description text not null,
  qty integer not null default 1 check (qty > 0),
  unit_price_usd numeric(12, 2) not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists orders_status_idx on public.orders (status);
create index if not exists order_items_order_idx on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "orders_admin_read" on public.orders;
create policy "orders_admin_read"
  on public.orders for select to authenticated using (true);

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
  on public.orders for update to authenticated
  using (true) with check (true);

drop policy if exists "order_items_admin_read" on public.order_items;
create policy "order_items_admin_read"
  on public.order_items for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- RPC: crear pedido desde el carrito público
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
    code, customer_name, customer_phone, customer_email, notes, status, total_usd
  )
  values (
    v_code,
    trim(p_name),
    trim(p_phone),
    nullif(trim(coalesce(p_email, '')), ''),
    nullif(trim(coalesce(p_notes, '')), ''),
    'pendiente',
    0
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select *
      into v_product
      from public.products
     where id = (v_item ->> 'product_id')::uuid
       and status = 'disponible'
       and is_public = true
       and stock > 0
       for update;

    if not found then
      raise exception 'Uno de los productos ya no está disponible';
    end if;

    insert into public.order_items (
      order_id, product_id, description, qty, unit_price_usd
    )
    values (
      v_order_id,
      v_product.id,
      v_product.brand || ' ' || v_product.model,
      1,
      v_product.price_usd
    );

    v_total := v_total + v_product.price_usd;

    update public.products
       set status = 'reservado'
     where id = v_product.id;
  end loop;

  update public.orders set total_usd = v_total where id = v_order_id;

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
-- RPC: crear venta + factura + garantía y marcar vendido
-- ---------------------------------------------------------------------------
create sequence if not exists public.sale_number_seq start 1;

create or replace function public.create_sale(
  p_product_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_customer_document text,
  p_price_usd numeric,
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
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 2 then
    raise exception 'Nombre del cliente inválido';
  end if;

  if p_price_usd is null or p_price_usd < 0 then
    raise exception 'Precio inválido';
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

  if v_product.status = 'vendido' then
    raise exception 'Este producto ya fue vendido';
  end if;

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
    v_invoice, v_customer_id, p_price_usd, 0, p_price_usd,
    nullif(trim(coalesce(p_payment_method, '')), ''), v_days, now()
  )
  returning id into v_sale_id;

  insert into public.sale_items (
    sale_id, product_id, description, imei, qty, unit_price_usd
  )
  values (
    v_sale_id, v_product.id,
    v_product.brand || ' ' || v_product.model,
    v_product.imei, 1, p_price_usd
  )
  returning id into v_item_id;

  v_end := current_date + v_days;

  insert into public.warranties (sale_item_id, start_date, end_date, status)
  values (v_item_id, current_date, v_end, 'activa');

  update public.products
     set status = 'vendido'
   where id = v_product.id;

  return jsonb_build_object(
    'sale_id', v_sale_id,
    'invoice_number', v_invoice,
    'warranty_end', v_end
  );
end;
$$;

revoke all on function public.create_sale(uuid, text, text, text, numeric, integer, text) from public;
grant execute on function public.create_sale(uuid, text, text, text, numeric, integer, text) to authenticated;
