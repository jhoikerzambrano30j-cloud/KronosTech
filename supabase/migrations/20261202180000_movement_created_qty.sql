-- Los registros de creación muestran la cantidad inicial sumada.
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

  if v_action = 'creado' then
    v_qty := coalesce(new.stock, 0);
  elsif v_action in ('ajuste_stock', 'vendido') then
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
