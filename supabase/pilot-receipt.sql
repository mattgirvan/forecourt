-- Forecourt control plane. This trigger does not decide whether a payment
-- was received. The verified service writer already checked the Stripe event.
begin;
create or replace function public.record_first_pilot()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare
  t public.tenants%rowtype;
begin
  if current_user <> 'service_role' or new.kind <> 'trial' or new.plan <> 'site'
     or new.amount_pence <= 0 or coalesce(new.stripe_session_id,'') !~ '^cs_live_.+'
  then return new; end if;

  select * into t from public.tenants
    where id = new.tenant_id and user_id = new.user_id for update;
  if not found then raise exception 'Pilot receipt has no matching dealership'; end if;
  -- Late duplicates on an existing site are for the payment review workflow.
  if t.stage not in ('briefing', '', 'paid') or t.status <> 'trial'
    or t.billing <> 'trial' or t.cancelled_at is not null or t.archived_at is not null
    or t.stripe_subscription_id is not null then return new; end if;
  update public.tenants set stage='paid' where id=t.id and stage in ('briefing','');
  if not exists (select 1 from public.build_events where tenant_id=t.id and stage='paid' and kind='stage') then
    insert into public.build_events(tenant_id,kind,stage,title,body,visibility,actor_email)
      values (t.id,'stage','paid','Payment received','We have your order. Next, book your kickoff call.','customer','stripe');
  end if;
  return new;
end;
$$;
revoke all on function public.record_first_pilot() from public, anon, authenticated;
grant execute on function public.record_first_pilot() to service_role;
drop trigger if exists record_first_pilot on public.orders;
create trigger record_first_pilot after update of status on public.orders
 for each row when (old.status='pending' and new.status='paid')
 execute function public.record_first_pilot();
commit;
