# 小百科

一本可以在浏览器里动手试的图解百科。设计小百科有 7 章、42 节，智能体小百科有 8 章、48 节。两册共 15 章、90 节、152 个课内术语。独立的 Insight 术语图鉴另收 48 个概念，别名不重复计数。

- [设计小百科](./index.html#design) 从星星面包房的一张价目表出发，练习观察、设计和验证。
- [智能体小百科](./index.html#agents) 从天文社的一张借条出发，学习交代任务、使用工具、核对结果，最后带上任务卡，和小满一起编一期校园广播。
- [Insight](./index.html#insight) 从一个具体问题出发，查中英文名、别名或场景，试图解，再把一句可验证的要求带走。
- [全书目录](./index.html#chapters) 可以切换封面和小节列表。[知识索引](./index.html#index) 可以先选板块，再按章找词。点击搜索或用 Ctrl / ⌘ + K 检索课文和两个词表。

## Insight

| 领域 | 试一试 |
|---|---|
| [游戏设计](./index.html#insight?field=game) | [土狼时间](./index.html#insight/coyote-time) 和 [输入缓冲](./index.html#insight/input-buffering) 分别照顾跳晚和跳早。按键相差 100 毫秒和 110 毫秒，结果一样吗？ |
| [用户体验](./index.html#insight?field=ux) | 用 [乐观式界面](./index.html#insight/optimistic-ui) 收藏一本书，再分别送回失败和超时。什么时候要回滚，什么时候要先查结果？ |
| [交互设计](./index.html#insight?field=interaction) | 收起打印选项，改改入口名。比较 [渐进式披露](./index.html#insight/progressive-disclosure) 和 [信息气味](./index.html#insight/information-scent) 各自解决的问题。 |
| [计算机科学与逻辑](./index.html#insight?field=logic) | 在 [可线性化](./index.html#insight/linearizability) 里移动读写次序，再到 [空真](./index.html#insight/vacuously-true) 里看空名单的 `every` 和 `some`。 |

每个领域 12 个词。选中领域后再点一次可取消筛选。搜索框按回车打开第一项，Esc 清空。复制地址可以分享本次筛选或单个词条。词条里的「返回词表」会带回筛选和阅读位置。演示由读者手动推进，收藏、借阅和读写均为本地模拟，查词不改课程进度或存档。

## 网页访问统计

[正式站点](https://ui.czk.ai/)在页面显示后自动统计浏览、按钮点击和回访。浏览器保存一个有效期为 90 天的随机编号。可在页末「访问统计」中关闭，原先已关闭的选择继续生效。网站尊重浏览器的 GPC 和 DNT 隐私信号。搜索词、笔记、收藏清单和答案保留在本机。离线版不含统计模块。

维护者可查看[部署与安全说明](./supabase/README.md)，在 Supabase SQL Editor 运行[访问、点击和留存报表](./supabase/reports.sql)。公开网页没有报表读取权限。

## 离线阅读

下载 [小百科单文件版](./UI-UE-设计图鉴.html) 后，用支持 JavaScript 的现代浏览器打开。正文、图画、实验、答题和笔记都能断网使用。外部参考链接需要联网。部分手机文件预览器会关闭脚本。

离线文件保留原名 `UI-UE-设计图鉴.html`，第 1 至 15 章的地址和 `guide:v1` 存档键也保持不变。读过旧版的读者建议先在“我的收藏 → 笔记”导出一份 Markdown，再在原位置替换文件。记录只存在当前浏览器，移动或重命名文件、换设备、无痕浏览或清除站点数据都可能使记录不可见。

- 从首页开始可顺序读完全书，也可以到设计或智能体板块独立续读或随机翻一页。按“读完，下一节”才计入进度。设计篇末节可直接翻到 [智能体首节](./UI-UE-设计图鉴.html#8-1)。[Insight 词表](./UI-UE-设计图鉴.html#insight) 和全书搜索也可以离线使用。
- 每节先操作主图，再读正文和随文图，最后做小测、练习和笔记。实验的“重来”只恢复当前图例。
- [第 14 章第 6 节](./UI-UE-设计图鉴.html#14-6) 可制作任务卡。按“追加到本节笔记”后才进入笔记，清空草稿不会删除已有笔记。
- [第 15 章](./UI-UE-设计图鉴.html#15-1) 接着星星邮筒的故事。试着把口信改成短讯，核对通知，收到改址单后退稿重写。到[第三张桌](./UI-UE-设计图鉴.html#15-4)独立重算，再从采访中找出一句愿望。最后[试读并决定是否交稿](./UI-UE-设计图鉴.html#15-6)，展开“带走一张广播任务卡”可把示例追加到笔记。每节都能单独重来。
- 智能体实验使用虚构案例和可重复的本地规则，无需模型、账号、录音或外部接口。模拟费用、时间、分数与选择结果仅用于教学。各节的“参考资料与延伸阅读”可查相关资料。

## 设计小百科

| 章 | 核心问题 | 贯穿案例 |
|---|---|---|
| 01 [审美启蒙](./index.html#1-1) | 眼睛先看哪里，怎样把信息分组？ | 取餐票和价目表 |
| 02 [视觉设计基础](./index.html#2-1) | 字、颜色、布局、图像和动效怎样配合？ | 星星面包房 |
| 03 [交互与体验](./index.html#3-1) | 怎样走到目标，出错了怎样回来？ | 在图书馆预约取书 |
| 04 [大厂设计体系](./index.html#4-1) | 怎样从规范推导可验证的设计决定？ | Apple HIG、Material 3、Arco、Semi、Figma FPL |
| 05 [实战案例拆解](./index.html#5-1) | 同一项任务在桌面和手机上如何做？ | Airbnb、GitHub、Gmail，iOS 照片、时钟、邮件 |
| 06 [审美训练营](./index.html#6-1) | 怎样从观察别人的设计走到独立完成作品？ | 纸飞机剧场七天实操 |
| 07 [设计心理学](./index.html#7-1) | 为什么会漏看变化、接受默认选择，又记住某个瞬间？ | 星光天文馆的周六观星之旅 |

## 智能体小百科

| 章 | 核心问题 | 贯穿案例 |
|---|---|---|
| 08 认知篇 · [初识智能体](./index.html#8-1) | 怎样从回复追到真正的行动？ | 天文馆借镜、替换器材和核对回执 |
| 09 装备篇 · [助手的工具箱](./index.html#9-1) | 材料去了哪里，怎样衡量工具是否合用？ | 校园广播站的录音、设备、时间和预算 |
| 10 技法篇 · [把任务说清楚](./index.html#10-1) | 怎么让人能接手、能追问、能验收？ | 星星面包房的试吃通知与技能卡 |
| 11 系统篇 · [会接班的书站](./index.html#11-1) | 怎样让资料和工作在不同人之间接得上？ | 图书漂流站的检索、分工、交接与重复还书 |
| 12 进化篇 · [和助手一起进步](./index.html#12-1) | 一次错误怎样变成下次能检查的题目？ | 运动会路口的试走、回访与复测 |
| 13 哲思篇 · [谁来做决定](./index.html#13-1) | 谁能决定用途、表达、署名和收工时间？ | 班刊编辑室的采访、改稿与送印 |
| 14 彩蛋篇 · [星光游园会](./index.html#14-1) | 怎么把这些做法带进自己的生活？ | 果汁券、分镜、翻卡、验票、寻宝图和任务卡 |
| 15 实战篇 · [星星邮筒上广播](./index.html#15-1) | 怎样把一句口信变成经得起核对的午间短讯？ | 补盖通知、改址交接、计数表复核、采访引语和交稿决定 |

## 如何续写

在本项目中使用 [guide-chapter](skills/guide-chapter/SKILL.md) 新增章节。[AGENTS.md](./AGENTS.md) 列出了[写作查证](skills/guide-writing/SKILL.md)、[图解互动](skills/guide-lab/SKILL.md)和[验收打包](skills/guide-check/SKILL.md)的分工。可以参考[表单练习范例](skills/guide-chapter/assets/chapter.js)。

章号按 `index.html` 里 `<template id="book-sources">` 的注册顺序分配。追加章节时指定 `topic: 'design'` 或 `topic: 'agents'`，省略时沿用设计板块。智能体章节另可用 `part` 标记篇名。已发布的章节和小节只在末尾追加，保留对应的链接、书签、答题和笔记。书目表由作者补充，目录、筛选、进度和术语自动计算。

第 1、2 章在 `chapters/vision.js`，第 3 至 6 章分别在 `ux.js`、`systems.js`、`cases.js`、`practice.js`。前六章的随文图在 `chapters/plates*.js`，词条在 `glossary.js`，[封面与前六章题图说明](./assets/prompts.md) 可供查阅。第 7 章起每章一份脚本，内含正文、SVG、实验、测验、出处和词条。

[章节注册器](./chapters/catalog.js) 负责稳定编号和术语关联。智能体篇共用的图形、资料链接与控件在 [agent-lab.js](./chapters/agent-lab.js)，由阅读器在打开第一节智能体课时按需加载，离线构建时排在注册器之前。各节只在自己的 `mount(root)` 里绑定操作，切页即可从初始状态重试。

Insight 独立于章节注册器。编辑 [词条与来源](./insight/terms.js) 时保留已发布的 `id`，把别名写在 `aliases`，把场景检索词写在 `keys`。`see` 关联其他概念，`lesson` 指向课文，`connect` 用「课内术语」解释两者的联系。[图解](./insight/labs.js)、[阅读器与插画](./insight/reader.js) 和 [局部样式](./insight/style.css) 随首次查阅加载。演示时间和数量只用于教学。

## 验收和构建

使用 Node.js 22 或兼容版本。注册器和检查器会执行项目脚本，请先审阅外来代码。以已有 `chapters/forms.js` 新稿为例，登记一次即可。

```sh
node skills/guide-chapter/scripts/register.mjs chapters/forms.js
```

修改源码后按顺序运行以下命令。检查器确认章节结构、内部跳转、术语和图片大小，最后逐字节比对 `outline.js`、`search-text.js` 和单文件版。三个产物都由源稿生成，请勿直接修改。构建过程不安装依赖，不访问网络。

```sh
node skills/guide-check/scripts/check.mjs --source-only
node build.mjs
node skills/guide-check/scripts/check.mjs
```

[网页入口](./index.html) 先加载轻量目录，按屏宽选一张 WebP 封面，翻到正文才请求相应的章节。前六章按共用插图分组，第七章起每章单独加载。搜索先显示标题、篇名和中英文术语等匹配，随后按需获取全文索引。静态托管源码时保留 `assets/`、`chapters/`、`insight/`、`app.js`、`outline.js`、`search-text.js`、`style.css`、`labs.css` 和 `agents.css` 的相对位置。也可以单独托管构建后的 HTML。

用浏览器分别检查源码入口和断网打开的单文件，重点测试跨板块翻页、移动端菜单、实验重置、旧存档和笔记导出。按[验收指南](skills/guide-check/SKILL.md)核对慢速切章、图片失效、加载重试与正文搜索。

可选的[加载回归检查](./tests/loading.mjs)使用本机 Chrome 和 `playwright-core`。安装后运行 `node tests/loading.mjs`，脚本会拦截测试地址的请求，暂停样式、脚本与全文索引，核对翻页、失败重试、快速换节、键盘焦点、减少动态效果和断网阅读。阅读与上面的构建命令都不依赖浏览器测试工具。

同一环境可运行 `node tests/insight.mjs` 做 [Insight 回归检查](./tests/insight.mjs)，覆盖网页和断网单文件的名称与场景检索、深链接与返回、课文互链、键盘操作、旧存档、异常恢复和关键对照例。
