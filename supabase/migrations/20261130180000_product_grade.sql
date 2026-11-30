-- Clase física del equipo: A (mejor estado), B (detalles leves), C (detalles notables)
alter table public.products
  add column if not exists grade text;

update public.products
set grade = 'A'
where grade is null;

alter table public.products
  alter column grade set default 'A';

alter table public.products
  alter column grade set not null;

alter table public.products
  drop constraint if exists products_grade_check;

alter table public.products
  add constraint products_grade_check check (grade in ('A', 'B', 'C'));

create index if not exists products_grade_idx on public.products (grade);
create index if not exists products_model_idx on public.products (model);
