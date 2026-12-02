-- Reinicia la numeración de facturas antes de la primera venta real.
-- Se ejecuta únicamente si no existen ventas registradas.
do $$
begin
  if not exists (select 1 from public.sales) then
    alter sequence public.sale_number_seq restart with 1;
  end if;
end;
$$;
