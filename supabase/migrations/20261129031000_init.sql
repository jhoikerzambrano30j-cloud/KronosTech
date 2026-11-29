-- KRONOSTECH · esquema inicial
-- Catálogo, clientes, ventas, garantías y documentos.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Perfiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'admin' check (role in ('admin', 'vendedor')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select to authenticated using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- Productos
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  storage text,
  color text,
  condition text not null default 'nuevo' check (condition in ('nuevo', 'usado')),
  battery_health integer check (battery_health between 0 and 100),
  imei text unique,
  price_usd numeric(12, 2) not null default 0 check (price_usd >= 0),
  price_bs numeric(14, 2) check (price_bs >= 0),
  status text not null default 'disponible'
    check (status in ('disponible', 'reservado', 'vendido', 'garantia')),
  notes text,
  photos text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_status_idx on public.products (status);
create index if not exists products_created_at_idx on public.products (created_at desc);

alter table public.products enable row level security;

drop policy if exists "products_authenticated_all" on public.products;
create policy "products_authenticated_all"
  on public.products for all to authenticated
  using (true) with check (true);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Clientes
-- ---------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  document_id text,
  phone text,
  email text,
  address text,
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;

drop policy if exists "customers_authenticated_all" on public.customers;
create policy "customers_authenticated_all"
  on public.customers for all to authenticated
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Ventas
-- ---------------------------------------------------------------------------
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique,
  customer_id uuid references public.customers (id) on delete set null,
  subtotal_usd numeric(12, 2) not null default 0 check (subtotal_usd >= 0),
  tax_usd numeric(12, 2) not null default 0 check (tax_usd >= 0),
  total_usd numeric(12, 2) not null default 0 check (total_usd >= 0),
  payment_method text,
  warranty_days integer not null default 30 check (warranty_days >= 0),
  invoice_path text,
  device_photo_path text,
  notes text,
  sold_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists sales_customer_idx on public.sales (customer_id);
create index if not exists sales_sold_at_idx on public.sales (sold_at desc);

alter table public.sales enable row level security;

drop policy if exists "sales_authenticated_all" on public.sales;
create policy "sales_authenticated_all"
  on public.sales for all to authenticated
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Detalle de venta
-- ---------------------------------------------------------------------------
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  description text not null,
  imei text,
  qty integer not null default 1 check (qty > 0),
  unit_price_usd numeric(12, 2) not null default 0 check (unit_price_usd >= 0),
  created_at timestamptz not null default now()
);

create index if not exists sale_items_sale_idx on public.sale_items (sale_id);

alter table public.sale_items enable row level security;

drop policy if exists "sale_items_authenticated_all" on public.sale_items;
create policy "sale_items_authenticated_all"
  on public.sale_items for all to authenticated
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Garantías
-- ---------------------------------------------------------------------------
create table if not exists public.warranties (
  id uuid primary key default gen_random_uuid(),
  sale_item_id uuid not null references public.sale_items (id) on delete cascade,
  start_date date not null default current_date,
  end_date date not null,
  status text not null default 'activa'
    check (status in ('activa', 'vencida', 'reclamada', 'resuelta')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists warranties_sale_item_idx on public.warranties (sale_item_id);
create index if not exists warranties_status_idx on public.warranties (status);

alter table public.warranties enable row level security;

drop policy if exists "warranties_authenticated_all" on public.warranties;
create policy "warranties_authenticated_all"
  on public.warranties for all to authenticated
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Perfil automático al crear un usuario
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Storage privado para facturas y fotos de equipos
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('facturas', 'facturas', false),
  ('equipos', 'equipos', false)
on conflict (id) do nothing;

drop policy if exists "documentos_select_authenticated" on storage.objects;
create policy "documentos_select_authenticated"
  on storage.objects for select to authenticated
  using (bucket_id in ('facturas', 'equipos'));

drop policy if exists "documentos_insert_authenticated" on storage.objects;
create policy "documentos_insert_authenticated"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('facturas', 'equipos'));

drop policy if exists "documentos_update_authenticated" on storage.objects;
create policy "documentos_update_authenticated"
  on storage.objects for update to authenticated
  using (bucket_id in ('facturas', 'equipos'))
  with check (bucket_id in ('facturas', 'equipos'));

drop policy if exists "documentos_delete_authenticated" on storage.objects;
create policy "documentos_delete_authenticated"
  on storage.objects for delete to authenticated
  using (bucket_id in ('facturas', 'equipos'));
