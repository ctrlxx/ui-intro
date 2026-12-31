# 小百科的访问统计

正式站点在页面成功显示时自动上报，通过 `book-event` Edge Function 调用仅限后台执行的写入函数。私有 `book_analytics` 表分别保存每天的访客计数和页面操作汇总，两张表之间没有逐次事件关联。前端不使用 Supabase 客户端密钥。

## 部署与更新

生产项目为 `mvaygfgcovvmbymdwxns`。对应的网页配置是 `index.html` 中的 `bookAnalyticsRef`。更新前核对项目编号，部署脚本会拒绝把已配置的网页切到其他项目。若为独立的副本部署，先清空副本中的编号，再修改允许的站点来源。

1. 为小百科选一个有权限管理的 Supabase 项目，优先使用独立项目。在 Dashboard 核对所属组织、区域和费用，记下 20 位 Project Ref。使用默认的 Data API 和 `public` schema，保持 `book_analytics` 不对外暴露。数据库需支持 PostgreSQL 15 以上及 Supabase Cron。
2. 用 Node.js 22 在仓库根目录登录并预览。令牌只在自己的终端和官方登录页处理。把下面的示例编号换成目标项目编号。

```sh
npx --yes supabase@3.8.0 login
node supabase/deploy.mjs abcdefghijklmnopqrst
```

3. 核对预览中的目标与待执行迁移。本仓库的首次迁移是 `20261231065410_book_analytics.sql`，已在生产项目执行。已有数据库出现无关迁移或同名函数时，先核对其归属。不要重置远端库或覆盖其他应用。确认后执行部署并复查变动。

```sh
node supabase/deploy.mjs abcdefghijklmnopqrst --apply
git diff -- index.html
```

脚本固定使用 Supabase CLI 3.8.0，也可用 `SUPABASE_BIN` 指向本机同版本 CLI。它先预览再推送迁移，不修改 Vault、函数密钥或其他应用配置。单独部署 `book-event` 后，脚本用空对象确认服务拒绝无效事件，不添加测试访客。检查通过才把公开 Project Ref 填入本地 `index.html`。若部署中途失败，已完成的后端步骤可能保留，排除问题后可重跑。

