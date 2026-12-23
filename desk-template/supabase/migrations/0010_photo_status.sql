-- 0010 Photo status: where each car is with its photos.
-- waiting (not started), ramp (on the ramp), studio (in the studio), done.
-- Safe to re-run. No policy changes: stock rules from 0003 and 0005 still decide
-- who can see and change a car (staff only, hosts their own site, customers never).

alter table public.stock add column if not exists photo_status text not null default 'waiting';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'stock_photo_status_check' and conrelid = 'public.stock'::regclass
  ) then
    alter table public.stock
      add constraint stock_photo_status_check
      check (photo_status in ('waiting', 'ramp', 'studio', 'done'));
  end if;
end $$;

-- When the status last moved, so the desk can say how long a car has waited.
alter table public.stock add column if not exists photo_status_at timestamptz;

create or replace function public.stock_photo_status_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' or new.photo_status is distinct from old.photo_status then
    new.photo_status_at := now();
  end if;
  return new;
end $$;

drop trigger if exists stock_photo_status_touch on public.stock;
create trigger stock_photo_status_touch
  before insert or update of photo_status on public.stock
  for each row execute function public.stock_photo_status_touch();

create index if not exists stock_photo_status_open on public.stock (photo_status) where photo_status <> 'done';
