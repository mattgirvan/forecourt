-- 0008 First deal logged: tell Forecourt once, the first time this desk logs a deal.
--
-- TEMPLATE ONLY until copied to forecourt-desk and applied on each desk
-- project by hand. Nothing here runs from the Forecourt Vercel build.
--
-- A "deal" is a row in public.orders. On insert, if this desk has never sent
-- first_deal_logged, one event is queued with the fixed id 'first_deal_logged'
-- and sent through the existing signed channel (forecourt_send, desk 0007).
-- The event carries no customer details.
--
-- Never blocks saving a deal: any error here is swallowed.
-- Safe to re-run. Needs 0007.

-- Desks that already had deals before this ran are marked done here, so their
-- next deal is not reported as a first deal. A mark is not an event, so nothing is sent.
create table if not exists public.forecourt_funnel_marks (
  k text primary key,
  at timestamptz not null default now()
);
alter table public.forecourt_funnel_marks enable row level security;
revoke all on public.forecourt_funnel_marks from public, anon, authenticated;
insert into public.forecourt_funnel_marks (k)
select 'first_deal_logged' where exists (select 1 from public.orders)
on conflict (k) do nothing;

alter table public.forecourt_events drop constraint if exists forecourt_events_kind_check;
alter table public.forecourt_events add constraint forecourt_events_kind_check
  check (kind in ('site_added', 'site_removed', 'site_restored', 'staff_access_changed', 'first_deal_logged'));

create or replace function public.forecourt_first_deal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    if to_regclass('public.forecourt_events') is null then return null; end if;
    if exists (select 1 from forecourt_funnel_marks where k = 'first_deal_logged') then return null; end if;
    insert into forecourt_funnel_marks (k) values ('first_deal_logged') on conflict (k) do nothing;
    insert into forecourt_events (id, kind, actor)
    values ('first_deal_logged', 'first_deal_logged', public.forecourt_actor())
    on conflict (id) do nothing;
  exception when others then
    null;
  end;
  return null;
end;
$$;

drop trigger if exists orders_forecourt_first_deal on public.orders;
create trigger orders_forecourt_first_deal
  after insert on public.orders
  for each row execute function public.forecourt_first_deal();

revoke all on function public.forecourt_first_deal() from public, anon, authenticated;
