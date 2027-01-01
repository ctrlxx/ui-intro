-- 新版逐次写入浏览、点击、可见停留快照。旧版四字段请求仍只计汇总，不补造明细。
create function book_analytics.is_action(value text)
returns boolean language sql immutable set search_path = '' as $$
  select value in (
    'view','nav_home','nav_design','nav_agents','nav_insight','nav_chapters','nav_index','nav_library',
    'start','random','lesson','previous','finish','bookmark','quiz','experiment','sources',
    'search','search_result','filter','term','insight_entry','copy','toc','menu','switch_view',
    'theme','suggestion','up','close','export','other'
  );
$$;
revoke all on function book_analytics.is_action(text) from public, anon, authenticated, service_role;

alter table book_analytics.totals
  drop constraint totals_action_check,
  add constraint totals_action_check check (book_analytics.is_action(action));

-- Edge 还会逐一核对已出版的 Insight 词条。数据库拒收地址、查询参数和自由文本。
create domain book_analytics.page_code as text
  check (value ~ '^(home|design|agents|chapters|index|library|insight|insight/[a-z0-9-]{1,48}|([1-9]|1[0-5])-[1-6])$');

create table book_analytics.events (
  event_id uuid primary key,
  received_at timestamptz not null,
  day date generated always as ((received_at at time zone 'Asia/Shanghai')::date) stored,
  visitor text not null check (visitor ~ '^[0-9a-f]{64}$'),
  session_id uuid not null,
  view_id uuid not null,
  page book_analytics.page_code not null,
  action text not null check (action = 'dwell' or book_analytics.is_action(action)),
  target_page book_analytics.page_code,
  visible_ms integer not null check (visible_ms between 0 and 86400000),
  scroll_pct smallint not null check (scroll_pct between 0 and 100),
  check ((action = 'view') = (event_id = view_id)),
  check (action <> 'view' or (visible_ms = 0 and scroll_pct = 0 and target_page is null)),
  check (action <> 'dwell' or (visible_ms > 0 and target_page is null))
);
alter table book_analytics.events enable row level security;
revoke all on book_analytics.events from public, anon, authenticated, service_role;
create index events_day_time on book_analytics.events (day, received_at);
create index events_visitor_time on book_analytics.events (visitor, received_at);
create index events_view on book_analytics.events (view_id) where action <> 'view';

-- 同一浏览的后续上报可能先于首屏、重试或跨日抵达。只取最大累计值，不相加。
-- 从首屏筛选日期和访客，再关联同一次浏览。没有后续样本的时长为 NULL。
create view book_analytics.page_views with (security_invoker = true) as
select v.visitor, v.session_id, v.view_id, v.page, v.day, v.received_at as viewed_at,
  count(*) filter (where e.action <> 'dwell') as clicks,
  max(e.visible_ms) as visible_ms, max(e.scroll_pct) as scroll_pct
from book_analytics.events v
left join book_analytics.events e
  on e.view_id = v.event_id and e.action <> 'view' and e.visitor = v.visitor
  and e.session_id = v.session_id and e.page = v.page
where v.action = 'view'
group by v.event_id, v.day, v.visitor;
revoke all on book_analytics.page_views from public, anon, authenticated, service_role;

-- 合用原来的限额、去重凭据和北京时间口径。所有写入在同一事务内完成。
create function book_analytics.record_event(
  p_id uuid, p_visitor text, p_page text, p_action text,
  p_session uuid, p_view uuid, p_target text, p_visible_ms integer, p_scroll_pct integer
) returns boolean language plpgsql security definer set search_path = '' as $$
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

  if num_nonnulls(p_session, p_view, p_target, p_visible_ms, p_scroll_pct) > 0 or p_action = 'dwell' then
    insert into book_analytics.events
      (event_id, received_at, visitor, session_id, view_id, page, action, target_page, visible_ms, scroll_pct)
    values (p_id, ts, p_visitor, p_session, p_view, p_page, p_action, p_target, p_visible_ms, p_scroll_pct)
    on conflict (event_id) do nothing;
    if not found or p_action = 'dwell' then return true; end if;
  end if;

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
revoke all on function book_analytics.record_event(uuid,text,text,text,uuid,uuid,text,integer,integer)
  from public, anon, authenticated, service_role;
grant execute on function book_analytics.record_event(uuid,text,text,text,uuid,uuid,text,integer,integer)
  to service_role;

create or replace function book_analytics.record_event(p_id uuid, p_visitor text, p_page text, p_action text)
returns boolean language sql security invoker set search_path = '' as $$
  select book_analytics.record_event(p_id, p_visitor, p_page, p_action, null, null, null, null, null);
$$;

-- PostgREST 按参数名选择旧版或新版。两个签名都仅限后台调用。
create function public.record_book_event(
  p_id uuid, p_visitor text, p_page text, p_action text,
  p_session uuid, p_view uuid, p_target text, p_visible_ms integer, p_scroll_pct integer
) returns boolean language sql security invoker set search_path = '' as $$
  select book_analytics.record_event(
    p_id, p_visitor, p_page, p_action, p_session, p_view, p_target, p_visible_ms, p_scroll_pct
  );
$$;
revoke all on function public.record_book_event(uuid,text,text,text,uuid,uuid,text,integer,integer)
  from public, anon, authenticated, service_role;
grant execute on function public.record_book_event(uuid,text,text,text,uuid,uuid,text,integer,integer)
  to service_role;

-- 复用既有 Cron 作业。
create or replace function book_analytics.purge() returns void language plpgsql set search_path = '' as $$
declare
  today constant date := (now() at time zone 'Asia/Shanghai')::date;
begin
  delete from book_analytics.limits where slot < now() - interval '1 day';
  delete from book_analytics.receipts where day < today - 1;
  delete from book_analytics.events where day < today - 89;
  delete from book_analytics.activity where day < today - 89;
  delete from book_analytics.totals where day < today - 89;
end;
$$;
notify pgrst, 'reload schema';
