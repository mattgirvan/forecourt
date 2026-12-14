-- Funnel events (held PR, feat/funnel-events).
--
-- First-party counts for the path from sign-up to a dealer's first deal.
-- Stored in Forecourt's own control plane (hxodmtmrnpxzkfwhrsjg). No paid tools.
--
-- NOT run by the Vercel build: files in supabase/ are pasted by hand into the
-- SQL editor. Safe to re-run. Until it is run, the app's inserts fail quietly
-- (logged as "[funnel] ...") and nothing a dealer does is affected.
--
-- Privacy: no emails, names or phone numbers. Only ids, an optional random
-- browser id, and a few short labels (plan, billing, kind) in metadata.

create table if not exists public.funnel_events (
  id              bigint generated always as identity primary key,
  event           text not null check (event in (
                    'signup_started',
                    'signup_finished',
                    'checkout_started',
                    'checkout_done',
                    'first_deal_logged'
                  )),
  tenant_id       integer references public.tenants (id) on delete set null,
  user_id         uuid,
  anon_session_id text check (anon_session_id is null or length(anon_session_id) <= 64),
  metadata        jsonb not null default '{}'::jsonb check (octet_length(metadata::text) <= 2000),
  -- Stops double counting: one row per key, however often a step repeats or a webhook retries.
  dedupe_key      text,
  created_at      timestamptz not null default now()
);

create unique index if not exists funnel_events_dedupe_key_idx
  on public.funnel_events (dedupe_key) where dedupe_key is not null;
create index if not exists funnel_events_event_created_idx
  on public.funnel_events (event, created_at);

alter table public.funnel_events enable row level security;
-- No policies: anon and authenticated can neither read nor write. Only the
-- service role (server code) writes, and it bypasses RLS.
revoke all on public.funnel_events from public, anon, authenticated;

-- Weekly counts, Monday to Sunday, UK time. Read only.
create or replace view public.funnel_weekly
with (security_invoker = true) as
select
  (date_trunc('week', created_at at time zone 'Europe/London'))::date as week_starting,
  count(*) filter (where event = 'signup_started')    as signup_started,
  count(*) filter (where event = 'signup_finished')   as signup_finished,
  count(*) filter (where event = 'checkout_started')  as checkout_started,
  count(*) filter (where event = 'checkout_done')     as checkout_done,
  count(*) filter (where event = 'first_deal_logged') as first_deal_logged
from public.funnel_events
group by 1
order by 1 desc;

revoke all on public.funnel_weekly from public, anon, authenticated;

-- Read it (SQL editor):
--   select * from public.funnel_weekly order by week_starting desc limit 8;
--
-- Undo (only if asked; this deletes the recorded events):
--   drop view if exists public.funnel_weekly;
--   drop table if exists public.funnel_events;
