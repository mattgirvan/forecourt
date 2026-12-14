-- 0009 GP privacy: gross profit only reaches the roles the dealer allows.
--
-- Before this, row level security decided which deals a person could see but
-- every column came with them, so sales, floor roles and customers were sent
-- GP even when the screen hid it. This migration:
--
--   desk_role_access   one row per role: may this role see GP and margins?
--                      Defaults match the Forecourt account page ("See GP and
--                      margins"): management and principal on, everyone else
--                      off. A re-run never overwrites a dealer's choice.
--   order_gp           GP lives here now, one row per deal. Its own RLS: you
--                      only get a row if your role may see GP AND you can
--                      already see that deal (the orders policies decide, so
--                      sales still only get their own book). Writes need GP
--                      access and a role that edits deals (sales, management).
--   orders.gp          kept as a copy for service side reports, filled from
--                      order_gp by trigger. Clients can no longer read or
--                      write it: column grants on orders leave gp out, so
--                      select("*") on orders fails for clients. Ask for columns.
--   my_gp_access()     what the signed-in person may do with GP (for the UI).
--   admin_set_role_gp  desk admins (management, admin, principal) flip a role.
--   forecourt_apply_role_access(body, ts, sig)
--                      Forecourt pushes the account page switches here,
--                      signed with the same key and secret as 0007
--                      (HMAC SHA256 over "timestamp.body", the timestamp
--                      in milliseconds). A push older than five minutes, or
--                      not newer than the last one applied, is refused.
--                      Nothing changes until a forecourt_link row exists.
--
-- Safe to re-run. Needs 0001 to 0007 (0008 is not needed, but run in order).
-- If a later migration adds a column to orders, run
--   select public.orders_client_grants();
-- afterwards so clients can use the new column (gp always stays out).

create extension if not exists pgcrypto;

-- 1) Who may see GP -------------------------------------------------------

create table if not exists public.desk_role_access (
  role text primary key
    check (role in ('sales', 'management', 'progressor', 'host', 'admin', 'accounts', 'principal')),
  see_gp boolean not null,
  source text not null default 'default' check (source in ('default', 'desk', 'forecourt')),
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table public.desk_role_access enable row level security;

-- Defaults, the same as forecourt src/lib/role-grid.ts (seesGp === "Yes").
create or replace function public.gp_default(p_role text)
returns boolean
language sql
immutable
as $$ select coalesce(p_role in ('management', 'principal'), false) $$;

insert into public.desk_role_access (role, see_gp)
select r, public.gp_default(r)
from unnest(array['sales', 'management', 'progressor', 'host', 'admin', 'accounts', 'principal']) as r
on conflict (role) do nothing;

create or replace function public.can_see_gp()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_staff()
    and coalesce(
      (select a.see_gp from desk_role_access a where a.role = public.staff_role()),
      public.gp_default(public.staff_role())
    );
$$;

create or replace function public.can_edit_gp()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.can_see_gp() and coalesce(public.staff_role() in ('sales', 'management'), false);
$$;

create or replace function public.my_gp_access()
returns table (see_gp boolean, edit_gp boolean)
language sql
stable
security definer
set search_path = public
as $$ select public.can_see_gp(), public.can_edit_gp(); $$;

revoke all on public.desk_role_access from public, anon, authenticated;
grant select on public.desk_role_access to authenticated;
drop policy if exists "staff read role access" on public.desk_role_access;
create policy "staff read role access" on public.desk_role_access
  for select to authenticated
  using (public.is_staff());

create or replace function public.admin_set_role_gp(p_role text, p_on boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_desk_admin() then
    raise exception 'Only a desk admin can change who sees GP.' using errcode = '42501';
  end if;
  if p_on is null then raise exception 'Choose on or off.' using errcode = '22023'; end if;
  update desk_role_access
    set see_gp = p_on, source = 'desk', updated_by = public.forecourt_actor(), updated_at = now()
    where role = p_role;
  if not found then raise exception 'Unknown role: %', p_role using errcode = '22023'; end if;
  return p_on;
end;
$$;

-- 2) GP in its own table --------------------------------------------------

create table if not exists public.order_gp (
  order_id text primary key references public.orders (id) on delete cascade,
  gp numeric,
  updated_by text default nullif(lower(coalesce(auth.jwt() ->> 'email', '')), ''),
  updated_at timestamptz not null default now()
);
alter table public.order_gp enable row level security;

-- Move what is already there. Only fills gaps, so a re-run changes nothing.
insert into public.order_gp (order_id, gp, updated_by)
select o.id, o.gp, null from public.orders o where o.gp is not null
on conflict (order_id) do nothing;

-- The orders policies run inside exists(), so row access is exactly the
-- deal's: own book for sales, site scope from 0005, and so on.
drop policy if exists "gp read" on public.order_gp;
create policy "gp read" on public.order_gp
  for select to authenticated
  using (
    public.can_see_gp()
    and exists (select 1 from public.orders o where o.id = order_gp.order_id)
  );

drop policy if exists "gp insert" on public.order_gp;
create policy "gp insert" on public.order_gp
  for insert to authenticated
  with check (
    public.can_edit_gp()
    and exists (select 1 from public.orders o where o.id = order_gp.order_id)
  );

drop policy if exists "gp update" on public.order_gp;
create policy "gp update" on public.order_gp
  for update to authenticated
  using (
    public.can_edit_gp()
    and exists (select 1 from public.orders o where o.id = order_gp.order_id)
  )
  with check (
    public.can_edit_gp()
    and exists (select 1 from public.orders o where o.id = order_gp.order_id)
  );

revoke all on public.order_gp from public, anon, authenticated;
grant select, insert, update on public.order_gp to authenticated;
-- anon may ask but every policy is for authenticated, so it gets no rows.
grant select on public.order_gp to anon;

create or replace function public.order_gp_stamp()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  new.updated_by := coalesce(nullif(lower(coalesce(auth.jwt() ->> 'email', '')), ''), new.updated_by);
  return new;
end;
$$;
drop trigger if exists order_gp_stamp on public.order_gp;
create trigger order_gp_stamp
  before insert or update on public.order_gp
  for each row execute function public.order_gp_stamp();

-- Keep orders.gp as a copy for service side reports.
create or replace function public.order_gp_copy()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update orders set gp = new.gp, last_updated = now()
  where id = new.order_id and gp is distinct from new.gp;
  return null;
end;
$$;
drop trigger if exists order_gp_copy on public.order_gp;
create trigger order_gp_copy
  after insert or update of gp on public.order_gp
  for each row execute function public.order_gp_copy();

-- 3) Clients never get orders.gp -----------------------------------------
-- Table wide select, insert and update are swapped for a column list that
-- leaves gp out. Deleting stays as it was (RLS decides).

