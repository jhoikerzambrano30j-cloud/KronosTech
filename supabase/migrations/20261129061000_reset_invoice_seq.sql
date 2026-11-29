-- Si no hay ventas reales, la primera factura debe ser KST-0001.
do $$
begin
  if not exists (select 1 from public.sales) then
    perform setval('public.sale_number_seq', 1, false);
  end if;
end;
$$;
