-- Fotos públicas de productos en formato WebP.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'productos',
  'productos',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];

drop policy if exists "productos_public_read" on storage.objects;
create policy "productos_public_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'productos');

drop policy if exists "productos_auth_insert" on storage.objects;
create policy "productos_auth_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'productos');

drop policy if exists "productos_auth_update" on storage.objects;
create policy "productos_auth_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'productos')
  with check (bucket_id = 'productos');

drop policy if exists "productos_auth_delete" on storage.objects;
create policy "productos_auth_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'productos');
