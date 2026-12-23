-- Control plane only. The last report replaces its predecessor. No customer access.
begin;
create table if not exists public.daily_billing (
  singleton boolean primary key default true check (singleton),
  checked_at timestamptz not null default now(),
  report jsonb not null
);
alter table public.daily_billing enable row level security;
revoke all on public.daily_billing from public, anon, authenticated;
grant select, insert, update on public.daily_billing to service_role;
commit;
