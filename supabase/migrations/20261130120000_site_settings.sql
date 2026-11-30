-- Configuración editable del sitio
create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, data)
values (1, $json${
  "hero": {
    "kicker": "KRONOSTECH · TECNOLOGÍA PREMIUM",
    "titleBefore": "Tu compra",
    "highlight": "segura",
    "titleAfter": "en tecnología móvil.",
    "lead": "Gestión confiable en tecnología de alto nivel.",
    "tags": "iPhone · Cargadores certificados · Accesorios",
    "primaryCta": "Ver catálogo",
    "secondaryCta": "Hablar con nosotros"
  },
  "contact": {
    "whatsapp": "+58 000-0000000",
    "whatsappUrl": "https://wa.me/580000000000",
    "email": "hola@kronostech.store",
    "instagram": "@kronostech",
    "city": "[Ciudad, Venezuela]",
    "hours": "Lun–Sáb · 9:00–18:00"
  },
  "home": {
    "featuredTitle": "Disponibles ahora.",
    "featuredSubtitle": "Equipos y accesorios verificados, listos para entregar con factura y garantía.",
    "showFeatured": true,
    "showAudit": true,
    "showProcess": true,
    "showContact": true
  },
  "catalog": {
    "title": "Tecnología seleccionada, lista para ti.",
    "subtitle": "iPhone, cargadores certificados y accesorios. Cada equipo se entrega con IMEI verificado, factura y garantía real."
  },
  "footer": {
    "tagline": "Tecnología premium con respaldo real. Equipos verificados, factura y garantía en cada compra.",
    "note": "Hecho con precisión."
  },
  "store": {
    "defaultWarrantyDays": 30
  }
}$json$::jsonb)
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select to anon, authenticated
  using (true);

drop policy if exists "site_settings_auth_update" on public.site_settings;
create policy "site_settings_auth_update"
  on public.site_settings for update to authenticated
  using (true) with check (true);

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();
