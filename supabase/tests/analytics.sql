-- 仅在本地测试库运行。所有样本与限额都在事务内回滚。
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
set local timezone = 'America/Los_Angeles';
select no_plan();

select ok(not has_schema_privilege(r, 'book_analytics','usage'), r || ' 无权访问私有 schema')
  from (values ('anon'),('authenticated')) roles(r);
select ok(not has_function_privilege(r, 'public.record_book_event(uuid,text,text,text)','execute'),
  r || ' 无权调用写入函数') from (values ('anon'),('authenticated')) roles(r);
select ok(not has_function_privilege(r, 'book_analytics.record_event(uuid,text,text,text)','execute'),
  r || ' 无权调用私有写入函数') from (values ('anon'),('authenticated')) roles(r);
select ok(bool_and(relrowsecurity) and count(*) = 5, '五张基础表均开启 RLS')
from pg_class where relnamespace = 'book_analytics'::regnamespace and relkind = 'r';
select ok(not bool_or(has_table_privilege(r, c.oid, 'select,insert,update,delete,truncate')),
  r || ' 无明细或报表权限')
from pg_class c cross join (values ('anon'),('authenticated'),('service_role')) roles(r)
where relnamespace = 'book_analytics'::regnamespace and relkind in ('r','v') group by r;
select ok(exists(select 1 from cron.job where jobname='book-analytics-purge' and active), '清理计划已注册');

-- 独立于验证时已有的本地测试流量。
truncate book_analytics.activity, book_analytics.totals, book_analytics.limits, book_analytics.receipts,
  book_analytics.events;
set local role service_role;
select ok(public.record_book_event('ae10f711-3cb2-48b2-92c2-2a009ff22418', repeat('a',64),'home','view'), '后台可写入访问');
select ok(public.record_book_event('ae10f711-3cb2-48b2-92c2-2a009ff22418', repeat('a',64),'home','view'), '同一次重试可确认');
select ok(public.record_book_event(gen_random_uuid(), repeat('a',64),'home','start'), '点击');
select ok(public.record_book_event(gen_random_uuid(), repeat('a',64),'1-1','view'), '翻页');
select ok(public.record_book_event(gen_random_uuid(), repeat('b',64),'home','view'), '第二名读者');
reset role;
select results_eq(
  'select day,pv,uv,clicks,clicking_uv,new_uv,returning_uv from book_analytics.daily',
  $$select (now() at time zone 'Asia/Shanghai')::date,3::bigint,2::bigint,1::bigint,1::bigint,2::bigint,0::bigint$$,
  '按北京时间去重并汇总 PV、UV、点击、点击人数、新老访客');
select is((select hits from book_analytics.totals where page='home' and action='view'),2,'页面与动作汇总不重复');
select is((select count(*) from book_analytics.receipts),4::bigint,'仅保留 4 条去重凭据');
select is((select count(*) from book_analytics.events),0::bigint,'旧版请求仍只计入汇总');
select ok((select d1_pct is null and d7_pct is null and d30_pct is null from book_analytics.retention),
  '首日不能提早报告 0%');
select throws_ok($$select public.record_book_event(gen_random_uuid(),repeat('e',64),'home','unknown')$$,
  '23514',null,'数据库拒绝未知操作');
select is((select count(*) from book_analytics.receipts),4::bigint,'不完整写入已回滚');

-- 四位在 40 天前首次来访。两位 D1、一位 D7、三位 D30，重复点击不增加人数。
with samples(v, offset_days) as (values
  ('c',0),('d',0),('e',0),('f',0),('c',1),('e',1),('e',7),
  ('c',30),('d',30),('f',30),('d',8),('d',31)
), start_day as (select (now() at time zone 'Asia/Shanghai')::date - 40 as day)
insert into book_analytics.activity
select day + offset_days,repeat(v,64),day,3,9 from samples cross join start_day;
select results_eq(
  'select users,d1_users,d1_pct,d7_users,d7_pct,d30_users,d30_pct from book_analytics.retention order by first_day limit 1',
  'select 4::bigint,2::bigint,50.00,1::bigint,25.00,3::bigint,75.00',
  '留存只比较首访后的精确日期，按浏览器计数');
select ok(public.record_book_event(gen_random_uuid(),repeat('c',64),'home','view'), '老读者今天回访');
select is((select returning_uv from book_analytics.daily order by day desc limit 1),1::bigint,'识别回访，保留首日');
with today as (select (now() at time zone 'Asia/Shanghai')::date as day)
insert into book_analytics.activity select day - 7,repeat('0',64),day - 7,1,0 from today;
select ok((select d1_pct = 0 and d7_pct is null and d30_pct is null from book_analytics.retention
  where first_day=(now() at time zone 'Asia/Shanghai')::date - 7),'已结束的观察日无回访为 0，今天未结束为 NULL');

select is((select count(*) filter (where public.record_book_event(gen_random_uuid(),repeat('1',64),'chapters','view'))
  from generate_series(1,61)),60::bigint, '单浏览器同一分钟的 61 次请求只接受 60 次');
select is((select hits from book_analytics.totals where page='chapters'),60,'被限流的请求不进入汇总');
with full_slot as (
  insert into book_analytics.limits values (date_trunc('minute',statement_timestamp()), 'site',600)
  on conflict (slot, subject) do update set used=600 returning used
)
select ok(not public.record_book_event(gen_random_uuid(),repeat('2',64),'chapters','view'), '轮换编号仍受站点限额约束') from full_slot;
update book_analytics.limits set used=1 where subject='site';
update book_analytics.limits set used=30000 where subject='daily';
select ok(not public.record_book_event(gen_random_uuid(),repeat('3',64),'home','view'), '站点每日限额生效');
select ok(not exists(select 1 from book_analytics.limits where subject=repeat('3',64)), '超出站点限额后不再接收新编号');

with today as (select (now() at time zone 'Asia/Shanghai')::date as day)
insert into book_analytics.activity select day - n, repeat('4',64), day - 90, 1, 0 from today, (values(90),(89)) t(n);
insert into book_analytics.totals values ((now() at time zone 'Asia/Shanghai')::date - 90,'home','view',1);
insert into book_analytics.receipts values (gen_random_uuid(),(now() at time zone 'Asia/Shanghai')::date - 2);
insert into book_analytics.limits values (now()-interval '2 days','old',1);
select book_analytics.purge();
select is((select count(*) from book_analytics.activity where visitor=repeat('4',64)),1::bigint,'只保留含今天的最近 90 天');
select ok(not exists(select 1 from book_analytics.totals where day < (now() at time zone 'Asia/Shanghai')::date - 89)
  and not exists(select 1 from book_analytics.receipts where day < (now() at time zone 'Asia/Shanghai')::date - 1)
  and not exists(select 1 from book_analytics.limits where subject='old'), '删除过期统计、去重凭据与限流窗口');
select ok(not exists(select 1 from book_analytics.retention where users=0), '清理后不会产生零分母或把老读者当新访客');
select * from finish();
rollback;
