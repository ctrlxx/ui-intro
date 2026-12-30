// Six small, local teaching models. The only dynamic HTML below uses fixed sample data.
(() => {
  const css = document.createElement('style')
  css.textContent = `
    .case-board {
      --ink: #20201e;
      --faint: #e3e3de;
      color: var(--ink);
      background-color: var(--paper);
      background-image: radial-gradient(#39342e15 1px, transparent 1.3px);
      background-size: 12px 12px;
      padding: clamp(12px, 3vw, 25px) clamp(10px, 3vw, 25px) clamp(19px, 4vw, 35px);
      border-radius: 18px;
      font-size: 14px;
      letter-spacing: normal;
      line-height: 1.5;
      text-align: left;
      container-type: inline-size;
    }
    .case-board [hidden] {display:none!important}
    .case-board svg {display:block; flex-shrink:0}
    .case-board button {min-height:44px; font:inherit; font-size:14px; font-weight:650; line-height:1.4; padding:7px 12px; border:0; border-radius:10px; text-align:center; color:inherit; background:none; cursor:pointer}
    .case-board button:disabled {cursor:default}
    .case-board :is(button,input,select):focus-visible {outline:3px solid #326eea; outline-offset:2px; box-shadow:0 0 0 2px white; z-index:2}
    .case-board button:active {opacity:.75}
    .case-board button.case-primary {color:white; background:var(--ink); border-radius:24px; padding-inline:20px}
    .case-head, .case-row {display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap}
    .case-head {margin-bottom:18px; font-size:12px; color:#47463f; font-weight:600}
    .case-head > span {display:flex; align-items:center; gap:7px; letter-spacing:.03em}
    .case-scene {color:var(--ink); background:white; width:100%; margin:0 auto; max-width:610px; border:1.8px solid var(--ink); border-radius:17px; box-shadow:3px 4px 0 var(--ink); padding:17px}
    .case-phone {max-width:369px; border-radius:30px; border-width:4px; padding:14px 16px 18px; box-shadow:2px 3px 0 #20201e4d}
    .case-phone:before {content:""; display:block; height:6px; width:62px; margin:0 auto 15px; border-radius:5px; background:currentColor; opacity:.8}
    .case-title {font-size:18px; font-weight:750; line-height:1.4}
    .case-small {font-size:13px; color:#575753}
    .case-filters {display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin:14px 0}
    .case-filters button {background:#fff; border:1px solid #d8d7d2; border-radius:22px; padding:6px 10px; min-width:66px}
    .case-filters button[aria-pressed=true] {background:var(--ink); border-color:var(--ink); color:#fff}
    .case-filters button[aria-pressed=true]::before {content:"✓ "; font-weight:800}
    .case-stay .case-filters button {min-width:94px}
    .case-stay .case-filters button:last-child {min-width:106px}
    .case-lookup .case-filters button {min-width:74px}
    .case-homes {display:grid; grid-template-columns:1fr 1.12fr; gap:12px; align-items:stretch}
    .case-map {position:relative; border-radius:12px; overflow:hidden; min-height:195px; background:#f5efdb}
    .case-map > svg {position:absolute; inset:0; width:100%; height:100%}
    .case-map button {position:absolute; transform:translate(-50%,-50%); background:#fff; border:1.5px solid var(--ink); border-radius:24px; padding:6px 10px; box-shadow:0 2px 2px #0002; font-size:14px}
    .case-map button[aria-pressed=true] {background:var(--ink); color:white; box-shadow:0 0 0 3px #fff}
    .case-homes-list {display:flex; flex-direction:column; gap:6px; justify-content:center}
    .case-homes-list button {display:flex; width:100%; align-items:center; gap:10px; text-align:left; padding:7px; border:1.6px solid transparent}
    .case-homes-list button[aria-pressed=true] {background:#fff3e9; border-color:var(--ink)}
    .case-homes-list svg {width:49px; height:45px; border-radius:7px; flex-shrink:0}
    .case-homes-list .case-small {display:block; font-size:12px; font-weight:450; margin-top:3px}
    .case-lookup {max-width:485px}
    .case-search {border:1.5px solid var(--ink); padding:0 9px; gap:7px; display:flex; align-items:center; margin:12px auto; border-radius:11px; background:#fff; color:var(--ink)}
    .case-search input {min-width:0; flex:1; padding:0; border:0; min-height:44px; font:inherit; font-size:16px; color:var(--ink); background:transparent}
    .case-issues {min-height:131px; display:grid; align-content:start}
    .case-issues > button {display:flex; align-items:center; gap:9px; text-align:left; padding:10px; font-weight:500}
    .case-issues > button[aria-selected=true] {background:#e9e4fe; box-shadow:inset 3px 0 0 #6746bd}
    .case-issues > button .case-small {margin-left:auto}
    .case-feedback {border-top:1px solid var(--faint); padding-top:12px; margin-top:10px; font-size:13px; color:#504e56}
    .case-mail {max-width:465px}
    .case-envelope {width:90px; margin-left:auto}
    .case-compose {padding-block:16px; margin-block:10px; border-block:1px solid var(--faint); line-height:2.2; font-size:16px}
    .case-compose select {color:var(--ink); background:#fff1b8; font:inherit; font-weight:700; min-height:44px; padding:4px; border-radius:7px; border:1px solid #cac3a1; vertical-align:middle}
    .case-compose select:disabled {background:#efefec; opacity:1}
    .case-mail .case-mail-status button.case-primary {background:#2455bd}
    .case-mail .case-mail-status button.case-undo {background:#ffda71; color:var(--ink)}
    .case-mail-status {margin-top:15px; display:grid; grid-template-columns:1fr auto; gap:10px; align-items:center; border-radius:8px}
    .case-mail-status.case-sent {padding:10px; background:var(--ink); color:white}
    .case-mail-status button {min-width:84px}
    .case-photo {position:relative; color:white; background:#212123}
    .case-photo .case-image {position:relative; width:100%; padding:0; margin:14px 0; overflow:hidden; border-radius:13px; display:block}
    .case-image svg {width:100%; height:auto}
    .case-image span {position:absolute; top:8px; left:8px; color:white; background:#20201ecc; padding:4px 8px; border-radius:7px; font-size:13px}
    .case-photo .case-small {color:#dfded9}
    .case-photo input {display:block; width:100%; height:44px; accent-color:#ffcf4e; margin:0; cursor:pointer}
    .case-photo .case-row button {background:#414145; border-radius:22px; flex:1}
    .case-photo .case-row button:last-child {background:#ffcf4e; color:var(--ink)}
    .case-photo .case-row button:disabled {background:#323236; color:#aaa}
    .case-timer {display:grid; grid-template-columns:57px 1fr auto; gap:12px; align-items:center; padding-block:20px; border-block-start:1px solid var(--faint)}
    .case-timer svg {width:100%; aspect-ratio:1}
    .case-clock-bar {display:flex; justify-content:space-between; align-items:center; gap:6px; margin:0 0 8px}
    .case-clock-bar button {color:#46453e; text-decoration:underline; text-underline-offset:3px}
    .case-timer button {background:#d3f3dd; color:#1b5a34; min-width:58px; border-radius:30px}
    .case-timer button.case-running {background:#ffedc7; color:#85431a}
    .case-time {font-size:32px; font-variant-numeric:tabular-nums; line-height:1.2; margin-top:3px}
    .case-timer .case-small {color:#484841}
    .case-letter {border:1px solid #e2e2e2; padding:13px; border-radius:12px; margin-top:10px; font-size:16px; line-height:1.45; background:#fff; overflow-wrap:anywhere}
    .case-letter .case-from {display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:.4em}
    .case-letter .case-from span {font-size:.88em; color:#62625b; font-variant-numeric:tabular-nums; margin-left:auto}
    .case-letter .case-from svg {width:1.7em; min-width:28px}
    .case-letter .case-body {margin-top:.55em; padding-top:.55em; border-top:1px solid #dedede}
    .case-letter.case-stack .case-from {align-items:flex-start; flex-direction:column}
    .case-letter.case-stack .case-from span {margin:0}
    .case-letter.case-crop .case-from {flex-wrap:nowrap}
    .case-letter.case-crop .case-from b, .case-letter.case-crop .case-subject, .case-letter.case-crop .case-body {overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
    .case-access .case-filters {margin-top:9px}
    .case-access .case-filters button {flex:1}
    .case-access label {display:flex; align-items:center; gap:8px; min-height:44px; cursor:pointer}
    .case-access input {width:20px; height:20px; accent-color:var(--ink)}
    @container (max-width:490px) {
      .case-homes {grid-template-columns:1fr}
      .case-map {grid-row:1; min-height:170px}
      .case-scene:not(.case-phone) {padding:12px}
      .case-stay .case-filters {display:grid; grid-template-columns:1fr 1fr 1.14fr}
      .case-stay .case-filters button, .case-stay .case-filters button:last-child {min-width:0; padding-inline:2px}
    }
    @container (max-width:342px) {
      .case-filters {gap:4px}
      .case-filters button {min-width:0; padding-inline:7px; font-size:13px}
      .case-phone {padding:12px}
      .case-timer {gap:7px; grid-template-columns:45px 1fr auto}
      .case-time {font-size:26px}
      .case-envelope {width:64px}
    }
  `
  document.head.appendChild(css)

  const icon = (path, width = 20) => `<svg aria-hidden="true" width="${width}" height="${width}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`
  const screen = icon('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10M2 8h20"/>')
  const phone = icon('<rect x="5" y="1" width="14" height="22" rx="3"/><path d="M10 19h4"/>')
  const frame = (device, name, color, type, content) => `
    <div class="case-board" style="--paper:${color}">
      <div class="case-head"><span>${device === 'iOS' ? phone : screen}${device} · ${name}</span>教学简图</div>
      <div class="case-scene ${device === 'iOS' ? 'case-phone' : ''} ${type}">${content}</div>
    </div>`
  const toggle = (name, selected = false) => `<button type="button" aria-pressed="${selected}">${name}</button>`
  const setToggle = (button, value) => button.setAttribute('aria-pressed', String(value))

  const homes = [
    {name:'松林屋', cost:280, features:'有厨房', paint:'#f89a5e', x:25, y:27},
    {name:'小白楼', cost:360, features:'可带宠物', paint:'#bdb3f0', x:47, y:76},
    {name:'港口家', cost:520, features:'有厨房 · 可带宠物', paint:'#f8db64', x:77, y:37}
  ]
  const house = (color, i) => `<svg aria-hidden="true" viewBox="0 0 50 46">
    <rect width="50" height="46" fill="#d4edfb"/><circle cx="39" cy="10" r="5" fill="#ffcb46"/>
    <path fill="#88cdb1" d="M0 27Q29 18 50 28V46H0Z"/>
    <g fill="${color}" stroke="#262621" stroke-width="1.3" stroke-linejoin="round" transform="translate(0 ${i === 1 ? -4 : 0})">
      <path fill="#fff9eb" d="M11 20h27v${i === 1 ? 21 : 17}H11Z"/>
      <path d="M7 21L${i === 0 ? 24 : 16} 8h${i === 0 ? 0 : 15}L42 21Z"/>
      <path d="M15 26h7v6h-7Z M26 26h7v${i === 1 ? 15 : 11}h-7Z"/>
    </g></svg>`
  const islandMap = `<svg aria-hidden="true" viewBox="0 0 300 208" preserveAspectRatio="none">
    <rect width="300" height="208" fill="#f5efd9"/>
    <path d="M0 0h171Q167 62 104 62T0 124ZM98 208q27-33 113-29l-13 29Z" fill="#bdddba"/>
    <path d="M38 0q77 117 171 161M0 178Q117 65 261 46M192 0Q133 66 106 208" stroke="#fff" stroke-width="10" fill="none"/>
    <path d="M0 91l185 108M107 0q33 46 141 117M0 153L212 0M143 209l61-144L300 8" stroke="#fff" stroke-width="4" fill="none"/>
    <path d="M292 0Q272 38 270 83t-52 56Q169 167 186 208H300V0" fill="#9ed8f6" stroke="#ecd9a4" stroke-width="5"/>
    <path d="m203 146 35 36m-12-3 13-13" stroke="#997353" stroke-width="6" fill="none"/>
    <path d="M253 142q4 4 8 0t8 0m-10 28q4 4 8 0t8 0m-75 21q4 4 8 0t8 0" fill="none" stroke="#fff" stroke-width="2.6"/>
    <path d="M24 118h27m-20 16h33m78-110h28" stroke="#dad3b6" stroke-width="7" stroke-linecap="round"/>
    <g fill="#478b63"><path d="m15 28 7-16 7 16Zm19 13 7-16 7 16Zm-22 8 7-16 7 16Zm86-20 6-13 6 13Z"/></g>
    </svg>`

  const stay = {
    title: 'Web · Airbnb 的筛选与地图',
    intro: '自然社要办一次海岛观察日。你找到了三间好看的小屋，可大家要自己做饭，还想带小狗。先看价钱、位置，还是照片？',
    figure: frame('Web', 'Airbnb', '#dff1e5', 'case-stay', `
      <div class="case-row"><div class="case-title">海风岛 · 1 晚</div><div class="case-small" role="status">3 间符合条件</div></div>
      <div class="case-filters" role="group" aria-label="房源筛选条件">${toggle('≤ ¥400')}${toggle('有厨房')}${toggle('可带宠物')}</div>
      <div class="case-homes">
        <div class="case-homes-list">${homes.map((h, i) => `
          <button type="button" data-stay="${i}" aria-pressed="${!i}">${house(h.paint, i)}
            <span>${h.name} · ¥${h.cost}<span class="case-small">${h.features}</span></span>
          </button>`).join('')}
          <div class="case-empty" hidden>没有同时符合三项的小屋。<br>去掉预算上限可找到 1 间。<br><button type="button" class="case-primary" style="margin-top:12px">去掉预算上限</button></div>
        </div>
        <div class="case-map">${islandMap}${homes.map((h, i) => `
          <button type="button" aria-label="在地图上选择${h.name}，${h.cost} 元" style="left:${h.x}%;top:${h.y}%" data-stay="${i}" aria-pressed="${!i}">¥${h.cost}</button>`).join('')}
        </div>
      </div>`),
    caption: '点价格，找出码头边的小屋。再依次选中三个条件，看看怎样只放宽一项。房源和价格均为虚构。',
    sections: [
      ['一张清单，两个问题', 'Airbnb 让旅客先给出地点、日期和人数，再用价格、设施等条件缩小范围，还能在地图上查看位置。试想把三处地址写成街道和门牌号。你知道哪间靠近码头吗？地图用距离和方向回答这个问题。反过来，光看地图，很难比较哪间能做饭。清单把相同的字段排在一起，方便逐行比较。'],
      ['为什么点一下，两边都要变', '在简图里，点右上角的 520 元，左边的港口家也会出现边框。这叫<strong>联动</strong>。想象有一根看不见的线，连着同一间屋子的两张名片。线头要系在房子的编号上。如果只看价格，隔壁两家同价就会认错。窄屏把地图放到上方，手指点选也能对照，没用到鼠标悬停。'],
      ['零个结果也能帮人做决定', '厨房和宠物同时选中，只剩港口家。再加 400 元上限，连它也消失了。此时直接清空所有勾选，会把你已经想好的要求一起扔掉。简图让你只松开预算这一项。若预算绝不能变，还可以自己取消厨房条件。<strong>哪一项能让步，交给旅客判断。</strong>'],
      ['把事实和改造分开', '真实平台上的地图和列表可能显示不同的房源。这里用固定的三间小屋和严格筛选来演示，双向选中与取消单个条件是练习方案。换成真实大地图，还得处理标记重叠、房源太多和价格口径不一的问题。额外推荐应明确标出哪项不符。'],
      ['怎样知道它有用', '让两组同学分别使用清单版、清单加地图版，同样要找出能带狗且靠近码头的小屋。记录选对的人数和耗时。若地图版更快却常常漏看宠物条件，先把已选条件留在视线内，再测一次。']
    ],
    task: '把任务换成找图书馆。画一张能筛“周日开门”和“有儿童区”的地图。写一句没搜到结果时的提示，并说明点完后会保留什么。',
    quiz: {
      q:'两间房都卖 360 元。点中地图上一间，怎样确保清单选对？',
      options:['选择清单中第一间 360 元的房','用这间房独有的编号找到对应行','在地图和清单里都按价格排序'],
      answer:1,
      why:'价格会变，也可能重复。用同一间房独有的编号连接两处显示，排序或筛选后也能认出它。'
    },
    sources:[['Airbnb 帮助中心 · 使用搜索筛选条件','https://www.airbnb.cn/help/article/479'],['Airbnb 帮助中心 · 搜索结果是如何生成的','https://www.airbnb.cn/help/article/39']],
    mount(root) {
      const filters = [...root.querySelectorAll('.case-filters button')]
      const rooms = [...root.querySelectorAll('[data-stay]')]
      let selected = 0
      function update() {
        const [budget, kitchen, pets] = filters.map(b => b.getAttribute('aria-pressed') === 'true')
        const ids = homes.map((_, i) => i).filter(i => (!budget || homes[i].cost <= 400)
          && (!kitchen || homes[i].features.includes('厨房')) && (!pets || homes[i].features.includes('宠物')))
        if (!ids.includes(selected)) selected = ids[0]
        rooms.forEach(b => {
          b.hidden = !ids.includes(+b.dataset.stay)
          setToggle(b, selected === +b.dataset.stay)
        })
        root.querySelector('[role=status]').textContent = ids.length + ' 间符合条件'
        root.querySelector('.case-empty').hidden = !!ids.length
      }
      rooms.forEach(b => b.onclick = () => { selected = +b.dataset.stay; update() })
      filters.forEach(b => b.onclick = () => { setToggle(b, b.getAttribute('aria-pressed') !== 'true'); update() })
      root.querySelector('.case-empty button').onclick = () => { filters[0].click(); filters[0].focus() }
    }
  }

  const repoNames = ['校报', '图册']
  const issues = [
    [
      [12, '封面缺了日期', '给校报头版补上 6 月 8 日。'],
      [23, '核对集合时间', '请社长核对发给家长的通知。'],
      [35, '补上作者署名', '最后一页还缺摄影师的名字。']
    ], [
      [12, '封面照片太暗', '调亮灯塔的照片，保留云的层次。'],
      [16, '封面标题挡住了海鸟', '把标题往下挪一行。'],
      [27, '快门时间记录错误', '请检查第三页相机参数。']
    ]
  ]
  const palette = {
    title:'Web · GitHub 的命令面板',
    intro:'海岛观察日要做一本校报和一本图册。队友让你“去看看封面的问题”。两边都有封面，你会先去哪里找？',
    figure:frame('Web', 'GitHub', '#eae7fd', 'case-lookup', `
      <div class="case-row"><div class="case-title">搜索问题</div>${icon('<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 9h.1m3 0h.1m3.8 0h.1m3.8 0h.1m3 0h.1M5 12h.1m3 0h.1m3.8 0h.1m3.8 0h.1m3 0h.1M8 15h8"/>',30)}</div>
      <div class="case-filters" role="group" aria-label="搜索的仓库"><span class="case-small">在这里找</span>${toggle('校报',true)}${toggle('图册')}</div>
      <div class="case-search">${icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')}
        <input role="combobox" aria-label="按标题或编号搜索问题" aria-controls="case-results" aria-expanded="true" aria-autocomplete="list" type="search" placeholder="搜封面、时间或编号" autocomplete="off" value="封面">
      </div>
      <div id="case-results" class="case-issues" role="listbox" aria-label="匹配的问题"></div>
      <div class="case-feedback" role="status">切换到图册，看看还有几条。</div>`),
    caption:'保留“封面”，只换仓库。点进搜索框，用 ↑ ↓ 选择，再按回车，也可以直接点一行查看。试试输入“时间”或“12”。',
    sections:[
      ['先认认这个抽屉', 'GitHub 是很多人一起做项目的地方。每个项目可以有自己的<strong>仓库</strong>，像一只带名字的抽屉。大家还可以把待办事项写成一张张有编号的便签，叫作 Issue。校报的第 12 张和图册的第 12 张，完全可能是两件事。'],
      ['把“在哪儿找”摆在“找什么”旁边', 'GitHub 网页的命令面板能导航、搜索、执行操作。按默认快捷键 Ctrl + K，Mac 上用 ⌘ + K，面板会显示当前位置，并据此提供建议。可以改动路径来换搜索范围。想找问题和拉取请求，还能用 # 缩小类型。简图把切换范围改画成两个按钮，只练习查找问题。'],
      ['为什么不把所有抽屉倒在一起', '把图册放在前面，能让正在做图册的人少看些无关建议。代价是<strong>范围太窄时，人容易把“这个抽屉里没有”理解成“全世界都没有”</strong>。输入“署名”，在两边切换。空结果里写明在哪里找过、还有哪里可以去，比一句“没找到”更能帮忙。换范围时要留住刚输入的词。'],
      ['给键盘和手指各留一条路', '在电脑上，手已经放在字母键旁。输入、上下移动高亮、回车打开，能连成一次动作。高亮告诉你“接下来会选谁”，回车才真正打开。输入中文时，回车还可能是在选汉字，所以要等输入法选字结束。看不见快捷键的新手和触屏读者，也应能点开建议。'],
      ['测出走错抽屉的人', '请一位刚加入社团的同学找到“图册封面太暗”的便签。分别试试显示和隐藏范围的版本，记录第一次打开的便签是否正确，再问“刚才查了哪里”。若他能很快打开错误的第 12 张，节省的时间没有帮他完成任务。']
    ],
    task:'画一个学校图书搜索框。让“本班书架”搜不到书的人，只点一次就用同一个书名去“全校图书馆”找。写出切换前后的提示。',
    quiz:{q:'校报搜不到“快门”，怎样让同学知道下一步？', options:['提示“校报里没有，试试在图册中搜索”，保留关键词','把输入框清空，鼓励再试一次','悄悄切换到图册，只显示结果'],answer:0,why:'告诉他这一次查了哪里，把能换的范围摆出来。悄悄扩大范围可能让他点进同名但不相关的事项。'},
    sources:[['GitHub Docs · GitHub 命令面板','https://docs.github.com/zh/get-started/accessibility/github-command-palette']],
    mount(root) {
      const scope = [...root.querySelectorAll('.case-filters button')]
      const input = root.querySelector('.case-search input')
      const list = root.querySelector('.case-issues')
      const status = root.querySelector('.case-feedback')
      let repo = 0, active = 0, matches = []
      function highlight() {
        Array.from(list.children).forEach((el, i) => el.setAttribute('aria-selected', String(i === active)))
        if (matches.length) input.setAttribute('aria-activedescendant', 'case-hit-' + active)
        else input.removeAttribute('aria-activedescendant')
      }
      function openIssue(index) {
        active = index
        highlight()
        const [id, title, body] = matches[index]
        status.textContent = `已打开 · ${repoNames[repo]} #${id}「${title}」 · ${body}`
      }
      function render() {
        const word = input.value.trim().replace(/^#/, '')
        matches = issues[repo].filter(([id, title]) => title.includes(word) || String(id).includes(word))
        list.innerHTML = matches.map(([id, title], i) =>
          `<button role="option" type="button" id="case-hit-${i}" tabindex="-1">
            ${icon('<circle cx="12" cy="12" r="9" stroke="#246b47"/><circle fill="#246b47" stroke="none" cx="12" cy="12" r="3"/>',18)}
            ${title}<span class="case-small">#${id}</span></button>`).join('')
        active = 0
        highlight()
        Array.from(list.children).forEach((el, i) => el.onclick = () => openIssue(i))
        status.textContent = matches.length
          ? `${repoNames[repo]} · ${matches.length} 条问题，点选或按回车查看。`
          : `${repoNames[repo]}里没有匹配的问题。试试切到${repoNames[1 - repo]}，或换个词。`
      }
      scope.forEach((b, i) => b.onclick = () => {
        repo = i
        scope.forEach((el, j) => setToggle(el, j === repo))
        render()
      })
      input.oninput = render
      input.onkeydown = e => {
        if (e.isComposing || e.keyCode === 229 || !matches.length) return
        if (['ArrowDown', 'ArrowUp','Enter'].includes(e.key)) {
          e.preventDefault()
          e.stopPropagation()
          if (e.key === 'Enter') openIssue(active)
          else {
            active = (active + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length
            highlight()
          }
        }
      }
      render()
    }
  }

  const mail = {
    title:'Web · Gmail 的撤销发送',
    intro:'集合时间改成了九点。手指刚点下“发送”，你才想起通知里写着八点。接下来的几秒，界面能帮你做什么？',
    figure:frame('Web','Gmail','#ffedc8','case-mail',`
      <div class="case-row">
        <div><div class="case-title">海岛集合通知</div><div class="case-small" style="margin-top:5px">发给　自然社全员</div></div>
        <svg aria-hidden="true" class="case-envelope" viewBox="0 0 100 72" fill="none" stroke="#20201e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
          <path d="M5 34h14M2 44h9m-1 10h9m57-43 1-8m7 11 5-8m1 15 7-3"/>
          <g transform="rotate(-10 53 40)"><rect x="21" y="18" width="66" height="45" rx="4" fill="#ff996e"/><path d="m22 61 32-28 32 28" fill="#ffbe8b"/><path d="m22 20 33 27 31-27" fill="#fff4e8"/></g>
        </svg>
      </div>
      <div class="case-compose">
        周六上午 <select aria-label="集合时间"><option>8:00</option><option>9:00</option></select>，<br>我们在码头见！
      </div>
      <div class="case-mail-status">
        <div><span role="status">仅作练习，不会发出邮件。</span><span class="case-seconds" aria-hidden="true"></span></div>
        <button class="case-primary" type="button">模拟发送</button>
      </div>`),
    caption:'先发送，再在 10 秒内撤销。把时间改到 9:00 后重发。倒计时是为了看清时限而添加的教学标记。',
    sections:[
      ['给后悔留一道小门', 'Gmail 网页上点发送，左下方会短暂出现邮件状态和“撤销”入口。电脑端可以把取消发送的时限设为 5、10、20 或 30 秒。想象把信放上邮递员的推车，车还没走时，你能把信取回来。一旦错过时限，这个按钮就帮不上忙了。它不能去收件人的邮箱取信。'],
      ['画出三个时刻', '<strong>写信时</strong>，正文可修改，主要动作是发送。<strong>刚点完</strong>，要让人看出这次点击已生效，同时能及时反悔。<strong>时间到</strong>，撤销入口要消失。简图把这三个时刻画在同一块地方。撤销成功后回到可编辑的信，内容留着，方便只改那个错字。演示里的“再练一次”只会重置这张练习卡。'],
      ['为什么不每封信都问一次', '如果每天发很多封“收到”，每次都弹出“你确定吗”，人容易习惯性地点确定。短暂提示允许熟悉流程的人继续工作。不过，突然出现又消失的提示可能来不及读。时间长一点，给寻找按钮的人留出余地，也可能让急着等信的人多等一会儿。'],
      ['哪种情况要提前拦住', '想想另一封信。收件人填了全校师生，附件却写着同学的私人住址。发出后的损失可能很大。设计时可以在寄出前标明人数、突出陌生收件人，让发信人再次核对。<strong>事前确认适合需要特别留意的风险，事后撤销适合系统还来得及取消的动作。</strong>'],
      ['别只数撤销次数', '请同学发一封模拟信，点完再递给他一张更正纸条。分别试两个时限，记录发现入口、成功撤销并改对的人数，再看看没有错误的人是否误以为需要等倒计时结束才能继续。撤销多，可能是入口好找，也可能是写信页容易出错。']
    ],
    task:'给班级相册设计“移到回收站”和“永久删除”两个操作。画出哪个需要先核对，哪个能事后反悔，以及反悔后照片会回到哪里。',
    quiz:{q:'哪项信息最值得放在发送状态旁边？',options:['写信时用了多久','所有快捷键的清单','在可取消的时限内，清晰可点的“撤销”'],answer:2,why:'刚发现错误的人需要立即采取行动。把状态和对应的补救动作放在一起，能省去寻找入口的时间。'},
    sources:[['Gmail 帮助 · 发送或撤消发送 Gmail 邮件','https://support.google.com/mail/answer/2819488?co=GENIE.Platform%3DDesktop&hl=zh-Hans']],
    mount(root) {
      const area = root.querySelector('.case-mail-status')
      const button = area.querySelector('button')
      const status = area.querySelector('[role=status]')
      const seconds = area.querySelector('.case-seconds')
      const select = root.querySelector('.case-compose select')
      let state = 'draft', end, timer
      function change(next) {
        clearInterval(timer)
        state = next
        select.disabled = state !== 'draft'
        area.classList.toggle('case-sent', state === 'pending')
        button.classList.toggle('case-undo', state === 'pending')
        seconds.textContent = ''
        if (state === 'pending') {
          end = Date.now() + 10000
          status.textContent = '已点发送，10 秒内可撤销。'
          button.textContent = '撤销'
          timer = setInterval(tick, 150)
          tick()
        } else if (state === 'sent') {
          status.textContent = `模拟发送完成（${select.value} 集合），撤销已过期。`
          button.textContent = '再练一次'
        } else {
          button.textContent = '模拟发送'
          status.textContent = '已撤销。可以修改集合时间了。'
        }
      }
      function tick() {
        if (!area.isConnected) { clearInterval(timer); return }
        const n = Math.ceil((end - Date.now()) / 1000)
        if (n <= 0) change('sent')
        else seconds.textContent = ' 剩 ' + n + ' 秒'
      }
      button.onclick = () => {
        if (state === 'draft') change('pending')
        else if (state === 'pending') {
          if (Date.now() >= end) change('sent')
          else { change('draft'); select.focus({preventScroll:true}) }
        } else {
          change('draft')
          select.selectedIndex = 0
          status.textContent = '仅作练习，不会发出邮件。'
        }
      }
    }
  }

  const lighthouse = `<svg role="img" aria-label="晨光下的海风岛。右边是红白灯塔，左边有海鸟、帆船和浅色的云。" viewBox="0 0 360 260">
    <defs>
      <linearGradient id="case-sky" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#629cd3"/><stop offset=".47" stop-color="#fec992"/><stop offset="1" stop-color="#fff5d5"/>
      </linearGradient>
      <linearGradient id="case-lake" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#5097b8"/><stop offset="1" stop-color="#175e79"/>
      </linearGradient>
    </defs>
    <rect width="360" height="260" fill="url(#case-sky)"/>
    <circle cx="114" cy="119" r="35" fill="#fff1a2"/>
    <path d="M-5 89q22-19 39-12q23-29 58-3q15-3 34 15zM234 53q16-16 43-10q6-14 22-11 34-24 61 0v21Z" fill="#fff4ea" opacity=".85"/>
    <path d="M0 138q33-31 65 0t92-7q41-34 73 4l76-36v64H0z" fill="#918ca3"/>
    <path d="M0 134q18-12 49 3t50 15H0Z" fill="#465f71"/>
    <rect y="152" width="360" height="108" fill="url(#case-lake)"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M35 165h49m-75 40h23m33 12h32m49-39h38m-3 50h63m-94-25h9M22 246h42m41-14h18" stroke="#69b7bc" stroke-width="3"/>
      <path d="M85 156h46m-36 5h28m-47 8h62m-32 8h17m-31 9h46m-38 9h12m-32 5h8" stroke="#ffcd98" stroke-width="3.5"/>
      <path d="M155 68q11-2 16 8 4-14 19-14m-3-17q8-1 13 6 5-9 14-10M54 106q9-5 15 1 2-9 12-12" stroke="#273e55" stroke-width="3"/>
    </g>
    <g transform="translate(82,176)">
      <path d="M0-21v34" stroke="#212f43" stroke-width="2"/>
      <path d="M-2-19-15 6H-2Z" fill="#faf2ce"/><path d="M2-10V6H12Z" fill="#e89970"/>
      <path d="M-18 9H17Q9 19-9 16Z" fill="#25304f"/>
    </g>
    <path d="M360 127l-69 11-95 37-47 2 19 23 56-5 32 15 37-3-45 32-9 21h121Z" fill="#314056"/>
    <path d="M360 124q-32-18-72-5l-45 14-47 41 54-10 26 6 53-20 31 20Z" fill="#506a54"/>
    <path d="M200 169l45-38 45-13 48-1-39 20-64 10Z" fill="#90a859"/>
    <g fill="#fff6dc">
      <path d="m258 60-13 82h54l-13-82Z"/>
      <path d="M287 117h35v23h-35Z"/>
    </g>
    <path fill="#d85434" d="m256 73-3 19h38l-3-19Zm-6 35-3 18h49l-3-18Zm29 12 21-17 30 17Z"/>
    <path d="m269 60 3 82h27l-13-82Z" fill="#584360" opacity=".2"/>
    <g fill="#283149">
      <rect x="254" y="55" width="36" height="8" rx="2"/><path d="m254 37 18-13 18 13Z"/>
      <rect x="260" y="36" width="24" height="20"/><rect x="269" y="94" width="5" height="10"/>
      <rect x="267" y="129" width="10" height="13" rx="2"/><rect x="305" y="124" width="7" height="8"/>
    </g>
    <path d="M263 40h8v12h-8Zm11 0h7v12h-7Z" fill="#ffdb65"/>
    <path d="M272 18v11M251 57h42m-42-2v-7h42v7" fill="none" stroke="#283149" stroke-width="2"/>
    <path d="M149 193q16 14 45 8t41 1m-28 47q12-18 33-14m-76-13h12" fill="none" stroke="#a7dad9" stroke-width="4" stroke-linecap="round"/>
  </svg>`

  const photos = {
    title:'iOS · 照片如何对照原片',
    intro:'清早的灯塔拍得有点暗。调亮以后，石头的轮廓出来了，云朵却白得没了边。怎样看清这一次调整换来了什么，又丢掉了什么？',
    figure:frame('iOS','照片','#dceefc','case-photo',`
      <div class="case-row"><div class="case-title">调整</div><span class="case-small">轻点画面对比</span></div>
      <button type="button" class="case-image" aria-label="查看原片" aria-pressed="false">${lighthouse}<span>调整后</span></button>
      <div class="case-row"><b>亮度调整</b><output>+18</output></div>
      <input type="range" min="-50" max="80" value="18" step="1" aria-label="调整画面亮度">
      <div class="case-row"><button type="button">撤销</button><button type="button" disabled>重做</button></div>`),
    caption:'调亮到 +60，轻点插画看原片，再点一次返回。比较云、太阳和岩石。滑杆用网页亮度滤镜模拟，数字为练习刻度。',
    sections:[
      ['小屏幕上，前后两张怎么放', '在 iPhone 的“照片”里，编辑时可以轻点画面，对照原片和编辑后的版本。左右并排也能对照，可在小屏幕上，每张图都会缩小。切换同一个位置的两张画面，可以留住较大的细节。选定灯塔右侧那片云，眼睛停在原处，再点一次，云的轮廓有没有变化？'],
      ['滑一下，知道改了什么', '这类操作叫<strong>直接操控</strong>。你拖动一个小圆点，画面跟着变化，手和眼能配合。把滑杆放在图的下方，可以减少手指遮住正在看的细节。显示数值还能帮你回到上一个喜欢的位置。若每次都要等松手再按“应用”，寻找舒服的亮度会像隔着门指挥别人调灯。'],
      ['看一眼和改一步，有什么差别', '<strong>对照</strong>只换给你看的画面，保留目前的调整。<strong>撤销</strong>往回走一步，<strong>重做</strong>则顺着刚才的脚印再走回来。试着先调到 +40，再调到 +60。点原片时，滑杆仍在 +60。点撤销时，它退到 +40。简图将一次完整拖动记为一步。若拖动经过 20 个刻度就记 20 步，退回去会很辛苦。'],
      ['什么时候改用并排', '大屏幕比选两张海报，可能需要一边看标题、一边数行数。来回切换容易忘掉刚才读到的内容，两张并排反而合适。小屏幕上，轻点对照又有个缺点，第一次打开的人可能根本猜不到。简图加了“轻点画面对比”和当前版本的小标签。'],
      ['试着找出看错的那一刻', '请同学指出哪一次调整让云的边缘消失，再请他回到喜欢的版本。记录他是否会把查看原片当成撤销。即便他觉得照片好看，如果说不清正在看哪一版，仍要改进状态提示。']
    ],
    task:'做两张只改变标题颜色的海报，一次并排看，一次叠在同一位置切换。再换成内容不同的两段文字。记下哪种对照更容易指出差异。',
    quiz:{q:'你调亮了照片，只想看看原片，回来后还要接着调。最适合哪个动作？',options:['还原并覆盖当前调整','暂时切换预览，保留调整值','反复撤销直到数值归零'],answer:1,why:'比较时需要保留自己的工作。暂时切换预览可以让眼睛看到原片，手里的进度仍停在刚才的位置。'},
    sources:[['Apple 使用手册 · 在 iPhone 上编辑照片和视频','https://support.apple.com/zh-cn/guide/iphone/-iphb08064d57/ios'],['Apple 使用手册 · 撤销和复原照片编辑','https://support.apple.com/zh-cn/guide/iphone/iph2413db0ab/ios']],
    mount(root) {
      const image = root.querySelector('.case-image')
      const input = root.querySelector('input')
      const [undo, redo] = root.querySelectorAll('.case-photo .case-row button')
      const history = [0, 18]
      let pos = 1, original = false
      function paint() {
        const amount = +input.value
        setToggle(image, original)
        image.querySelector('svg').style.filter = `brightness(${original ? 100 : 100 + amount}%)`
        image.querySelector('span').textContent = original ? '原片' : '调整后'
        root.querySelector('output').textContent = (amount > 0 ? '+' : '') + amount
        undo.disabled = !pos
        redo.disabled = pos >= history.length - 1
      }
      function move(delta) {
        pos += delta
        input.value = history[pos]
        original = false
        paint()
      }
      image.onclick = () => { original = !original; paint() }
      input.oninput = () => { original = false; paint() }
      input.onchange = () => {
        if (history[pos] !== +input.value) {
          history.splice(++pos, history.length, +input.value)
          paint()
        }
      }
      undo.onclick = () => move(-1)
      redo.onclick = () => move(1)
      paint()
    }
  }

  const timers = [
    {name:'数海鸟', duration:12, color:'#487abf', art:'<path d="M17 28q9-4 14 4 2-10 14-12M31 41q7-5 13-3" fill="none" stroke="#20201e" stroke-linecap="round" stroke-width="3"/>'},
    {name:'画灯塔', duration:24, color:'#d26833', art:'<path d="m18 46 2-9 20-20q3-2 7 3l-1 4-20 20Z" fill="#ffc759" stroke="#20201e" stroke-width="2.2"/><path d="m20 37 6 7m10-23 7 7m-25 18 4-4" stroke="#20201e" stroke-width="2"/>'}
  ]
  const clock = {
    title:'iOS · 时钟里的多个计时器',
    intro:'岛上有两队同学。一队数海鸟，另一队画灯塔。海鸟暂时飞走了，只想让第一队的计时器停一会儿。两块表放在一起，会不会按错？',
    figure:frame('iOS','时钟','#ffeadb','case-clock',`
      <div class="case-clock-bar"><div class="case-title">观察日计时</div><button type="button">全部复位</button></div>
      ${timers.map(t => `
        <div class="case-timer">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#fbfaf7" stroke="#ebeae5" stroke-width="5"/>
            <circle cx="32" cy="32" r="28" fill="none" stroke="${t.color}" stroke-width="5" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 32 32)"/>
            ${t.art}
          </svg>
          <div><b>${t.name}</b><div class="case-time" role="timer">00:${t.duration}</div><span class="case-small" role="status">未开始</span></div>
          <button type="button" aria-label="开始${t.name}计时">开始</button>
        </div>`).join('')}
      <button type="button" class="case-primary" style="width:100%">一起开始</button>`),
    caption:'先一起开始，再只暂停“数海鸟”。注意另一行的圆环。这里用短倒计时演示，离开本节会结束练习，不会调用手机时钟。',
    sections:[
      ['给每块表取个名字', 'iPhone 的时钟可以同时运行多个计时器，为计时器添加标签，也可以单独暂停和继续。只开一块表，你也许记得它在做什么。开了两块，恰巧都剩 8 秒呢？把“数海鸟”和“画灯塔”放在数字旁边，大家就能从任务的名字认出各自的表。'],
      ['眼睛看哪一行，手就点哪一行', '盖住横线看看，名字、数字、操作挨得近，依然容易看出它们是一组。若把两个暂停按钮搬到底部，先选表再按暂停，就得一直记着刚才选的是谁。简图将只影响一项的动作放进那一行，把额外设计的“一起开始”和“全部复位”放在行外，写明它们会影响两项。'],
      ['状态和动作要分开读', '“计时中”回答现在怎样，“暂停”回答点完会怎样。暂停之后，前者变为“已暂停”，后者变为“继续”。两者不能混在一起。想象只给你一个写着“暂停”的灰色方块，你很难分辨它是提示还是按钮。简图通过位置、形状和动词一起说明。即使看不出颜色，也可以读懂。'],
      ['两种时间，两种画法', '开始时两个圆环都是满的。过了 6 秒，第一块走掉一半，第二块只走掉四分之一。<strong>数字给出准确余量，圆环表示各自还剩多少比例。</strong>若要比较哪一队先结束，得看剩余秒数。把数字宽度固定下来，还可以减少每秒跳字造成的左右晃动。'],
      ['怎样检查有没有误停', '让同学同时启动两块表，听到“海鸟飞走了”就暂停第一块。不提示位置，观察他按了几次、有没有误停另一队、能否准确说出哪一队还在计时。再把两块表上下调换，看看他依靠的是名字还是刚记住的位置。']
    ],
    task:'把这张图换成两项文件下载。为“下载中”“已暂停”“失败”“已完成”各写一个可执行的按钮名，再画一个能影响全部文件的操作。',
    quiz:{q:'第一块表刚暂停，第二块还在计时。怎样标注第一行最清楚？',options:['状态写“已暂停”，按钮写“继续”','状态和按钮都写“暂停”','只把圆环改成灰色'],answer:0,why:'状态说清眼前发生的事，按钮说清下一步。两行都有清楚的文字，读者无需根据颜色或猜测来决定。'},
    sources:[['Apple 使用手册 · 在 iPhone 上的“时钟”中设定计时器','https://support.apple.com/zh-cn/guide/iphone/iph8241d6b2a/ios']],
    mount(root) {
      const rows = [...root.querySelectorAll('.case-timer')]
      const startAll = root.querySelector('.case-clock .case-primary')
      const resetAll = root.querySelector('.case-clock-bar button')
      let timer
      const states = timers.map(t => ({left:t.duration * 1000, end:0}))
      function render() {
        const now = Date.now()
        if (!startAll.isConnected) { clearInterval(timer); return }
        rows.forEach((row, i) => {
          const t = timers[i], s = states[i]
          const total = t.duration * 1000
          if (s.end) {
            s.left = Math.max(0, s.end - now)
            if (!s.left) s.end = 0
          }
          const action = s.end ? '暂停' : s.left === 0 ? '再来' : s.left === total ? '开始' : '继续'
          const status = s.end ? '计时中' : s.left === 0 ? '时间到' : s.left === total ? '未开始' : '已暂停'
          const button = row.querySelector('button')
          if (button.textContent !== action) {
            button.textContent = action
            button.setAttribute('aria-label', action + t.name + '计时')
            button.classList.toggle('case-running', !!s.end)
            row.querySelector('[role=status]').textContent = status
          }
          row.querySelector('.case-time').textContent = '00:' + String(Math.ceil(s.left / 1000)).padStart(2,'0')
          row.querySelector('circle:nth-child(2)').setAttribute('stroke-dasharray', (s.left / total * 100) + ' 100')
        })
        const running = states.some(s => s.end)
        if (!running) { clearInterval(timer); timer = null }
        else if (!timer) timer = setInterval(render, 125)
        const action = running ? '全部暂停' : states.every(s => !s.left) ? '一起重来' : states.some((s,i) => s.left < timers[i].duration * 1000) ? '启动未完成的计时' : '一起开始'
        if (startAll.textContent !== action) startAll.textContent = action
      }
      rows.forEach((row,i) => {
        row.querySelector('button').onclick = () => {
          const s = states[i]
          if (s.end) { s.left = Math.max(0, s.end - Date.now()); s.end = 0 }
          else s.end = Date.now() + (s.left || timers[i].duration * 1000)
          render()
        }
      })
      function reset() {
        states.forEach((s,i) => { s.end = 0; s.left = timers[i].duration * 1000 })
      }
      resetAll.onclick = () => { reset(); render() }
      startAll.onclick = () => {
        const now = Date.now()
        if (states.some(s => s.end)) {
          states.forEach(s => { if (s.end) s.left = Math.max(0, s.end - now); s.end = 0 })
        } else {
          if (states.every(s => !s.left)) reset()
          states.forEach(s => { if (s.left) s.end = now + s.left })
        }
        render()
      }
    }
  }

  const dynamicType = {
    title:'iOS · 邮件怎样适应大字',
    intro:'回程前，爷爷在手机上收到一封集合通知。他把字调大，想一眼看清接人的地方。偏偏最重要的三个字，在句子最后。',
    figure:frame('iOS','邮件','#eee5fe','case-access',`
      <div class="case-row"><div class="case-title">收件箱</div><span class="case-small">调整文字大小</span></div>
      <div class="case-filters" role="group" aria-label="调整邮件文字大小">${toggle('标准',true)}${toggle('较大')}${toggle('特大')}</div>
      <label><input type="checkbox">对照实验 · 强制单行显示</label>
      <div class="case-letter">
        <div class="case-from">
          <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#a6d4fb"/><circle cx="13" cy="13" r="6" fill="#ffe077"/>
            <path fill="#25836a" d="M2 27Q19 10 38 27A20 20 0 0 1 2 27Z"/><path stroke="#fff" stroke-width="2" fill="none" d="M24 30V16l-4-4m4 8 6-6"/></svg>
          <b>海风自然社</b><span>15:30</span>
        </div>
        <div class="case-subject"><b>回程集合地点变更</b></div>
        <div class="case-body">今天下午五点，请到海风公园的东大门接孩子。</div>
      </div>
    `),
    caption:'先选“特大”，再勾选“强制单行显示”。你还能读出要去哪扇门吗？三个字号和强制截断都是本书的模拟设置。',
    sections:[
      ['一封邮件里的读图顺序', '拿张纸盖住下半截，你能从上面认出谁在说话、几点发来的、说的是什么事吗？iOS 的邮件列表用不同的文字样式区分发件人、主题、预览和时间。哪怕全换成黑色，读者也能从粗细和间隔里看出层次。把字调大以后，这个顺序还应该好认。'],
      ['动态字体改变了什么', 'iPhone 可以设置喜欢的文字大小。支持<strong>动态字体（Dynamic Type）</strong>的应用会根据这份偏好调整文字。设计时，可以先给文字分工，比如标题、正文、说明，再为各自挑选系统文字样式。这样，即使读者需要大字，标题仍像标题，正文仍然适合连续阅读。眼睛容易累、手臂伸不远或车上光线不好的人，都可能用得上。'],
      ['屏幕没变宽，地方从哪里来', 'Apple 的布局指南提出，大字号时可以把并排内容改为上下排列，允许行高和容器一起增长。简图先把时间从发件人右边挪开，再让正文换行。多占几行的代价是一次能看见的邮件变少。可若固定每行高度，最后的地点就会被省略号吞掉。'],
      ['省略号什么时候有用', '收件箱里要快速扫过很多封信，摘要只露几行也有道理，前提是点开能读到完整内容。关键提醒则应尽可能提前说出变化。试着改成“改到东大门接孩子，今天下午五点见”。<strong>改布局能给内容让路，改写句子能让最要紧的消息先到。</strong>'],
      ['把屏幕交给真正的读者', '请惯用大字的人按平常的方式看两版通知，说出时间、地点和发件人。检查他是否需要横向拖动、有没有把发信时间当成集合时间。再试更长的社团名、最窄的屏幕和更大的无障碍字体。只检查设计师自己的默认字号，容易错过这些问题。']
    ],
    task:'挑一张车票或预约通知，圈出最不能漏的三项。分别画出标准和特大字号的版本，试着用换行、上下排列和调整措辞保住这三项。',
    quiz:{q:'大字版里，发件人和时间挤到了一起。先试哪种处理？',options:['把字缩回默认大小','把发件人和时间印成一张图','让时间另起一行，容器随内容变高'],answer:2,why:'给文字让出纵向空间，既保留字号偏好，也能读完关键信息。把文字做成图片，还会给朗读和缩放带来麻烦。'},
    sources:[['Apple 使用手册 · 在 iPhone 上让文本更加易读','https://support.apple.com/zh-cn/guide/iphone/iph3c076905a/ios'],['Apple 人机界面指南 · 文字排版与邮件示例','https://developer.apple.com/design/human-interface-guidelines/typography'],['Apple 人机界面指南 · 布局','https://developer.apple.com/design/human-interface-guidelines/layout']],
    mount(root) {
      const sizes = [...root.querySelectorAll('.case-filters button')]
      const card = root.querySelector('.case-letter')
      const crop = root.querySelector('input')
      let selected = 0
      function render() {
        card.style.fontSize = [16, 21, 28][selected] + 'px'
        card.classList.toggle('case-crop', crop.checked)
        card.classList.toggle('case-stack', !crop.checked && selected > 0)
        sizes.forEach((b,i) => setToggle(b, i === selected))
      }
      sizes.forEach((b,i) => b.onclick = () => { selected = i; render() })
      crop.onchange = render
    }
  }

  window.book.cases = [stay, palette, mail, photos, clock, dynamicType]
})()
