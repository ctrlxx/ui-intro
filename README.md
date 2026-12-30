# UI/UE 设计图鉴

## 阅读

在支持 JavaScript 的现代浏览器中打开 [UI-UE-设计图鉴.html](./UI-UE-设计图鉴.html)。文件已包含插图、正文、样式和互动程序。只有查阅外部参考资料时需要联网。手机上的文件预览器可能限制脚本，建议用浏览器打开网页。

- 第一次读可以顺着“开始阅读”进入星星面包房。每节先操作图解，再读解释，最后完成小测和练习。
- 点击“读完，下一节”会记录阅读完成状态。目录右上角可以切换章节封面和全部小节列表。
- 使用搜索按钮或 Ctrl / ⌘ + K 查找内容。知识索引按章筛选，词条可以直接跳到对应的实验。
- 在“我的收藏”中切换到“笔记”可导出 Markdown 文件。记录只存在当前浏览器。清除站点数据、使用无痕模式或移动本地文件都可能导致记录不可用。建议在换设备前导出笔记。

## 书目

| 章 | 核心问题 | 贯穿案例 |
|---|---|---|
| 01 审美启蒙 | 眼睛先看哪里，怎样把信息分组？ | 取餐票和价目表 |
| 02 视觉设计基础 | 字、颜色、布局、图像和动效怎样配合？ | 星星面包房 |
| 03 交互与体验 | 怎样走到目标，出错了怎样回来？ | 在图书馆预约取书 |
| 04 大厂设计体系 | 怎样从规范推导可验证的设计决定？ | Apple HIG、Material 3、Arco、Semi、Figma FPL |
| 05 实战案例拆解 | 同一项任务在桌面和手机上如何做？ | Airbnb、GitHub、Gmail，iOS 照片、时钟、邮件 |
| 06 审美训练营 | 怎样从观察别人的设计走到独立完成作品？ | 纸飞机剧场七天实操 |
| 07 [设计心理学](./index.html#7-1) | 为什么会漏看变化、接受默认选择，又记住某个瞬间？ | 星光天文馆的周六观星之旅 |

所有产品演示均为教学简图。价格、书目、计时和实验数据用于练习。真实产品的交互可能因平台和版本而异。各节的“参考资料与延伸阅读”可展开查阅。

## 如何续写这本书

在本项目中打开 Codex，可以直接说下面这句话。[AGENTS.md](./AGENTS.md) 会引导后续会话找到仓库内的技能。

> 请用 `guide-chapter` 给图鉴新增一章「表单设计」，从小学生报名参加运动会的故事讲起。保留原书的图解、互动、练习和查证要求，完成整章并更新离线版。

| 项目技能 | 能单独交给它的任务 |
| --- | --- |
| [guide-chapter](skills/guide-chapter/SKILL.md) | 整章续写、追加小节、接入目录和索引 |
| [guide-writing](skills/guide-writing/SKILL.md) | 把抽象规范讲清楚，查证案例、编写练习和小测 |
| [guide-lab](skills/guide-lab/SKILL.md) | 设计可操作的主图和随文 SVG 图，优化弱网图片，检查键盘与触屏操作 |
| [guide-check](skills/guide-check/SKILL.md) | 检查全书结构、图片大小和弱网阅读路径，核对网页索引与离线版 |

手工编辑时可参照[完整单节范例](skills/guide-chapter/assets/chapter.js)。它不在正式书目中。假设你已写好 `chapters/forms.js`，其中调用 `window.addChapter` 且 `key` 为 `forms`，在项目根目录运行以下命令。

```sh
node skills/guide-chapter/scripts/register.mjs chapters/forms.js
node build.mjs
node skills/guide-check/scripts/check.mjs
```

注册器只追加新章，重复运行不会重复添加。每章可以有不同节数。已发布的章、节顺序与书签和笔记关联，请在末尾追加。新章的术语与随文图跟正文一起维护，书目表由作者补充。检查器执行本地章节定义，请先审阅外来代码。

## 修改与发布

源文件入口为 [index.html](./index.html)，可直接打开。静态托管时保留 `assets/`、`chapters/`、`app.js`、`outline.js`、`search-text.js`、`style.css` 和 `labs.css` 的相对位置。也可以单独托管打包的 HTML。

网页先打开轻量目录，手机和桌面按屏宽选用一张 WebP 封面。前六章按共用插图分组加载，第七章起每章单独加载。搜索会先匹配小节标题、章名与术语，稍后按需获取全文索引。单文件版包含所有内容，适合下载后离线阅读。

第一、二章正文位于 `chapters/vision.js`，第三至六章依次是 `ux.js`、`systems.js`、`cases.js`、`practice.js`。前六章的随文插图位于 `chapters/plates*.js`。封面和前六章题图使用内置 image_gen 生成，[提示词与文件对应关系](./assets/prompts.md) 可供查阅。

第七章的正文、互动、SVG 题图和随文图、术语均在 [chapters/psychology.js](./chapters/psychology.js) 中。用单文件版阅读时，可直接[跳到第七章](./UI-UE-设计图鉴.html#7-1)。

修改源文件后运行 `node build.mjs` 更新 `outline.js`、`search-text.js` 和单文件版，再运行 `node skills/guide-check/scripts/check.mjs` 检查生成结果与图片大小。三个产物都由源稿生成，请勿直接修改。构建会执行本地书稿，只使用可信来源。生成过程不安装依赖，不会联网。
