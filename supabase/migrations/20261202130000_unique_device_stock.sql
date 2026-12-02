-- Los equipos con IMEI son unidades únicas: siempre stock 1.
update public.products
set stock = 1
where imei is not null
  and stock <> 1;

create or replace function public.force_unique_device_stock()
returns trigger
language plpgsql
as $$
begin
  if new.imei is not null and new.stock <> 1 then
    new.stock := 1;
  end if;
  return new;
end;
$$;

drop trigger if exists products_force_unique_stock on public.products;
create trigger products_force_unique_stock
  before insert or update on public.products
  for each row execute function public.force_unique_device_stock();
