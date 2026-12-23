-- One 15-minute demo calendar. No names, email addresses or meeting URLs.
begin;
create table if not exists public.demo_meetings (
  slot timestamptz primary key,
  channel text not null check (channel in ('linkedin','facebook','instagram','intro','other')),
  outcome text not null default 'confirmed' check (outcome in ('confirmed','attended','missed','cancelled')),
  recorded_at timestamptz not null default now(),
  check (slot = date_trunc('minute',slot)),
  check (outcome not in ('attended','missed') or slot <= recorded_at)
);
alter table public.demo_meetings enable row level security;
revoke all on public.demo_meetings from public,anon,authenticated;
grant select,insert,update on public.demo_meetings to service_role;
commit;
