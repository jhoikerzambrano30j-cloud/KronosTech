-- Enfoque inicial de KRONOSTECH: iPhone, cargadores certificados y accesorios.
insert into public.categories (name, slug, sort_order)
values
  ('iPhone', 'iphone', 1),
  ('Cargadores certificados', 'cargadores', 2),
  ('Accesorios', 'accesorios', 3)
on conflict (slug) do update
  set name = excluded.name,
      sort_order = excluded.sort_order,
      active = true;

update public.categories
   set active = false
 where slug in ('telefonos', 'audio', 'computacion');
