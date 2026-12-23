begin;
create table if not exists public.demo_totals (
 day date not null,
 channel text not null check (channel in ('linkedin','facebook','instagram','intro','other')),
 page text not null check (page in ('home','photos')),
 action text not null check (action in ('view','try','booking_click')),
 hits bigint not null default 1,
 primary key (day,channel,page,action)
);
alter table public.demo_totals enable row level security;
revoke all on public.demo_totals from public, anon, authenticated;
grant select, insert, update on public.demo_totals to service_role;
create or replace function public.count_demo(p_channel text,p_page text,p_action text)
returns void language sql security invoker set search_path = '' as $$
 insert into public.demo_totals as t(day,channel,page,action)
 values ((now() at time zone 'UTC')::date,p_channel,p_page,p_action)
 on conflict(day,channel,page,action) do update set hits=t.hits+1;
$$;
revoke all on function public.count_demo(text,text,text) from public,anon,authenticated;
grant execute on function public.count_demo(text,text,text) to service_role;
commit;
