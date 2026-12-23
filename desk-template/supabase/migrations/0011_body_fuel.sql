-- 0011 Body type and fuel set by staff on a stock car, for Keep in mind.
-- Both are optional. Null means "work it out from the car's name".
-- Safe to re-run. No data changes. No policy changes: the stock rules from 0003
-- and 0005 still decide who can see and change a car, and 0009 GP privacy is untouched.

alter table public.stock add column if not exists body_type text;
alter table public.stock add column if not exists fuel_type text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'stock_body_type_check' and conrelid = 'public.stock'::regclass
  ) then
    alter table public.stock
      add constraint stock_body_type_check
      check (body_type is null or body_type in ('hatchback', 'estate', 'saloon', 'suv', 'coupe', 'convertible', 'mpv', 'pickup', 'van'));
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'stock_fuel_type_check' and conrelid = 'public.stock'::regclass
  ) then
    alter table public.stock
      add constraint stock_fuel_type_check
      check (fuel_type is null or fuel_type in ('petrol', 'diesel', 'hybrid', 'mild-hybrid', 'plug-in', 'electric'));
  end if;
end $$;
