-- Forecourt control plane only. Install before deploying the acceptance UI.
-- No backfill. Existing deadlines are immutable. No Stripe operations.
begin;
create or replace function public.start_site_trial(p_tenant integer, p_owner uuid)
returns timestamptz language plpgsql security invoker set search_path = ''
as $$
declare
  t public.tenants%rowtype;
  started timestamptz;
  deadline timestamptz;
begin
  select * into t from public.tenants
  where id = p_tenant and user_id = p_owner
    and status in ('trial','paid','live') and billing in ('trial','pilot')
    and plan in ('site','pilot') and site_count = 1
    and archived_at is null and cancelled_at is null and stripe_subscription_id is null
  for update;
  if not found then raise exception 'Trial unavailable'; end if;
  if t.trial_ends_at is not null then return t.trial_ends_at; end if;
  if t.stage is null or t.stage not in ('testing','live') or
     (t.stage = 'testing' and coalesce(t.preview_url,'') !~ '^https://[^/[:space:]]+') then
    raise exception 'Desk is not ready for acceptance';
  end if;
  perform 1 from public.orders where tenant_id = t.id and user_id = p_owner
    and status = 'paid' and kind = 'trial' and plan in ('site','pilot')
    and amount_pence > 0 and stripe_session_id ~ '^cs_live_.+' for share;
  if not found then raise exception 'Paid pilot not confirmed'; end if;
  started := clock_timestamp();
  deadline := started + interval '1440 hours';
  update public.tenants set trial_ends_at = deadline where id = t.id;
  insert into public.build_events(tenant_id,kind,stage,title,body,visibility,created_at)
    values (t.id,'note',t.stage,'60-day trial started',
      'The dealership owner confirmed access and stock. Trial ends ' ||
      to_char(deadline at time zone 'Europe/London','DD Mon YYYY, HH24:MI') || ' UK time.','customer',started);
  return deadline;
end;
$$;
revoke all on function public.start_site_trial(integer,uuid) from public, anon, authenticated;
grant execute on function public.start_site_trial(integer,uuid) to service_role;
commit;
