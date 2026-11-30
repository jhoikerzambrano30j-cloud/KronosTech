-- Verificaciones físicas del dispositivo
alter table public.products
  add column if not exists face_id boolean;

alter table public.products
  add column if not exists true_tone boolean;

-- Los iPhone 11 en adelante (incluido iPhone Air) tienen Face ID y True Tone.
update public.products
set face_id = true,
    true_tone = true
where brand ilike 'apple'
  and model ~* 'iphone\s*(1[1-9]|[2-9][0-9]|air)';

update public.products
set face_id = false
where face_id is null;

update public.products
set true_tone = false
where true_tone is null;

alter table public.products
  alter column face_id set default false,
  alter column true_tone set default false;

alter table public.products
  alter column face_id set not null,
  alter column true_tone set not null;
