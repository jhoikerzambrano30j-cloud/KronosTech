-- Marcas de teléfonos administrables
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.brands enable row level security;

drop policy if exists "brands_public_read" on public.brands;
create policy "brands_public_read"
  on public.brands for select to anon, authenticated
  using (active = true);

drop policy if exists "brands_admin_all" on public.brands;
create policy "brands_admin_all"
  on public.brands for all to authenticated
  using (true) with check (true);

insert into public.brands (name, slug, sort_order)
values
  ('Apple', 'apple', 1),
  ('Samsung', 'samsung', 2),
  ('Xiaomi', 'xiaomi', 3),
  ('Google', 'google', 4),
  ('Motorola', 'motorola', 5),
  ('Huawei', 'huawei', 6),
  ('Honor', 'honor', 7),
  ('OnePlus', 'oneplus', 8),
  ('Oppo', 'oppo', 9),
  ('Vivo', 'vivo', 10),
  ('Realme', 'realme', 11),
  ('Sony', 'sony', 12),
  ('Nokia', 'nokia', 13),
  ('Nothing', 'nothing', 14),
  ('Infinix', 'infinix', 15),
  ('Tecno', 'tecno', 16),
  ('ZTE', 'zte', 17),
  ('Asus', 'asus', 18),
  ('TCL', 'tcl', 19),
  ('Alcatel', 'alcatel', 20)
on conflict (slug) do nothing;
