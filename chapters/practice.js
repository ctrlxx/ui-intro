// A short studio course, built around the imaginary Paper Plane Theater.
(() => {
  const style = document.createElement('style')
  style.textContent = `
    .prac-board {
      --black:#20201e;
      container-type:inline-size;
      text-align:left;
      border-radius:18px;
      background-color:var(--sheet);
      background-image:radial-gradient(#24231c16 .9px, transparent 1px);
      background-size:13px 13px;
      padding:clamp(13px,4%,28px);
      font:500 15px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
      letter-spacing:normal;
      color:var(--black)
    }
    .prac-board * {box-sizing:border-box}
    .prac-board [hidden] {display:none!important}
    .prac-board svg {display:block; flex-shrink:0}
    .prac-board button {font:inherit; font-size:14px; font-weight:650; padding:8px 15px; border-radius:24px; background:#fff; border:1.4px solid var(--black); color:inherit; line-height:1.4; cursor:pointer; min-height:44px; text-align:center}
    .prac-board :is(input,button):focus-visible {outline:3px solid #2158c6; outline-offset:3px; box-shadow:0 0 0 3px white}
    .prac-board button:active {opacity:.83}
    .prac-board button[aria-pressed=true], .prac-board button.prac-dark {background:var(--black); color:white}
    .prac-board .prac-link {border:0; text-decoration:underline; text-underline-offset:4px; background:transparent; padding-inline:5px}
    .prac-head {display:flex; align-items:center; gap:10px; margin:0 0 18px; font-size:16px; font-weight:750}
    .prac-head svg {width:37px}
    .prac-head span {margin-left:auto; font-variant-numeric:tabular-nums; font-size:13px; letter-spacing:.05em}
    .prac-tools {display:flex; flex-wrap:wrap; justify-content:center; gap:7px; margin-block:14px}
    .prac-note {max-width:510px; margin:14px auto 0; font-size:14px; line-height:1.7}
    .prac-note b {text-decoration:underline; text-decoration-color:#fa9869; text-underline-offset:3px; text-decoration-thickness:3px}
    .prac-box {padding:18px; border:1.7px solid var(--black); margin:0 auto; max-width:440px; border-radius:16px; background:white; box-shadow:3px 4px 0 var(--black)}
    .prac-art {width:100%; height:auto; border-radius:10px}
    .prac-row {display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px}
    .prac-key {font-size:13px; color:#4d4c47}
    .prac-ticket {max-width:360px; position:relative}
    .prac-event {margin-top:14px; font-weight:800; font-size:24px; line-height:1.4}
    .prac-when {margin-top:5px; font-size:15px; font-weight:600}
    .prac-action {margin-top:21px; display:block; background:#20201e; border:1.4px solid #20201e; color:#fff; text-align:center; border-radius:9px; line-height:1.4; padding:11px; font-weight:650}
    .prac-board button.prac-action {width:100%; background:#20201e; color:white; border-radius:9px}
    .prac-samples {display:grid; gap:14px; grid-template-columns:1fr 1fr 1fr; margin-top:6px}
    .prac-sample {padding:12px; width:100%; display:flex; flex-direction:column; gap:6px; line-height:1.4}
    .prac-sample .prac-action {margin-top:auto; padding:7px; font-size:14px}
    .prac-sample .prac-when {margin:0 0 8px; font-size:13px}
    .prac-sample.prac-chosen {outline:3px dashed #945529; outline-offset:4px}
    .prac-sample .prac-art {margin-bottom:6px}
    .prac-sample .prac-big {font-size:26px; font-weight:800}
    .prac-sample .prac-mini {font-size:13px; font-weight:500}
    .prac-flat {background:#20201e; color:#fff; font-size:12px; letter-spacing:.05em; border-radius:4px; padding:2px 5px; font-weight:650}
    .prac-rough .prac-art {opacity:0}
    .prac-rough .prac-hero {border-radius:10px; background:linear-gradient(to bottom left, transparent 49.6%,#9ca1a2 50%,transparent 50.4%),linear-gradient(to top left, transparent 49.6%,#9ca1a2 50%,transparent 50.4%), #ecefed; box-shadow:inset 0 0 0 1px #878989}
    .prac-rough .prac-event,.prac-rough .prac-when,.prac-rough .prac-key {background:#d9dddc; color:transparent; border-radius:3px; width:fit-content; max-width:100%}
    .prac-rough .prac-event {background:#777c7c}
    .prac-rough .prac-action {color:transparent; background:#4c5052}
    .prac-measure:before {content:""; position:absolute; inset:12px 17px; border-inline:1px dashed #ba451c; pointer-events:none}
    .prac-measure :is(.prac-hero,.prac-event,.prac-action) {position:relative; outline:1px dashed #ba451c}
    .prac-measure :is(.prac-hero,.prac-event,.prac-action):after {position:absolute; display:block; right:0; top:0; background:#942f14; color:white; font-size:12px; font-weight:650; padding:3px 5px; line-height:1; border-radius:3px; content:attr(data-gap); transform:translate(5px,-55%)}
    .prac-duo {display:grid; grid-template-columns:1fr 1fr; gap:15px}
    .prac-model {padding:13px; display:flex; flex-direction:column; align-items:center; margin:0; width:100%}
    .prac-model .prac-art {max-width:280px}
    .prac-match {font-size:var(--heading); font-weight:800; margin:var(--space) 0 3px; line-height:1.25}
    .prac-swatch {display:inline-block; border-radius:99px; width:10px; height:10px; margin-right:6px; background:#ff9354}
    .prac-control {max-width:410px; margin:18px auto 0}
    .prac-control label {display:flex; align-items:center; gap:10px; font-size:14px}
    .prac-control output {font-variant-numeric:tabular-nums; width:48px; text-align:right}
    .prac-control input {min-width:0; flex:1; accent-color:var(--black); cursor:pointer; height:44px; margin:0}
    .prac-submit {margin:12px auto 0; width:fit-content; display:flex; justify-content:center; flex-wrap:wrap; gap:9px}
    .prac-response {margin-top:12px; color:#25482e; background:#dcf4e4; padding:10px; border-radius:8px; font-size:14px}
    .prac-data {max-width:505px}
    .prac-bar-row {margin-top:18px; display:grid; grid-template-columns:22px 1fr; gap:9px; align-items:center}
    .prac-bar-row > b {border-radius:5px; background:var(--bar); text-align:center}
    .prac-track {width:100%; height:16px; background:#efefed; border-radius:5px; margin-top:4px}
    .prac-fill {border-radius:5px; height:100%; background:var(--bar); box-shadow:inset 0 0 0 1.5px var(--black)}
    .prac-line {margin-top:15px; border-top:1px dashed #bab9b4; padding-top:13px; font-size:14px}
    .prac-plan {max-width:510px}
    .prac-plan .prac-days {display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:5px; margin:14px 0}
    .prac-days button {padding:3px; font-size:15px; border-radius:8px; position:relative}
    .prac-days button[data-done=true]::after {content:"✓"; display:block; top:-7px; right:-4px; border:1px solid var(--black); position:absolute; background:#abebc6; color:#162c20; width:17px; line-height:17px; border-radius:99px; font-size:12px}
    .prac-plan .prac-art {margin-bottom:14px}
    .prac-job {font-size:18px; font-weight:750; line-height:1.4}
    .prac-days-title {font-size:14px; margin-bottom:6px; font-variant-numeric:tabular-nums}
    .prac-plan label {display:flex; align-items:center; gap:7px; cursor:pointer; min-height:44px; font-size:14px}
    .prac-plan input {width:20px; height:20px; margin:0; accent-color:var(--black)}
    @container (max-width:520px) {
      .prac-tools {gap:5px}
      .prac-tools button {padding-inline:11px}
      .prac-samples {grid-template-columns:1fr}
      .prac-sample {display:grid; grid-template-columns:34% 1fr; gap:3px 12px; align-items:center; max-width:none; padding:10px}
      .prac-sample .prac-row {grid-column:1/-1}
      .prac-sample .prac-art {grid-column:1; grid-row:2/5; margin:0}
      .prac-sample .prac-action {grid-column:2; margin:0; padding-block:5px}
      .prac-sample .prac-when {margin:0}
      .prac-sample .prac-big {font-size:19px}
      .prac-sample .prac-when, .prac-sample .prac-mini {font-size:13px}
      .prac-sample > b {font-size:15px}
      .prac-duo {gap:10px}
      .prac-model {padding:10px 6px}
      .prac-plan {padding:12px}
      .prac-model .prac-key {font-size:12px}
    }
    @container (max-width:325px) {
      .prac-head {font-size:14px; gap:7px}
      .prac-tools button {padding:6px 9px; font-size:13px}
      .prac-tools {gap:4px}
      .prac-sample {grid-template-columns:31% 1fr; gap:3px 9px}
      .prac-plan .prac-days {gap:4px}
      .prac-model .prac-key {font-size:12px}
      .prac-when {font-size:14px}
      .prac-event {font-size:22px}
    }
  `
  document.head.appendChild(style)
  const plane = `<svg aria-hidden="true" viewBox="0 0 45 38" fill="#fff" stroke="#20201e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 9 42 2 28 34l-9-13-8 4 2-10Z" fill="#ff9157"/><path d="M2 9 42 2 13 15Z" fill="#fff5e1"/>
    <path d="M11 25 42 2 19 21Z" fill="#20201e"/><path d="M4 23 1 26m11 4-6 6m12-9-3 4"/></svg>`
  const board = (n, name, color, body) => `
    <div class="prac-board" style="--sheet:${color}">
      <div class="prac-head">${plane}${name}<span>0${n} / 06</span></div>${body}
    </div>`
  const switches = labels => `<div class="prac-tools">${labels.map((l,i) => `<button type="button" aria-pressed="${i===0}">${l}</button>`).join('')}</div>`
  const message = (s='') => `<div role="status" class="prac-note">${s}</div>`
  function selectOne(root, callback) {
    const buttons = [...root.querySelectorAll('.prac-tools button')]
    buttons.forEach((btn, i) => {
      btn.onclick = () => {
        buttons.forEach((el, j) => el.setAttribute('aria-pressed',String(i===j)))
        callback(i)
      }
    })
    callback(0)
  }

  const poster = (mode=0) => {
    const [bg, hill, sky] = [['#f8c265','#dc673b','#ffe6c9'],['#a5ccf6','#528a77','#d4edff'],['#b7a7f8','#8960d6','#ebddff']][mode]
    return `<svg class="prac-art" role="img" aria-label="${['纸飞机飞出橙色幕布','小屋前的蓝色巴士','星空下的天文台'][mode]}" viewBox="0 0 300 136">
      <rect width="300" height="136" fill="${sky}"/><circle cx="${mode===1?100:206}" cy="41" r="27" fill="#fff5ae"/>
      <path d="M0 92q57-59 145-17t155-15v76H0Z" fill="${bg}"/>
      <path d="M0 90q51-12 140 15t160-24v55H0Z" fill="${hill}"/>
      <g stroke="#20201e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        ${[
          `<path d="M0 0h62Q56 61 12 77l21 59H0M300 0h-62q6 61 50 77l-21 59h33" fill="#ff855c"/>
            <path fill="none" d="M10 81Q31 73 47 43m-35 35q19-27 19-55m259 58q-21-8-37-38m35 35q-19-27-19-55"/>
            <path fill="none" stroke-dasharray="5 6" d="M48 110q54 20 68-6t-14-22q-9 28 38 6"/>
            <path fill="#f4f3fb" d="m91 38 134-10-67 77-12-38Z"/><path fill="#bcadfe" d="m146 67-13 27 92-66Z"/><path fill="#20201e" d="m133 94 18-15 74-51Z"/>
            <path fill="#fff" d="m85 57 3 11 10 2-10 4-3 10-4-10-10-4 10-2ZM207 78l4 15 14 4-14 3-4 15-4-15-14-3 14-4Z"/>`,
          `<path fill="#fff" d="M18 98V47h68v53Z"/><path fill="#fb9562" d="M8 49 53 16l43 33Z"/>
            <path fill="#b09bf9" d="M29 84V62h18v22Zm30 14V62h16v36Z"/>
            <path stroke="#fff" stroke-width="4" d="M12 115h19m12 0h36m125 0h76"/>
            <rect x="90" y="46" width="142" height="58" rx="12" fill="#5c99de"/>
            <path fill="#e4f2fc" d="M99 56h26v21H99Zm36 0h26v21h-26Zm36 0h20v42h-20Zm31 0h28v21h-28Z"/>
            <path d="M94 88h72m37 0h25" fill="none"/>
            <circle cx="115" cy="104" r="11" fill="#242321"/><circle cx="211" cy="104" r="11" fill="#242321"/>
            <path stroke="#fff" stroke-width="7" d="M115 104h.1m95 0h.1"/>`,
          `<path d="M93 86a54 54 0 1 1 108 0Z" fill="#fff"/><path fill="#ffe49e" d="M83 84h127v33H83Z"/>
            <path d="M123 117V95h17v22m22-21h25v12h-25Z" fill="#9285f1"/>
            <path d="m134 42 63-31 15 26-64 33Z" fill="#ff9157"/><path d="m187 13 13-7 16 32-13 7Z" fill="#eee"/>
            <path fill="#fff" d="m52 36 5 14 14 5-14 4-5 14-4-14-14-4 14-5Zm195 13 3 9 9 3-9 4-3 9-3-9-9-4 9-3Z"/>`
        ][mode]}
      </g></svg>`
  }
  const eventCard = (label, action = false) => `
    <div class="prac-box prac-ticket">
      <div class="prac-hero" data-gap="18 px">${poster()}</div>
      <div class="prac-event" data-gap="14 px">纸飞机剧场</div>
      <div class="prac-when">周六 14:00 · 小剧场</div>
      <div class="prac-key">免费入场 · 每人可预约 1 张</div>
      <${action?'button type="button"':'div'} class="prac-action" data-gap="21 px">${label}</${action?'button':'div'}>
      ${action ? '<div class="prac-response" role="status" hidden></div>':''}
    </div>`

  const inspiration = ['IDEO.org Design Kit · 在不同场景寻找灵感','https://www.designkit.org/methods/6.html']
  const prototypes = ['GOV.UK 服务手册 · 制作原型','https://www.gov.uk/service-manual/design/making-prototypes']
  const testing = ['GOV.UK 服务手册 · 有主持人的可用性测试','https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing']
  const notes = ['GOV.UK 服务手册 · 分析研究记录','https://www.gov.uk/service-manual/user-research/analyse-a-research-session']

  const sampling = {
    title:'观察采样，给喜欢找个理由',
    intro:'假如你要给“纸飞机剧场”做一个预约页，先别急着打开画图软件。去找三张会告诉人“几点出发”的票。它们各自把什么交到了你眼前？',
    figure:board(1,'哪条消息先跳出来？','#ffeacb', `
      <div class="prac-samples">
        <div class="prac-box prac-sample">
          <div class="prac-row"><span class="prac-flat">A</span><span class="prac-mini">演出</span></div>
          ${poster()}<b>纸飞机剧场</b><div class="prac-when">周六 14:00 · 小剧场</div><div class="prac-action">选场次</div>
        </div>
        <div class="prac-box prac-sample">
          <div class="prac-row"><span class="prac-flat">B</span><span class="prac-mini">班车</span></div>
          ${poster(1)}<div class="prac-big">14:00</div><div class="prac-when">周六 · 北门发车</div><div class="prac-action">查看站点</div>
        </div>
        <div class="prac-box prac-sample">
          <div class="prac-row"><span class="prac-flat">C</span><span class="prac-mini">观星</span></div>
          ${poster(2)}<b>本场已约满</b><div class="prac-when">周六 19:00 · 天文台</div><div class="prac-action" style="background:white;color:#20201e">换个日期</div>
        </div>
      </div>
      ${switches(['找节目','赶班车','没名额了'])}${message()}`),
    caption:'把三张小票当作设计样本。点下方的任务，虚线会圈出值得细看的样本。先遮住图解，自己说说理由。',
    sections:[
      ['今天只带一个问题出门','一口气收藏五十张漂亮图片，第二天可能只记住“都是橙色”。把问题缩小到“孩子怎么知道这场演出还赶得上”，就能有目的地挑材料。看一张演出票，再看一张需要赶时间的车票，最后找一张已经约满的票。它们会提醒你，<strong>选活动、赶时间和改计划，要看的东西不同。</strong>'],
      ['写出看得见的事实','把“这张很高级”换成“B 把 14:00 单独放一行，数字比站名大”。这句话别人也能对着图检查。再写“我猜，赶车的人可以先确认时间”，这是你的解释。最后写“找个常坐班车的人，请他指一下最先看到的消息”，这是你准备做的验证。把三句话分开，就不会把猜想误当成结论。'],
      ['收一对相似的，再收一个例外','可以先找两个剧场的预约页，对比同一个动作，再找一个别的行业怎样处理类似问题。比如天文台的票已约满，界面把“去哪里换日期”交代清楚。这能提醒你补画剧场的满座状态。也要留下一个你不喜欢的样本，注明它在哪件事上反倒更顺手。'],
      ['别把前因后果裁掉','保存样本时写上日期、来源、设备、任务，以及进入前和点击后各发生了什么。比如“进站前，单手提东西，想看下一班车”。如果只留下一个圆角按钮，以后你很难说出为什么选它。用自己构造的数据练习，收集别人操作前先征得同意，去掉姓名、订单号等私人信息。'],
      ['给收藏夹换个名字','试着把“橙色灵感”改成“快速读时间”“满额后的退路”“第一次报名”。将来要解决问题时，你可以按任务找回它们。隔一周再看一遍，写下这次注意到、上次漏掉的一处细节。']
    ],
    task:'今天找两张类似页面和一个跨行业样本。给每张各写三行笔记，分别写看到了什么、猜它在帮谁、准备怎么验证。最后补一句不适合照搬的地方。',
    quiz:{q:'下面哪句可以直接拿着图核对？',options:['B 的数字比站名大，时间单独占一行','每位乘客都会先看时间','把所有标题加大就能提高预约率'],answer:0,why:'尺寸和位置可以直接检查。别人会先看什么、是否愿意预约，都需要更多观察。'},
    sources:[inspiration,['GOV.UK 服务手册 · 在实际场景里观察','https://www.gov.uk/service-manual/user-research/contextual-research-and-observation']],
    mount(root) {
      const samples = [...root.querySelectorAll('.prac-sample')]
      const tips = ['<b>看节目。</b> 先认海报和名字，点“选场次”再看其他时间。若只剩一场，还需要这一步吗？','<b>赶班车。</b> 时间独占一行。再问问自己，换乘时会不会更想先找到站名？','<b>满了怎么办？</b> 票面把满额写在前面，还留了一条去找其他日期的路。']
      selectOne(root, i => {
        samples.forEach((s,j)=>s.classList.toggle('prac-chosen', i===j))
        root.querySelector('.prac-note').innerHTML = tips[i]
      })
    }
  }

  const wireframe = {
    title:'拆解线框，看见看不见的线',
    intro:'把剧场预约页上的图片和字都盖上，它还剩下什么？试着用五个方块画出这个页面。你会发现，空着的地方也在传递消息。',
    figure:board(2,'给页面拍张骨架照','#deefe7',`
      ${switches(['看成品','看线框','看间距'])}
      ${eventCard('预约 1 张')}
      ${message()}`),
    caption:'在三种视图之间切换。标注数字是这张样稿的 CSS 像素值，表示外侧内边距、图文之间及按钮上方的空隙。',
    sections:[
      ['先给每一块取个动词','从上往下，海报让人认出活动，标题告诉人这叫什么，时间和地点让人判断能否到场，规则让人知道能约几张，按钮让人采取行动。画图时把它们简化成大小不同的框，保留原来的排列和空隙。这就得到一张<strong>线框图</strong>，像用铅笔给新房画出房间的位置。'],
      ['用纸条当尺子','把纸条贴在标题左边，往上看图片边缘，往下看时间、地点、按钮。它们是否靠着同一条线？接着把标题和时间之间的缝画到纸条上，移到按钮上方比较。先猜哪段大，再打开“看间距”核对。练习的重点是看出比例，数字只帮你校准眼睛。'],
      ['读一读空隙','这张图里，标题下方只空 5 像素就到时间，规则和按钮相隔 21 像素。较小的空隙像把同一件事圈在一起，较大的空隙标出新的动作区。把每一行都拉开同样大的距离，整张卡会像五个互相没关系的小纸条。若间隔太大，按钮还可能被推到屏幕外。'],
      ['再补两张看不见的图','一张静态图只能交代此刻。拿两张小纸片，分别画预约成功和临时满额。成功后显示场次和查看票据的入口，满额后保留原来的日期，提供其他场次。用箭头标出点什么会到下一张。请朋友用手指走一遍，你来翻动这些纸片，就有了一个能试走的纸面原型。'],
      ['什么时候加回真实内容','灰条能帮忙看布局，读不出含义。把活动名改成“纸飞机与会唱歌的纸月亮”，试试窄屏和大字号。多出一行后，哪个间距先坏？尽早放回真实文案，可以在动手写程序前发现问题。']
    ],
    task:'关掉线框视图，凭记忆画一遍。打开对照后标出一条对齐线、两段不一样的空隙，再补画失败时的去路。在笔记中写下你最容易看漏的关系。',
    quiz:{q:'线框很整齐，换成长标题后挡住日期。下一步做什么？',options:['把标题永远换成灰条','把所有字统一缩小','放回长文案，允许换行并检查下方内容能否顺延'],answer:2,why:'线框让结构一目了然，真实内容能测出结构的边界。标题增加一行，下面的内容也要有地方可去。'},
    sources:[prototypes,['英国政府设计团队 · 原型制作建议','https://designnotes.blog.gov.uk/2015/03/19/prototyping-tips/']],
    mount(root) {
      const ticket = root.querySelector('.prac-ticket')
      selectOne(root,i => {
        ticket.classList.toggle('prac-rough', i===1)
        ticket.classList.toggle('prac-measure', i===2)
        root.querySelector('.prac-note').textContent = ['从上往下看。你会在确认哪几件事以后，才愿意点预约？','图用打叉的方框代替。灰条越深，原来那一块的视觉分量越重。','左右两条虚线夹住内容。比比 14 和 21，哪段空隙把“看信息”和“做决定”分开了？'][i]
      })
    }
  }

  const model = (label, size, gap) => `
    <div class="prac-box prac-model" style="--heading:${size}px;--space:${gap}px">
      <div class="prac-key" style="margin-bottom:9px"><span class="prac-swatch"></span>${label}</div>
      ${poster()}<div class="prac-match">剧场票</div><div class="prac-key prac-place">周六 · 14:00</div>
    </div>`
  const imitate = {
    title:'临摹与迁移，练准自己的眼睛',
    intro:'把两张票放在一起。你能把右边的标题调到和左边一样大吗？再试着只靠眼睛，把标题和图片之间的距离也调到一致。',
    figure:board(3,'目测小挑战','#e5e4fb',`
      <div class="prac-duo">${model('参考样张',22,14)}${model('我的样张',16,26)}</div>
      <div class="prac-control">
        <label>标题大小<input type="range" min="14" max="28" step="1" value="16"><output>16 px</output></label>
        <label>图文间距<input type="range" min="4" max="30" step="1" value="26"><output>26 px</output></label>
      </div>
      <div class="prac-submit"><button type="button" class="prac-dark">核对误差</button><button type="button">换成观星票</button><button type="button" class="prac-link">再来一题</button></div>
      ${message('别急着核对，先找出右边哪一处显得更挤。')}`),
    caption:'两张票都有同样宽的画布。调好后核对误差，再换掉右边的题材。新题会改变参考样张的字号和图文间距。',
    sections:[
      ['第一遍，看整体','临摹就像学写字时照着字帖描一遍。先把样本放到和画布相同的宽度，观察图片占了多少、标题有多大、最显眼的两块靠得有多近。可以用“约一行字高”“约半行”做估计。此时先不吸颜色、不找字体，别让漂亮的细节抢走观察结构的时间。'],
      ['第二遍，一次校准一处','这次只练两个量。字体大小会影响文字占多宽、多高，图文间距决定文字离图片有多远。先看同一个“票”字有多高，再看上方的空白。点核对，写下自己总是估大还是估小。多练几次，如果你常把间距估大，下一张就特意从更紧的版本开始试。'],
      ['第三遍，收起参考再画','移走原图，靠记忆画一次。把它叠回去或并排看，圈出偏差最大的地方。数字对得准，只说明你复现了这张样稿。继续问自己，标题为什么要比时间更响亮？如果入场的人已经知道节目名，只差找座位，最大的字还应该留给标题吗？'],
      ['把一个关系带去新地方','点“换成观星票”。图案和词都变了，图片、标题、时间之间的比例还在。这就是一次<strong>迁移</strong>。接着想想，观星活动可能因天气取消，原来的票没有这一行。你会把“今晚照常开放”放在哪里？如果天气状态最重要，就该允许新题目打破旧比例。'],
      ['给学习和创作分别存档','用书中的原创小票做练习，可以记下参考样张和改动理由。平时分析他人作品，把来源、作者和临摹用途写清楚。做自己的公开作品时，重新选择合适的素材、文案和布局。最后拿走参考图，看看你能否独立说清每个选择在解决什么问题。']
    ],
    task:'连做三题，每题先估再量。把两项误差分别记下。选一张改成有天气状态的观星票，写出你保留的一条关系和主动打破的一条关系。',
    quiz:{q:'剧场票的字号和间距已调准。哪一步最能检验自己会迁移？',options:['再抄一遍相同内容','换成观星票，根据天气变化重排重要信息','给原票加一圈装饰'],answer:1,why:'迁移要能解释旧规则解决的问题，同时看见新场景里多出来的要求。观星的人可能最先关心今晚能否成行。'},
    sources:[inspiration,prototypes],
    mount(root) {
      const [ref, sample] = root.querySelectorAll('.prac-model')
      const sliders = [...root.querySelectorAll('input')]
      const values = [...root.querySelectorAll('output')]
      const [check, swap, next] = root.querySelectorAll('.prac-submit button')
      const note = root.querySelector('.prac-note')
      const levels = [[22,14], [25,9], [19,23], [24,18], [21,7], [26,21]]
      let round = 0, changed = false
      const css = ['--heading','--space']
      function draw() {
        sliders.forEach((s,i) => {
          sample.style.setProperty(css[i], s.value+'px')
          values[i].textContent = s.value+' px'
        })
      }
      sliders.forEach(s => s.oninput = () => {
        draw()
        note.textContent = '先看字有多高，再看图文之间的空隙。调好了就核对。'
      })
      check.onclick = () => {
        const [size, gap] = sliders.map((s,i) => s.value - levels[round][i])
        const compare = (n, positive, negative) => n ? (n>0 ? positive : negative) + Math.abs(n) + ' px' : '准确'
        note.textContent = size || gap
          ? '标题' + compare(size,'偏大 ','偏小 ') + '，间距' + compare(gap,'偏大 ','偏小 ') + '。再调一次试试。'
          : '两项都吻合！这一题的标题是 ' + levels[round][0] + ' px，间距是 ' + levels[round][1] + ' px。'
      }
      function topic(isStar) {
        changed = isStar
        sample.querySelector('svg').outerHTML = poster(changed ? 2 : 0)
        sample.querySelector('.prac-match').textContent = changed ? '观星票' : '剧场票'
        sample.querySelector('.prac-place').textContent = changed ? '周六 · 19:00' : '周六 · 14:00'
        swap.textContent = changed ? '换回剧场票' : '换成观星票'
      }
      swap.onclick = () => {
        topic(!changed)
        note.textContent = changed ? '新票保留了你的字号和间距。若要再写一行天气状态，你会放哪里？' : '又回到相同主题，可以继续核对尺寸了。'
      }
      next.onclick = () => {
        round = (round+1)%levels.length
        topic(false)
        levels[round].forEach((value,i) => ref.style.setProperty(css[i],value+'px'))
        sliders[0].value = round%2 ? 16 : 27
        sliders[1].value = round%2 ? 26 : 5
        draw()
        note.textContent = '新样张来了。先估一估两项分别偏大还是偏小。'
      }
    }
  }

  const redesign = {
    title:'改版实验，一次改一个地方',
    intro:'朋友说“这个按钮感觉不太对”。他是没看到按钮，还是看到了却不敢点？这两个问题要用不同的办法解决。做三张几乎一样的稿子，找出差别。',
    figure:board(4,'把直觉变成假设','#fce5d9',`
      ${switches(['原版','只改文字','只改颜色'])}
      ${eventCard('继续',true)}
      ${message()}`),
    caption:'先选一版，猜猜按钮按下后会发生什么，再点它核对。三版都立即完成模拟预约，可在图内取消。',
    sections:[
      ['把“怪怪的”换成一个能检查的问题','一位观众看了很久才按“继续”。也许他以为下一步还要选座，也许他根本没注意到那里能点。先记录“停了一会儿，又往回看了一遍”，再问“你当时在找什么”。观察到的动作相同，背后的原因可能完全不同。'],
      ['写一句会被证据推翻的话','假设是你愿意拿出来检查的猜想。例如<strong>“如果按钮写明会预约一张票，第一次来的人应该更容易在点击前说对下一步。”</strong>请留意那句“在点击前”。若只数最终有多少人点过，就不知道他们是理解了，还是碰运气。假如两组都能说对，就该回头找别的原因。'],
      ['让不同的主张各有一张稿','保留一张原版。第二张只把“继续”改为“预约 1 张”，第三张只把按钮换成紫色。按钮的尺寸、位置、周围的字和点击后的结果一致。这样能分别研究措辞和颜色各自带来的变化。要是连海报、字和位置一起换了，即使新稿更受欢迎，也很难知道谁帮了忙。'],
      ['把按钮后面的一步也画出来','“预约 1 张”适用于点击就占好一个位置的情形。若后面还有核对步骤，应写“核对预约信息”。如果还要付款，别把“继续”偷偷当成确认支付。简图中的成功提示写出场次和张数，还能取消，方便当场检查刚才的承诺有没有兑现。'],
      ['看见代价，才算做完比较','文字长了，在狭窄屏幕上可能换行。颜色加重了，可能抢走场次提示的注意力。把三张图都放到手机上看看。正式请人试用时，尽量让每位新手只先看一版，免得他从上一张已经学会了答案。']
    ],
    task:'选一个你常见的“确定”按钮，写下实际发生的动作。保留原稿，另做一版只改动词。先写明什么结果会让你放弃新版，再请人预测点击后的结果。',
    quiz:{q:'想知道“预约 1 张”这句话是否更清楚，应该比较哪两版？',options:['原版与只改文字版','只改颜色版与只改文字版','把所有内容都换掉的两版'],answer:0,why:'原版和只改文字版之间只换了文案。若颜色也跟着变，即使有人更快注意到按钮，也难以判断是哪项变化起了作用。'},
    sources:[['GOV.UK 设计系统 · 如何给按钮命名','https://design-system.service.gov.uk/components/button/'],testing,['Microsoft Research · 实验开始前的设计','https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-pre-experiment-stage/']],
    mount(root) {
      const action = root.querySelector('.prac-action')
      const response = root.querySelector('.prac-response')
      const note = root.querySelector('.prac-note')
      const original = ['继续','预约 1 张','继续']
      let mode = 0, reserved = false
      selectOne(root,i => {
        mode = i
        reserved = false
        action.textContent = original[i]
        action.style.backgroundColor = action.style.borderColor = i===2 ? '#6639ba' : '#20201e'
        response.hidden = true
        note.textContent = ['“继续”之后，是挑座位、核对信息，还是直接占一个位置？','现在只改文字。试着用自己的话说出接下来会发生什么。','现在只改颜色。这个按钮更容易被看到吗？它告诉你按完会怎样了吗？'][i]
      })
      action.onclick = () => {
        reserved = !reserved
        action.textContent = reserved ? '取消预约' : original[mode]
        response.hidden = false
        response.textContent = reserved ? '已模拟预约周六 14:00 场，共 1 张。' : '已取消，本场没有为你保留位置。'
        note.textContent = reserved ? '你刚才猜对了吗？切换版本会重置模拟预约。' : '可以试试另一版。请新朋友操作时，先别透露结果。'
      }
    }
  }

  const metrics = [
    {name:'点过预约', a:70,b:85, text:'B 多了 15 人点进来。可人们进来之后，真的拿到票了吗？'},
    {name:'预约成功', a:60,b:54, text:'B 少了 6 人拿到票。点得多，可能有人进来才发现和预期不同。要另做观察来查原因。'},
    {name:'约错后取消', a:2,b:7,text:'B 多了 5 人因约错而取消。这里的分母仍是各组 100 人。样本很小，先查哪里让人误会。'}
  ]
  const evidence = {
    title:'看懂证据，可用性测试与 A/B',
    intro:'两张海报让人投票，大家都喜欢 B。可如果要知道哪张更能帮人顺利拿到票，还得看看他们做了什么。来读一份虚构的实验记录。',
    figure:board(5,'点击多，真的赢了吗？','#e0eefb',`
      ${switches(metrics.map(m=>m.name))}
      <div class="prac-box prac-data">
        <div class="prac-row"><b class="prac-outcome"></b><span class="prac-key">模拟数据 · 各 100 人</span></div>
        ${['A','B'].map((label,i)=>`
          <div class="prac-bar-row" style="--bar:${i ? '#b6a9ff':'#ffb678'}">
            <b>${label}</b>
            <div><div class="prac-row"><span>${i ? '新版' : '原版'}</span><b class="prac-stat"></b></div>
            <div class="prac-track"><div class="prac-fill"></div></div></div>
          </div>`).join('')}
        <div class="prac-line" role="status"></div>
      </div>
      ${message('每根灰条代表同一组的全部参与者。三个指标中的人会有重叠，不能把它们相加。')}`),
    caption:'按顺序切换三个指标，看看你的判断会不会变。这里另设一场虚构实验，数字仅供读图练习。',
    sections:[
      ['先听，再数','想知道哪里不好用，可以做<strong>可用性测试</strong>。把原型给没见过它的人，说“你想周六带一张票进场，请试着办好”，别说“点底下的预约”。先观察，需要时再问“刚刚你以为会发生什么”。写下他做了什么、说了什么，再另起一行写你的解释。一位朋友卡住就值得排查，但不能说所有人都会卡住。'],
      ['两个班级比赛，怎样才公平','A/B 测试把符合条件的参与者随机分到不同版本，像抽签一样。同一人再次进入尽量仍看到原来那一版。两组在相同时间段面对相同任务。如果让老顾客看 A，新顾客看 B，或者周末只放 B，结果里就混进了熟练程度或日期的影响。'],
      ['先商量好，怎么才算赢','假设这次要让更多人成功约到票。主指标是规定时间里预约成功的人数除以本组参与人数，每人最多算一次。再约定要盯住“约错后取消”的比例，避免为了多拿到几张票而增添误操作。这个用来防止其他体验变差的指标常叫<strong>护栏指标</strong>。'],
      ['分母不同，故事也不同','B 组 100 人中，85 人点过按钮，54 人预约成功。问“所有人里约成的有多少”，答案是 54%。问“点过的人里约成的有多少”，要算 54 ÷ 85，约为 64%。这两道题都对，但分母变了，不能把一个答案拿去回答另一个问题。'],
      ['给偶然留点位置','图里 A 有 60 人成功，B 有 54 人，差 6 个百分点。换一批人，差距也许会变。正式实验要事先根据原来的成功率、想识别的最小变化等估算人数，确定时长和分析方法，检查分组、记录和结果的不确定性。别看到领先就提前停下。练习数据只能提示下一步要查什么，不能宣布哪版一定更好。']
    ],
    task:'替你上一节的改版写张实验卡。列出任务、分组、主指标、分母和一件不希望变糟的事。再写一句不透露按钮位置的邀请语，请一位朋友尝试。',
    quiz:{q:'B 版点击更多，预约成功反而更少。先做什么？',options:['只看点击，马上发布 B','检查数据和分组，按预定目标评估，再观察大家在哪里停下','只挑喜欢 B 的人再测一次'],answer:1,why:'点击是中间动作。先核对实验和真正的目标，再用观察寻找原因。一次小样本的差异还不足以保证结果能重现。'},
    sources:[testing,notes,['GOV.UK · A/B 对照研究','https://www.gov.uk/guidance/ab-testing-comparative-studies'],['Microsoft Research · 实验中的指标与误判','https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-during-experiment-stage/']],
    mount(root) {
      const stats = [...root.querySelectorAll('.prac-stat')]
      const bars = [...root.querySelectorAll('.prac-fill')]
      selectOne(root,i => {
        const m = metrics[i]
        root.querySelector('.prac-outcome').textContent = m.name
        const values = [m.a,m.b]
        values.forEach((v,j) => {
          stats[j].textContent = v + ' 人 · ' + v + '%'
          bars[j].style.width = v + '%'
        })
        root.querySelector('.prac-line').textContent = m.text
      })
    }
  }

  const days = [
    ['带一个问题去采样','今天给谁设计？写下“第一次来的观众，想在周六约一张票”。找两张预约页和一张车票，圈出各自最先读到的内容。','3 张样本，3 条可核对的观察。'],
    ['用线框讲一遍故事','关掉原图，画下从了解活动到拿到票的步骤。用箭头标清每个动作会去哪里。再补一条满座后的路线。','1 张流程图，包含成功和满座两条路。'],
    ['临摹一处，迁移一处','估一估标题和图片的间距，再量一次。把同一套层级用在新场景。把原来很短的活动名换成长名字，检查有没有遮挡。','1 份误差记录，1 张迁移后的草图。'],
    ['选一个最值得改的问题','找出让人迟疑的一处。写下你的猜想，复制原稿，只改一项。写下在什么情况下你愿意放弃新版。','A、B 两版和一条可以验证的猜想。'],
    ['把笔交给第一次来的人','先征得对方同意。给出目标，别教他点哪里。观察他怎么走，用自己的话复述过程，请他核对你有没有理解错。','1 条行为记录，1 句原话，1 个待核实的解释。'],
    ['做一次有根据的修改','从记录里挑出最影响完成任务的问题，改动一处。检查单手操作、大字、窄屏、临时满座和返回后能否继续。','1 张修改稿和改动前后的对照说明。'],
    ['重试，讲给别人听','请没看过稿子的人再试。把效果和你第一天的判断比一比。挑出一个新版本仍然解决不了的问题，写成下一轮练习题。','1 页过程记录和下一轮的问题。']
  ]
  let ephemeralDays = Array(days.length).fill(false)
  const plan = {
    title:'七天做一件作品，再回头看',
    intro:'现在轮到你来设计。用一周时间，把纸飞机剧场的预约页从第一张草图做到能让别人试用。每天留下一件看得见的小成果，最后把七天的证据连起来。',
    figure:board(6,'我的七天练习册','#ffe1e9',`
      <div class="prac-box prac-plan">
        <div class="prac-row"><b>纸飞机剧场</b><span class="prac-count" role="status"></span></div>
        <svg style="width:100%;margin-top:8px" viewBox="0 0 350 85" aria-hidden="true">
          <rect width="350" height="85" rx="10" fill="#d8eafc"/>
          <circle cx="292" cy="23" r="17" fill="#fbce5d"/>
          <path d="M0 55q48-16 102 10t125 2q91-39 123-25v42H0Z" fill="#b4d9bc"/>
          <path d="M7 74Q53 56 69 65t65 3 100 2q58-9 116-13v26H7Q0 83 0 77Z" fill="#85b699"/>
          <path d="M2 34q5-9 15-10 15-18 26 0 13 0 20 10ZM210 24q4-8 14-7 10-15 21 2 6 0 11 5Z" fill="#fff"/>
          <path d="M25 58 75 39 125 48 175 21 225 49 275 57 325 24" stroke="#20201e" stroke-width="1.9" fill="none" stroke-dasharray="4 4"/>
          ${[58,39,48,21,49,57,24].map((y,i)=>`
            <g transform="translate(${25+50*i},${y})" class="prac-stop" fill="#fff" stroke="#20201e" stroke-width="2">
              <circle r="9"/><path d="m-4 0 3 3 5-6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
            </g>`).join('')}
        </svg>
        <div class="prac-days" role="group" aria-label="查看每天的练习">
          ${days.map((d,i)=>`<button type="button">${i+1}</button>`).join('')}
        </div>
        <div class="prac-instructions" aria-live="polite"></div>
        <div class="prac-row" style="margin-top:10px">
          <label><input type="checkbox">这一天已完成</label>
          <button type="button" class="prac-link">下一天 →</button>
        </div>
      </div>
      ${message()}`),
    caption:'点击日期查看任务和当天的交付物，完成后打勾。日程可以按自己的节奏调整，研究和试用环节请给朋友留足时间。',
    sections:[
      ['给自己一道具体的题','纸飞机剧场周六 14:00 有一场免费演出，每人可预约一张。第一次来的观众要能看清时间和地点，预约成功后找回票据，满座时换一天。先做手机小屏幕，再考虑大屏幕怎样利用多出来的空间。你也能把剧场换成学校实际需要的借书、选课或报名页面。'],
      ['把作品画到能走通','至少准备活动详情、成功凭证、我的票和满座四种画面。自己先从头走一次，再从中间进入看看，例如从“我的票”进入，能不能找到开场时间？对比一下网页用键盘选日期和手机用单手选日期，看看哪一步需要分开设计。用纸笔就能试，朋友指到哪里，你就翻到对应的纸。'],
      ['复盘时拿出证据','把第一稿、试用记录和最后一稿排成一行。可以这样写：“我原以为海报太小，朋友却说不知道约上没有。原来成功文字只闪了一下。我把时间、地点和取票入口留在成功页，下次请人关掉页面再找回来。”这是<strong>示例</strong>。写自己的作品时，把实测结果和还没来得及验证的部分分别标清。'],
      ['给下一轮留下问题','问问自己，读者能否说清这是什么、下一步做什么、做完怎样知道成功、走错怎样回来？每个问题都配一条证据。没测过的写“待验证”，别急着给自己打满分。下一周只挑一个最影响体验的地方，带着它重新观察、画图和试用。这样一轮一轮改，叫作迭代。'],
      ['完成作品以后','再看一眼最初让你心动的页面。也许你现在能说出，那张图让你想去剧场，那段留白让你看清时间，那个一直留着的取票入口让你安心。<strong>审美可以从一句“我喜欢”开始。再问一句“它怎样帮到眼前这个人”，你就有了下一张草图。</strong>下一站去星光天文馆，看看明明写在票面上的变化，人为什么会漏掉。']
    ],
    task:'在本节笔记里写一封给下周自己的短信。写出最初想解决的问题、改变想法的一条证据、你保留或舍弃的设计，以及下一次要验证的问题。可在“我的笔记”导出整本练习记录。',
    quiz:{q:'哪句复盘最能帮助你继续进步？',options:['改完的界面看起来更专业','我画了很多稿，所以一定好用','试用者关掉成功页后找不到票，我准备在首页增加“我的票”，再请人试找'],answer:2,why:'最后一句交代了谁遇到什么、准备改哪里、怎样再检查。下次你可以据此判断这次修改是否真的有帮助。'},
    sources:[prototypes,testing,notes],
    mount(root) {
      const key = 'guide:studio-week:v1'
      const buttons = [...root.querySelectorAll('.prac-days button')]
      const stops = [...root.querySelectorAll('.prac-stop')]
      const check = root.querySelector('input')
      const next = root.querySelector('.prac-link')
      const note = root.querySelector('.prac-note')
      let persistent = true
      try {
        const data = JSON.parse(localStorage.getItem(key))
        if (Array.isArray(data) && data.length === days.length) ephemeralDays = data.map(Boolean)
        localStorage.setItem(key, JSON.stringify(ephemeralDays))
      } catch { persistent = false }
      let current = Math.max(0,ephemeralDays.findIndex(v=>!v))
      function update(day) {
        current = day
        const [title, details, outcome] = days[current]
        const count = ephemeralDays.filter(Boolean).length
        buttons.forEach((b,i) => {
          b.setAttribute('aria-pressed',String(i===current))
          b.setAttribute('aria-label',`第 ${i+1} 天，${days[i][0]}，${ephemeralDays[i]?'已完成':'待完成'}`)
          b.dataset.done = String(ephemeralDays[i])
          stops[i].setAttribute('fill',ephemeralDays[i] ? '#7cdda7' : i===current ? '#ffb870' : 'white')
          stops[i].querySelector('path').setAttribute('opacity',ephemeralDays[i] ? '1' : '0')
        })
        root.querySelector('.prac-count').textContent = '完成 ' + count + ' / 7 天'
        root.querySelector('.prac-instructions').innerHTML = `
          <div class="prac-job">第 ${day+1} 天 · ${title}</div>
          <div style="margin-top:9px">${details}</div>
          <div class="prac-line"><b>今天留下</b>　${outcome}</div>`
        next.textContent = current===6 ? '回到第一天' : '下一天 →'
        check.checked = ephemeralDays[day]
        note.textContent = (count===7 ? '七天完成！把做过的选择写进下方的复盘笔记。' : '') + (persistent ? '打卡记录保存在当前浏览器。' : '浏览器未提供本地存储，打卡记录只在当前页面保留。')
      }
      buttons.forEach((btn,i) => btn.onclick = () => update(i))
      next.onclick = () => update((current+1)%days.length)
      check.onchange = () => {
        ephemeralDays[current] = check.checked
        try { localStorage.setItem(key,JSON.stringify(ephemeralDays)) } catch { persistent = false }
        update(current)
      }
      update(current)
    }
  }

  window.book.practice = [sampling,wireframe,imitate,redesign,evidence,plan]
})()
