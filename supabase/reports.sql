-- 在项目的 Supabase SQL Editor 用管理员权限执行。每段可单独运行。
-- 北京时间最近 30 个自然日的流量。没有上报的日期没有行。
select day as "日期", pv as "浏览次数", uv as "活跃访客", new_uv as "首次访问",
       returning_uv as "回访", clicks as "点击次数", clicking_uv as "点击访客"
from book_analytics.daily
where day >= (now() at time zone 'Asia/Shanghai')::date - 29
order by day desc;

-- 最近 7 个自然日按页面和操作排名。view 是访问，其他均为操作。
select page as "页面", action as "操作", sum(hits) as "次数"
from book_analytics.totals
where day >= (now() at time zone 'Asia/Shanghai')::date - 6
group by page, action
order by sum(hits) desc, page, action;

-- 留存率单位为 %。空值表示观察日尚未结束。
select first_day as "首日", users as "新访客",
       d1_users as "次日人数", d1_pct as "次日留存率",
       d7_users as "第7天人数", d7_pct as "7日留存率",
       d30_users as "第30天人数", d30_pct as "30日留存率"
from book_analytics.retention
order by first_day desc;
