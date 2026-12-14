-- GP privacy (0009). Runs after 0001 to 0009 on a throwaway database.
-- Each check raises on failure; psql stops at the first one.
\set ON_ERROR_STOP 1
set client_min_messages = notice;

create schema t;
grant usage on schema t to anon, authenticated;
create function t.ok(cond boolean, label text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'FAIL: %', label; end if;
  raise notice 'ok: %', label;
end $$;
create function t.fails(sql text, label text) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when others then
    raise notice 'ok: % (refused: %)', label, sqlerrm;
    return;
  end;
  raise exception 'FAIL: % (it ran)', label;
end $$;
create function t.rows(sql text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute 'select count(*) from (' || sql || ') x' into n;
  return n;
end $$;
create function t.act(email text) returns void language sql as $$
  select set_config('request.jwt.claims', case when email is null then '' else json_build_object('email', email, 'role', 'authenticated')::text end, false);
$$;
grant execute on all functions in schema t to anon, authenticated;

-- Seed as the owner (RLS does not apply to it).
insert into staff_users (email, role) values
  ('sales1@x.test', 'sales'), ('sales2@x.test', 'sales'), ('mgr@x.test', 'management'),
  ('boss@x.test', 'principal'), ('acc@x.test', 'accounts'), ('host@x.test', 'host'),
  ('prog@x.test', 'progressor'), ('adm@x.test', 'admin');
insert into orders (id, customer_name, customer_email, vehicle, customer_type, car_type, salesperson_email, gp) values
  ('ORD-A', 'Ann', 'cust@x.test', 'Car A', 'Cash', 'New', 'sales1@x.test', 1500),
  ('ORD-B', 'Bob', 'bob@x.test', 'Car B', 'Finance', 'Used', 'sales2@x.test', 900);
-- 0009 ran before these rows existed, so copy them the way its backfill does.
insert into order_gp (order_id, gp) select id, gp from orders where gp is not null on conflict do nothing;

select t.ok((select count(*) from desk_role_access where see_gp) = 2, 'defaults: only two roles see GP');
select t.ok((select see_gp from desk_role_access where role = 'management') and (select see_gp from desk_role_access where role = 'principal'), 'defaults: management and principal on');
select t.ok(not (select see_gp from desk_role_access where role = 'sales') and not (select see_gp from desk_role_access where role = 'accounts'), 'defaults: sales and accounts off (Forecourt role grid)');

-- Sales, GP off ----------------------------------------------------------
set role authenticated;
select t.act('sales1@x.test');
select t.fails('select gp from orders', 'sales cannot select orders.gp');
select t.fails('select * from orders', 'sales cannot select * from orders');
select t.ok(t.rows('select id, customer_name, salesperson_email, missing from orders') = 1, 'sales still reads own deal (named columns)');
select t.ok(t.rows('select * from order_gp') = 0, 'sales gets no GP rows');
select t.ok((select see_gp from my_gp_access()) = false, 'sales: my_gp_access says no');
do $$ declare n int; begin
  update orders set stage_index = 2, locator_index = 3, month_end = true, last_updated = now() where id = 'ORD-A';
  get diagnostics n = row_count;
  perform t.ok(n = 1, 'sales can still update own deal (stage, locator, month end)');
  update orders set stage_index = 2 where id = 'ORD-B';
  get diagnostics n = row_count;
  perform t.ok(n = 0, 'sales cannot update someone else''s deal');
end $$;
select t.fails('update orders set gp = 1 where id = ''ORD-A''', 'sales cannot write orders.gp');
select t.fails('insert into order_gp (order_id, gp) values (''ORD-A'', 1) on conflict (order_id) do update set gp = excluded.gp', 'sales without GP cannot write GP');
select t.fails('select admin_set_role_gp(''sales'', true)', 'sales cannot change who sees GP');
reset role;

-- Customer and anon -----------------------------------------------------
set role authenticated;
select t.act('cust@x.test');
select t.ok(t.rows('select id, vehicle, locator_index from orders') = 1, 'customer reads own order (named columns)');
select t.fails('select gp from orders', 'customer cannot select orders.gp');
select t.ok(t.rows('select * from order_gp') = 0, 'customer gets no GP rows');
reset role;
set role anon;
select t.act(null);
select t.fails('select gp from orders', 'anon cannot select orders.gp');
select t.ok(t.rows('select * from order_gp') = 0, 'anon gets no GP rows');
reset role;

-- Floor roles, GP off by default ----------------------------------------
set role authenticated;
select t.act('acc@x.test');
select t.ok(t.rows('select id from orders') = 2, 'accounts still sees both deals');
select t.ok(t.rows('select * from order_gp') = 0, 'accounts gets no GP by default');
select t.act('host@x.test');
select t.ok(t.rows('select * from order_gp') = 0, 'host gets no GP');
select t.act('prog@x.test');
select t.ok(t.rows('select * from order_gp') = 0, 'progressor gets no GP');
select t.act('adm@x.test');
select t.ok(t.rows('select * from order_gp') = 0, 'admin gets no GP by default');
reset role;

-- Management and principal ----------------------------------------------
set role authenticated;
select t.act('mgr@x.test');
select t.ok(t.rows('select * from order_gp') = 2, 'manager sees GP on every deal');
select t.ok((select sum(gp) from order_gp) = 2400, 'manager sees the right GP');
select t.ok((select edit_gp from my_gp_access()), 'manager may edit GP');
insert into order_gp (order_id, gp) values ('ORD-A', 1600) on conflict (order_id) do update set gp = excluded.gp;
select t.act('boss@x.test');
select t.ok(t.rows('select * from order_gp') = 2, 'principal sees GP');
select t.ok((select gp from order_gp where order_id = 'ORD-A') = 1600, 'principal sees the manager''s new GP');
do $$ declare n int; begin
  update order_gp set gp = 1 where order_id = 'ORD-A';
  get diagnostics n = row_count;
  perform t.ok(n = 0, 'principal cannot edit GP (does not edit deals)');
end $$;
reset role;
select t.ok((select gp from orders where id = 'ORD-A') = 1600, 'orders.gp copy follows order_gp');

-- Dealer flips the switch for sales -------------------------------------
set role authenticated;
select t.act('mgr@x.test');
select admin_set_role_gp('sales', true);
select t.act('sales1@x.test');
select t.ok(t.rows('select * from order_gp') = 1, 'sales with GP on sees GP on own book only');
select t.ok((select order_id from order_gp) = 'ORD-A', 'sales sees own deal GP, not a colleague''s');
insert into order_gp (order_id, gp) values ('ORD-A', 1700) on conflict (order_id) do update set gp = excluded.gp;
select t.ok((select gp from order_gp where order_id = 'ORD-A') = 1700, 'sales with GP on can edit own GP');
select t.fails('insert into order_gp (order_id, gp) values (''ORD-B'', 5) on conflict (order_id) do update set gp = excluded.gp', 'sales with GP on cannot edit a colleague''s GP');
select t.fails('select gp from orders', 'orders.gp stays closed even with GP on');
select t.act('mgr@x.test');
select admin_set_role_gp('sales', false);
select t.act('sales1@x.test');
select t.ok(t.rows('select * from order_gp') = 0, 'switch back off: sales loses GP at once');
reset role;

-- Site scope (0005) still applies to GP ----------------------------------
insert into sites (code, name) values ('A', 'Site A'), ('B', 'Site B');
update orders set site = 'A' where id = 'ORD-A';
update orders set site = 'B' where id = 'ORD-B';
insert into staff_users (email, role) values ('mgr2@x.test', 'management');
insert into staff_sites (email, site_code) values ('mgr2@x.test', 'A'), ('mgr@x.test', 'A'), ('mgr@x.test', 'B'),
  ('sales1@x.test', 'A'), ('acc@x.test', 'A'), ('host@x.test', 'A'), ('prog@x.test', 'A'), ('adm@x.test', 'A');
set role authenticated;
select t.act('mgr2@x.test');
select t.ok(t.rows('select * from order_gp') = 1, 'one site manager sees GP for their site only');
reset role;

-- Forecourt push ---------------------------------------------------------
insert into forecourt_link (endpoint, key_id, secret)
values ('https://example.invalid/api/desk/events', 'desk_test', repeat('s', 40));
select (extract(epoch from clock_timestamp()) * 1000)::bigint::text as ts \gset
select '{"key_id":"desk_test","role_access":{"sales":{"gp":true,"deals":true},"accounts":{"gp":true},"principal":{"gp":false}}}' as body \gset
select 'v1=' || encode(extensions.hmac(:'ts' || '.' || :'body', repeat('s', 40), 'sha256'), 'hex') as sig \gset
set role anon;
select t.fails(format('select forecourt_apply_role_access(%L, %L, %L)', :'body', :'ts', 'v1=deadbeef'), 'push with a wrong signature is refused');
select forecourt_apply_role_access(:'body', :'ts', :'sig');
select t.fails(format('select forecourt_apply_role_access(%L, %L, %L)', :'body', :'ts', :'sig'), 'the same push again (replay) is refused');
select t.fails(format('select forecourt_apply_role_access(%L, %L, %L)', :'body', left(:'ts', 10), :'sig'), 'a timestamp in seconds is refused');
reset role;
select t.ok((select see_gp from desk_role_access where role = 'sales'), 'push: sales on');
select t.ok((select see_gp from desk_role_access where role = 'accounts'), 'push: accounts on');
select t.ok(not (select see_gp from desk_role_access where role = 'principal'), 'push: principal off');
select t.ok((select see_gp from desk_role_access where role = 'management'), 'push: management not named, back to default on');
select t.ok((select bool_and(source = 'forecourt') from desk_role_access), 'push: every role marked as from Forecourt');
set role authenticated;
select t.act('acc@x.test');
select t.ok(t.rows('select * from order_gp') = 1, 'accounts switched on sees GP for its sites');
reset role;

select ((extract(epoch from clock_timestamp()) * 1000)::bigint - 1000000)::text as old_ts \gset
select 'v1=' || encode(extensions.hmac(:'old_ts' || '.' || :'body', repeat('s', 40), 'sha256'), 'hex') as old_sig \gset
select ((extract(epoch from clock_timestamp()) * 1000)::bigint + 5)::text as ts2 \gset
select '{"key_id":"someone_else","role_access":null}' as body2 \gset
select 'v1=' || encode(extensions.hmac(:'ts2' || '.' || :'body2', repeat('s', 40), 'sha256'), 'hex') as sig2 \gset
select '{"key_id":"desk_test","role_access":null}' as body3 \gset
select 'v1=' || encode(extensions.hmac(:'ts2' || '.' || :'body3', repeat('s', 40), 'sha256'), 'hex') as sig3 \gset
set role anon;
select t.fails(format('select forecourt_apply_role_access(%L, %L, %L)', :'body', :'old_ts', :'old_sig'), 'a push older than five minutes is refused');
select t.fails(format('select forecourt_apply_role_access(%L, %L, %L)', :'body2', :'ts2', :'sig2'), 'a push for another desk key is refused');
select forecourt_apply_role_access(:'body3', :'ts2', :'sig3');
reset role;
select t.ok((select count(*) from desk_role_access where see_gp) = 2 and (select see_gp from desk_role_access where role = 'principal'), 'push with no overrides puts every role back to the default');

-- Re-run is safe -----------------------------------------------------------
update desk_role_access set see_gp = true, source = 'desk' where role = 'host';
\i supabase/migrations/0009_gp_privacy.sql
select t.ok((select see_gp from desk_role_access where role = 'host'), 're-run keeps the dealer''s choice');
select t.ok((select count(*) from order_gp) = 2, 're-run does not duplicate GP rows');
set role authenticated;
select t.act('sales1@x.test');
select t.fails('select gp from orders', 're-run keeps orders.gp closed');
reset role;

\echo ALL GP PRIVACY CHECKS PASSED
