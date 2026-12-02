-- Registro inicial para los productos que ya existían antes del historial.
insert into public.inventory_movements (
  product_id, product_name, action, qty, stock_before, stock_after, note, created_at
)
select
  p.id,
  p.brand || ' ' || p.model,
  'creado',
  p.stock,
  null,
  p.stock,
  'Registro inicial de inventario',
  p.created_at
from public.products p
where not exists (
  select 1 from public.inventory_movements m
  where m.product_id = p.id
);
