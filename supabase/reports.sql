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

-- 以下仅统计新版事件。每次浏览取累计时长和滚动进度的最大值，不能相加。
-- 未收到点击或停留快照的页面没有时长样本，单列样本数，避免误判为零秒。
select page as "页面", count(*) as "浏览次数", count(distinct visitor) as "访客数",
       sum(clicks) as "点击数", count(visible_ms) as "时长样本数",
       round(avg(visible_ms) / 1000, 2) as "平均可见秒数",
       round(avg(scroll_pct), 1) as "平均最远滚动百分比"
from book_analytics.page_views
where day >= (now() at time zone 'Asia/Shanghai')::date - 6
group by page order by count(*) desc, page;

-- 逐浏览器的当日行为，按首次显示页面的北京时间归属日期。
select visitor as "脱敏访客", count(distinct session_id) as "会话数", count(*) as "浏览次数",
       count(distinct page) as "不同页面数", sum(clicks) as "点击数",
       round(sum(visible_ms) / 1000.0, 2) as "累计可见秒数", max(scroll_pct) as "最远滚动百分比"
from book_analytics.page_views
where day = (now() at time zone 'Asia/Shanghai')::date
group by visitor order by sum(visible_ms) desc nulls last;

-- 最近 100 条明细。接收时间可能因网络重试而乱序，同一次浏览按 view_id 关联。
select received_at at time zone 'Asia/Shanghai' as "接收时间", visitor as "脱敏访客",
       session_id, view_id, page as "所在页", action as "操作", target_page as "站内目标",
       visible_ms as "累计可见毫秒", scroll_pct as "最远滚动百分比"
from book_analytics.events
order by day desc, received_at desc, event_id limit 100;