create or replace function public.orders_client_grants()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare cols text;
begin
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position) into cols
  from information_schema.columns
  where table_schema = 'public' and table_name = 'orders' and column_name not in ('gp');
  execute 'revoke select, insert, update on public.orders from public, anon, authenticated';
  execute 'revoke select (gp), insert (gp), update (gp) on public.orders from public, anon, authenticated';
  -- anon keeps the same column list it had before (RLS gives it no rows).
  execute format('grant select (%s), insert (%s), update (%s) on public.orders to anon, authenticated', cols, cols, cols);
end;
$$;
select public.orders_client_grants();

-- 4) Forecourt pushes the account page switches ---------------------------

create table if not exists public.forecourt_sync_state (
  id int primary key default 1 check (id = 1),
  role_access_ts bigint not null default 0,
  role_access_at timestamptz
);
alter table public.forecourt_sync_state enable row level security;
revoke all on public.forecourt_sync_state from public, anon, authenticated;
insert into public.forecourt_sync_state (id) values (1) on conflict (id) do nothing;

-- body: {"key_id": "...", "role_access": {"sales": {"gp": true}, ...} | null}
-- The Forecourt shape: only changed switches are present; a role with no
-- "gp" switch goes back to the default. Signature: "v1=" || hex(hmac).
create or replace function public.forecourt_apply_role_access(p_body text, p_ts text, p_sig text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  l forecourt_link;
  s forecourt_sync_state;
  b jsonb;
  ts bigint;
  ra jsonb;
  r record;
  v jsonb;
  out jsonb := '{}'::jsonb;
begin
  select * into l from forecourt_link where id = 1;
  if l is null then raise exception 'not linked' using errcode = '42501'; end if;
  -- Milliseconds, so two saves in the same second both land, in order.
  if p_ts is null or p_ts !~ '^[0-9]{13}$' then raise exception 'not allowed' using errcode = '42501'; end if;
  ts := p_ts::bigint;
  if abs((extract(epoch from clock_timestamp()) * 1000)::bigint - ts) > 300000 then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_sig is null or p_sig <> 'v1=' || encode(hmac(p_ts || '.' || coalesce(p_body, ''), l.secret, 'sha256'), 'hex') then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  b := p_body::jsonb;
  if b ->> 'key_id' is distinct from l.key_id then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into s from forecourt_sync_state where id = 1 for update;
  if s is not null and ts <= s.role_access_ts then raise exception 'not allowed' using errcode = '42501'; end if;

  ra := b -> 'role_access';
  if ra is not null and jsonb_typeof(ra) = 'null' then ra := null; end if;
  if ra is not null and jsonb_typeof(ra) <> 'object' then raise exception 'bad role access' using errcode = '22023'; end if;

  for r in select a.role from desk_role_access a loop
    v := ra -> r.role -> 'gp';
    update desk_role_access
      set see_gp = case when jsonb_typeof(v) = 'boolean' then v::text::boolean else public.gp_default(r.role) end,
          source = 'forecourt', updated_by = 'forecourt', updated_at = now()
      where role = r.role;
    out := out || jsonb_build_object(r.role, (select see_gp from desk_role_access where role = r.role));
  end loop;

  insert into forecourt_sync_state (id, role_access_ts, role_access_at) values (1, ts, now())
  on conflict (id) do update set role_access_ts = excluded.role_access_ts, role_access_at = excluded.role_access_at;
  return jsonb_build_object('ok', true, 'gp', out);
end;
$$;

-- 5) Grants on the new functions ------------------------------------------

do $$
declare f text;
begin
  foreach f in array array['can_see_gp()', 'can_edit_gp()', 'my_gp_access()', 'admin_set_role_gp(text, boolean)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('revoke all on function public.%s from anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['orders_client_grants()', 'order_gp_copy()'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('revoke all on function public.%s from anon', f);
    execute format('revoke all on function public.%s from authenticated', f);
  end loop;
  -- Forecourt calls this with the publishable key, so anon may run it. It
  -- refuses anything not signed with this desk's secret.
  execute 'revoke all on function public.forecourt_apply_role_access(text, text, text) from public';
  execute 'grant execute on function public.forecourt_apply_role_access(text, text, text) to anon, authenticated';
end $$;
