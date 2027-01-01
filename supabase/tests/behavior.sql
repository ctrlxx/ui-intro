-- 仅限本地隔离测试库，事务回滚全部样本。
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
set local timezone = 'America/Los_Angeles';
select no_plan();

select ok(not has_function_privilege(r, f, 'execute'), r || ' 无权调用 ' || f)
from (values ('anon'),('authenticated')) roles(r) cross join (values
  ('public.record_book_event(uuid,text,text,text,uuid,uuid,text,integer,integer)'),
  ('book_analytics.record_event(uuid,text,text,text,uuid,uuid,text,integer,integer)')
) funcs(f);
select ok('security_invoker=true' = any(reloptions),'按浏览汇总的视图使用调用者权限')
from pg_class where oid='book_analytics.page_views'::regclass;

truncate book_analytics.activity, book_analytics.totals, book_analytics.limits,
  book_analytics.receipts, book_analytics.events;
-- 一个页面的明细可以乱序到达，且不一定能收到 view。测试参数通过后台角色调用。
set local role service_role;
select ok(public.record_book_event('00000000-0000-4000-8000-000000000003',repeat('a',64),'1-1','dwell',
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002',null,17000,80),
  '停留快照先到');
reset role;
select is((select count(*) from book_analytics.page_views),0::bigint,'缺少首屏时不虚构浏览');
select is((select count(*) from book_analytics.daily),0::bigint,'单独的停留不产生 UV、回访、点击或 PV');

set local role service_role;
select ok(public.record_book_event('00000000-0000-4000-8000-000000000002',repeat('a',64),'1-1','view',
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002',null,0,0),
  '补到的首屏');
select ok(public.record_book_event('00000000-0000-4000-8000-000000000004',repeat('a',64),'1-1','lesson',
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','1-2',12000,35),
  '点击含目标课文');
select ok(public.record_book_event('00000000-0000-4000-8000-000000000004',repeat('a',64),'1-1','lesson',
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','1-2',12000,35),
  '重试点击');
select ok(public.record_book_event(gen_random_uuid(),repeat('a',64),'1-1','dwell',
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002',null,5000,20),
  '更早的快照后到');
reset role;
select results_eq('select page::text,clicks,visible_ms,scroll_pct from book_analytics.page_views',
  $$select '1-1'::text,1::bigint,17000,80::smallint$$, '同次浏览时长与滚动取最大，乱序、重试均不放大');
select results_eq('select pv,uv,clicks from book_analytics.daily',
  'select 1::bigint,1::bigint,1::bigint', '每日汇总不计入停留');
select is((select sum(hits) from book_analytics.totals),2::bigint, '操作汇总只有浏览和点击');
select is((select target_page::text from book_analytics.events where action='lesson'),'1-2','保存点击目标');
select is((select count(*) from book_analytics.events),4::bigint,'不重复存储明细');
select ok((select bool_and(day=(now() at time zone 'Asia/Shanghai')::date) from book_analytics.events),
  '日期按北京时间计算');
delete from book_analytics.receipts where event_id='00000000-0000-4000-8000-000000000004';
select ok(public.record_book_event('00000000-0000-4000-8000-000000000004',repeat('a',64),'1-1','lesson',
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','1-2',12000,35),
  '去重凭据清理后重放');
select is((select clicks from book_analytics.daily),1::bigint,'已存明细仍防止重复汇总');

-- 点击、时长、页码和浏览标识的约束均由数据库兜底。
select throws_ok(format($q$select public.record_book_event(gen_random_uuid(), repeat('a',64), %L, %L,
  gen_random_uuid(),gen_random_uuid(),%L,%s,%s)$q$,page,action,target,ms,pct),'23514',null,reason)
from (values
  ('home','dwell',null,0,20,'停留必须大于零'),
  ('home','dwell',null,86400001,20,'拒绝超长停留'),
  ('home','dwell',null,34,101,'拒绝越界进度'),
  ('home','dwell',null,34,-1,'拒绝负进度'),
  ('home','view',null,0,0,'首屏事件号须等于浏览号'),
  ('home','dwell','design',34,20,'停留无点击目标'),
  ('home','nav_design','design?q=secret',34,20,'拒绝含参数的点击目标'),
  ('home?private','dwell',null,34,20,'拒绝含参数的页面'),
  ('home','bad',null,34,20,'拒绝未知操作')
) t(page,action,target,ms,pct,reason);
select is((select count(*) from book_analytics.receipts),4::bigint,'无效明细连同去重凭据回滚');
select is((select used from book_analytics.limits where subject='daily'),6,'无效明细不占用额度，重试正常限流');

select ok(public.record_book_event('00000000-0000-4000-8000-000000000005',repeat('a',64),'1-1','view',
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000005',null,0,0),
  '同一读者再次浏览同一页');
select results_eq('select count(*),count(visible_ms),sum(visible_ms) from book_analytics.page_views',
  'select 2::bigint,1::bigint,17000::bigint','分开统计同页两次浏览，缺失时长保留空值');
update book_analytics.limits set used=30000 where subject='daily';
select ok(not public.record_book_event(gen_random_uuid(),repeat('a',64),'1-1','dwell',
  gen_random_uuid(),gen_random_uuid(),null,70000,90),'明细与原汇总共享每日限额');
select is((select count(*) from book_analytics.events),5::bigint,'超限不写入');

-- 边界由服务器接收时间决定。同一页面的后续快照可跨午夜，但其他访客、会话或页面不能混入。
update book_analytics.events set received_at=received_at-interval '1 day'
where event_id='00000000-0000-4000-8000-000000000002';
insert into book_analytics.events (event_id,received_at,visitor,session_id,view_id,page,action,visible_ms,scroll_pct)
select gen_random_uuid(), now(), repeat(v,64), s::uuid,'00000000-0000-4000-8000-000000000002',
       p,'dwell',99000,100 from (values
  ('b','00000000-0000-4000-8000-000000000001','1-1'),
  ('a','00000000-0000-4000-8000-000000000006','1-1'),
  ('a','00000000-0000-4000-8000-000000000001','1-2')
) sample(v,s,p);
select results_eq($$select day,visible_ms,scroll_pct from book_analytics.page_views
  where view_id='00000000-0000-4000-8000-000000000002'$$,
  $$select (now() at time zone 'Asia/Shanghai')::date-1,17000,80::smallint$$,
  '跨午夜按首屏接收日归属，并隔离其他访客、会话和页面');

insert into book_analytics.events (event_id,received_at,visitor,session_id,view_id,page,action,visible_ms,scroll_pct)
select gen_random_uuid(), now()-n*interval '1 day', repeat('c',64), gen_random_uuid(),gen_random_uuid(),
  'insight/coyote-time','dwell',1234,45 from (values (89),(90)) t(n);
select book_analytics.purge();
select results_eq($$select day from book_analytics.events where visitor=repeat('c',64)$$,
  $$select (now() at time zone 'Asia/Shanghai')::date-89$$,'明细只保留含今天的 90 天');
select * from finish();
rollback;
