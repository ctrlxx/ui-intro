-- 只在私有 schema 下保存汇总。没有按读者逐条保存的浏览或点击路径。
create schema book_analytics;
revoke all on schema book_analytics from public, anon, authenticated, service_role;

create table book_analytics.activity (
  day date not null,
  visitor text not null check (visitor ~ '^[0-9a-f]{64}$'),
  first_day date not null check (first_day <= day),
  views integer not null,
  clicks integer not null,
  primary key (visitor, day)
);
create index activity_day on book_analytics.activity (day);

create table book_analytics.totals (
  day date not null,
  page text not null check (page ~ '^(home|design|agents|chapters|index|library|insight|insight/[a-z0-9-]{1,48}|([1-9]|1[0-5])-[1-6])$'),
  action text not null check (action in (
    'view','nav_home','nav_design','nav_agents','nav_insight','nav_chapters','nav_index','nav_library',
    'start','random','lesson','previous','finish','bookmark','quiz','experiment','sources',
    'search','search_result','filter','term','insight_entry','copy','toc','menu','switch_view'
  )),
  hits integer not null,
  primary key (day, page, action)
);

-- 去重凭据与限流计数不包含页面、点击目标或客户端地址。
create table book_analytics.receipts (
  event_id uuid primary key,
  day date not null
);
create index receipts_day on book_analytics.receipts (day);

create table book_analytics.limits (
  slot timestamptz not null,
  subject text not null,
  used integer not null,
  primary key (slot, subject)
);

alter table book_analytics.activity enable row level security;
alter table book_analytics.totals enable row level security;
alter table book_analytics.receipts enable row level security;
alter table book_analytics.limits enable row level security;

-- 同一个时间窗内原子递增。达到限额后不会创建更多浏览器记录。
create function book_analytics.take_slot(p_slot timestamptz, p_subject text, p_max integer)
returns boolean language plpgsql set search_path = '' as $$
begin
  insert into book_analytics.limits as l values (p_slot, p_subject, 1)
  on conflict (slot, subject) do update set used = l.used + 1 where l.used < p_max;
  return found;
end;
$$;

-- 日期只取数据库时钟。服务端同时写入两张汇总表，重试不会重复计数。
create function book_analytics.record_event(p_id uuid, p_visitor text, p_page text, p_action text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  ts constant timestamptz := statement_timestamp();
  today constant date := (ts at time zone 'Asia/Shanghai')::date;
  minute_slot constant timestamptz := date_trunc('minute', ts);
  is_view constant integer := (p_action = 'view')::integer;
begin
  if p_visitor is null or p_visitor !~ '^[0-9a-f]{64}$' or p_id is null then
    raise exception 'invalid event';
  end if;
  if not book_analytics.take_slot(minute_slot, 'site', 600) then return false; end if;
  if not book_analytics.take_slot(today::timestamp at time zone 'Asia/Shanghai', 'daily', 30000)
    then return false; end if;
  if not book_analytics.take_slot(minute_slot, p_visitor, 60) then return false; end if;

  insert into book_analytics.receipts values (p_id, today) on conflict do nothing;
  if not found then return true; end if;

  insert into book_analytics.activity as a (day, visitor, first_day, views, clicks)
  values (today, p_visitor, coalesce((
    select first_day from book_analytics.activity
    where visitor = p_visitor and day <= today order by day desc limit 1
  ), today), is_view, 1 - is_view)
  on conflict (visitor, day) do update
    set views = a.views + excluded.views, clicks = a.clicks + excluded.clicks;

  insert into book_analytics.totals as t values (today, p_page, p_action, 1)
  on conflict (day, page, action) do update set hits = t.hits + 1;
  return true;
end;
$$;

-- 唯一的 Data API 入口。PostgREST 只允许后台密钥调用，公开 schema 内不提升权限。
create function public.record_book_event(p_id uuid, p_visitor text, p_page text, p_action text)
returns boolean language sql security invoker set search_path = '' as $$
  select book_analytics.record_event(p_id, p_visitor, p_page, p_action);
$$;
revoke all on function public.record_book_event(uuid, text, text, text)
  from public, anon, authenticated, service_role;

create view book_analytics.daily with (security_invoker = true) as
select day, sum(views) as pv, count(*) as uv, sum(clicks) as clicks,
  count(*) filter (where clicks > 0) as clicking_uv,
  count(*) filter (where day = first_day) as new_uv,
  count(*) filter (where day > first_day) as returning_uv
from book_analytics.activity group by day;

-- 精确第 N 天回访。观察日未结束时返回 NULL，避免把未成熟的队列误读为 0%。
create view book_analytics.retention with (security_invoker = true) as
with cohorts as (
  select first_day, count(*) filter (where day = first_day) as users,
    count(*) filter (where day = first_day + 1) as d1,
    count(*) filter (where day = first_day + 7) as d7,
    count(*) filter (where day = first_day + 30) as d30
  from book_analytics.activity
  group by first_day
)
select first_day, users,
  case when age_days > 1 then d1 end as d1_users,
  case when age_days > 1 then round(100.0 * d1 / users, 2) end as d1_pct,
  case when age_days > 7 then d7 end as d7_users,
  case when age_days > 7 then round(100.0 * d7 / users, 2) end as d7_pct,
  case when age_days > 30 then d30 end as d30_users,
  case when age_days > 30 then round(100.0 * d30 / users, 2) end as d30_pct
from cohorts
cross join lateral (select (now() at time zone 'Asia/Shanghai')::date - first_day as age_days) d
where users > 0;

create function book_analytics.purge() returns void language plpgsql set search_path = '' as $$
declare
  today constant date := (now() at time zone 'Asia/Shanghai')::date;
begin
  delete from book_analytics.limits where slot < now() - interval '1 day';
  delete from book_analytics.receipts where day < today - 1;
  delete from book_analytics.activity where day < today - 89;
  delete from book_analytics.totals where day < today - 89;
end;
$$;

revoke all on all tables in schema book_analytics from public, anon, authenticated, service_role;
revoke all on all functions in schema book_analytics from public, anon, authenticated, service_role;
grant usage on schema book_analytics to service_role;
grant execute on function book_analytics.record_event(uuid, text, text, text) to service_role;
grant execute on function public.record_book_event(uuid, text, text, text) to service_role;

-- Supabase Cron 使用 UTC。每天北京时间 00:05 清理过期数据。
create extension if not exists pg_cron;
select cron.schedule('book-analytics-purge', '5 16 * * *', 'select book_analytics.purge()');