函数从 [Edge Runtime](https://supabase.com/docs/guides/functions/secrets) 读取 `SUPABASE_SECRET_KEYS` 的 `default`，通过 HKDF-SHA-256 按项目和用途派生不可导出的 HMAC 密钥。独立配置的 `BOOK_ANALYTICS_KEY` 优先，必须是 32 字节随机数的小写十六进制文本。仅有旧版 `service_role` 的项目必须配置独立密钥。无有效配置时函数返回 503。

4. 按仓库流程审核网页变动。线上需要一同托管 `analytics.js`。不把密钥写入网页、仓库、PR 或聊天。发布前用本地测试验证写入。正式 HTTPS 站点默认自动统计，浏览器网络面板中首个可见页面应发送一次 POST，成功时返回 204。线上验证时可拦截统计请求，避免测试操作计入真实流量。
5. 紧急停用时可以在 Supabase 停用该函数，随后把 `index.html` 的 `bookAnalyticsRef` 改回空字符串并发布。停用前端不会删除历史统计。密钥意外泄露时立即轮换。更换派生所用的默认服务端密钥，或新增、更换、移除独立统计密钥，都会让已有浏览器重新计入新访客。解读留存时需标明变更日期。

网站限定来源为 `https://ui.czk.ai`。镜像、HTTP、嵌入页面和离线文件不会发起统计。更换域名时应同步修改前端、函数、部署探测与测试。不建议让 HTTP 继续承载阅读服务。切换到强制 HTTPS 前，先提醒旧 HTTP 读者导出笔记并保留进度，因为[浏览器按协议隔离本地存储](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)。

## 查看报表

在 Dashboard 的 SQL Editor 以项目管理员身份分段运行 [reports.sql](./reports.sql)，不要为统计表开通公共读取。页面的操作计数可用来定位常用入口。三个例子分别统计今天的流量、过去一周的操作和首访批次。

```sql
select * from book_analytics.daily where day = (now() at time zone 'Asia/Shanghai')::date;
select page, action, sum(hits) from book_analytics.totals
where day >= (now() at time zone 'Asia/Shanghai')::date - 6 group by page, action order by 3 desc;
select * from book_analytics.retention order by first_day desc;
```

- **访客**按浏览器的随机编号去重。首次显示可统计的页面时自动生成编号，沿用旧版的有效编号。编号有效期为 90 天，到期后在下次活动时自动更换。清除站点存储、更换设备或重新开启统计也可能产生新的访客。
- **关闭统计**可在页末「访问统计」中操作。关闭标记会替换本机编号，同站其他标签页也会停止上报。旧版的「不允许」继续生效。浏览器启用 GPC 或 DNT、本地存储不可用时不上报。清除站点存储会同时清除关闭选择。
- **统计口径**自 2026 年 12 月 31 日的自动统计版本上线起，首次访问无需点击确认。此前仅统计主动允许的浏览器。比较变更前后的访问量和留存时，需要考虑覆盖范围的变化。未上报的历史访问无法补录。
- **浏览与点击**按服务器收到事件时的北京时间计算。一次成功显示的可见页面计一次 PV，刷新重新计数。每日有浏览或有效点击的浏览器计入 UV。首个活动日算新增，其他活动日算回访。没有事件的日期不产生报表行。丢包、拦截和限流可能导致少计。
- **页面与操作**的 `page` 为操作发生页。小节用 `1-1` 等编号，Insight 用已出版的词条 ID，收藏和笔记页统一记为 `library`。`view` 表示浏览。点击仅覆盖选定控件，例如 `nav_design` 打开设计、`start` 开始或续读、`finish` 读完、`search_result` 选择搜索结果、`experiment` 操作实验、`quiz` 点击答题选项。不会上传答案、搜索词、自由文本、URL 或本地学习存档。
- **留存**按首次活动日分组。第 N 天留存率 = 在首日后恰好第 N 个自然日活动的浏览器数 ÷ 首日新增数 × 100%。观察日结束前显示 NULL，结束后无人回访显示 0。小数保留两位。首访日为 1 月 1 日时，D7 观察 1 月 8 日，1 月 9 日才出值。

## 安全边界

- `book-event` 是唯一允许匿名请求的统计入口，单独设置 `verify_jwt = false`。检查精确来源、请求方法、JSON 类型、512 字节上限、UUID 和固定页面与操作名。只向固定 RPC 转发四个字段。随机访客编号在 Edge Function 中经 HMAC-SHA-256 转换，原编号不入表。应用不记录 IP、User-Agent 或请求正文。托管服务仍会处理必要的网络元数据，平台日志与备份另按项目设置管理。
- 所有表启用 RLS。私有 schema 与函数显式撤销默认权限，`anon` 和 `authenticated` 无直接读写权限。报表视图按调用者权限运行。仅后台可以执行受限写入函数。不要向前端提供 `service_role`、`sb_secret_` 密钥或数据库连接串。
- 公开入口无法验证点击一定来自人。来源检查限制浏览器跨站调用，脚本仍可能伪造请求。数据库按固定窗口限制单编号每分钟 60 次、全站每分钟 600 次、每天 30,000 次。返回 429 时前端不重试。计数包括通过前置检查的重复请求。异常流量仍可能消耗函数配额，需关注项目用量。
- 页面统计、每日活跃记录保留含今天的最近 90 天。去重编号保留今天和昨天，限流窗口超过 24 小时后清理。Supabase Cron 默认 UTC 下每天北京时间 00:05 运行 `book-analytics-purge`，在 Dashboard 的 Cron 历史里检查结果。前端仅对网络错误和 5xx 重试一次，使用相同事件编号。
- 新增章节、词条或操作时，同时检查网页映射、Edge 白名单与数据库约束。更新已部署数据库时新建迁移，保留历史迁移不变。

## 本地验证

```sh
node --test tests/book-event.mjs
node tests/analytics.mjs
```

浏览器测试与现有测试共用本机 Chrome 和 `playwright-core`，拦截所有站点请求，不接触线上统计。测试数据库使用独立本地 Supabase 实例，运行 `npx --yes supabase@3.8.0 test db`。只在隔离的本地测试库运行 [pgTAP 样本](./tests/analytics.sql)，它在事务中重建测试数据并回滚。不要向生产项目执行测试脚本。

参考 [Supabase 数据 API 权限](https://supabase.com/docs/guides/api/securing-your-api)、[函数密钥](https://supabase.com/docs/guides/functions/secrets)和 [Cron](https://supabase.com/docs/guides/cron)。
