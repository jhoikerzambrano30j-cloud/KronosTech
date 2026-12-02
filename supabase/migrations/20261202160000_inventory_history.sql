-- Eliminación segura (archivo) e historial de movimientos de inventario.
alter table public.products
  add column if not exists archived_at timestamptz;

create index if not exists products_archived_idx
  on public.products (archived_at);

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select to anon
  using (
    is_public = true
    and status = 'disponible'
    and archived_at is null
  );

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  action text not null
    check (action in ('creado', 'ajuste_stock', 'vendido', 'archivado', 'restaurado')),
  qty integer not null default 0,
  stock_before integer,
  stock_after integer,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists inventory_movements_created_idx
  on public.inventory_movements (created_at desc);
create index if not exists inventory_movements_product_idx
  on public.inventory_movements (product_id);

alter table public.inventory_movements enable row level security;

drop policy if exists "inventory_movements_admin_read" on public.inventory_movements;
create policy "inventory_movements_admin_read"
  on public.inventory_movements for select to authenticated
  using (true);

create or replace function public.log_product_movement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_action text;
  v_qty integer := 0;
  v_note text;
begin
  if tg_op = 'INSERT' then
    v_action := 'creado';
    v_note := 'Producto registrado en el inventario';
  elsif new.archived_at is distinct from old.archived_at then
    if new.archived_at is not null then
      v_action := 'archivado';
      v_note := 'Producto eliminado del inventario. Registro conservado.';
    else
      v_action := 'restaurado';
      v_note := 'Producto restaurado al inventario';
    end if;
  elsif new.status = 'vendido' and old.status is distinct from 'vendido' then
    v_action := 'vendido';
    v_note := 'Producto marcado como vendido';
  elsif new.stock is distinct from old.stock then
    v_action := 'ajuste_stock';
    v_note := 'Movimiento automático de stock';
  else
    return new;
  end if;

  if v_action in ('ajuste_stock', 'vendido') then
    v_qty := coalesce(new.stock, 0) - coalesce(old.stock, 0);
  end if;

  insert into public.inventory_movements (
    product_id, product_name, action, qty, stock_before, stock_after, note
  )
  values (
    new.id,
    new.brand || ' ' || new.model,
    v_action,
    v_qty,
    case when tg_op = 'INSERT' then null else old.stock end,
    new.stock,
    v_note
  );

  return new;
end;
$$;

drop trigger if exists products_log_movement on public.products;
create trigger products_log_movement
  after insert or update of stock, status, archived_at on public.products
  for each row execute function public.log_product_movement();

-- Un equipo con IMEI puede quedar en 0 solo cuando está vendido.
create or replace function public.force_unique_device_stock()
returns trigger
language plpgsql
as $$
begin
  if (new.imei is not null or new.imei_2 is not null)
     and new.stock <> 1
     and not (new.status = 'vendido' and new.stock = 0) then
    new.stock := 1;
  end if;
  return new;
end;
$$;
