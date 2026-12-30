// 一间虚构的图书馆，从四家公开资料中学习设计系统。
(() => {
  const style = document.createElement('style');
  style.textContent = `
.sys-board {
  container-type: inline-size; box-sizing:border-box; isolation:isolate; padding:clamp(14px,4%,32px);
  border-radius:20px; font:500 14px/1.55 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
  color:#222220; text-align:left; letter-spacing:normal;
  background-color:var(--sys-paper); background-image:radial-gradient(#21211f1c .85px,transparent .95px);
  background-size:13px 13px;
}
.sys-board * { box-sizing:border-box }
.sys-board button { margin:0; padding:0; cursor:pointer; font:inherit; background:none; border:0; color:inherit }
.sys-board button:disabled { cursor:default }
.sys-board :is(button,input):focus-visible { outline:3px solid #1564bf; outline-offset:3px; box-shadow:0 0 0 3px white }
.sys-board svg { display:block; flex-shrink:0 }
.sys-board b { font-weight:740 }
.sys-sheet { margin:0 auto; max-width:448px; border:1.8px solid; background:#fff; border-radius:18px; padding:16px; box-shadow:3px 4px #222220 }
.sys-row { display:flex; align-items:center; gap:12px }
.sys-spread { justify-content:space-between }
.sys-stack { display:grid; gap:12px }
.sys-sub { color:#575753; font-size:13px }
.sys-head { font-size:18px; font-weight:750; line-height:1.35 }
.sys-pick { display:flex; flex-wrap:wrap; justify-content:center; gap:7px; margin-bottom:16px }
.sys-pick button { min-height:42px; padding:6px 13px; background:#fff; border:1.4px solid #222220; border-radius:22px; font-weight:650 }
.sys-pick button[aria-pressed=true] { background:#222220; color:#fff }
.sys-cover { display:block; width:72px; height:auto; max-width:34%; border-radius:3px; box-shadow:1px 1px white,2px 2px #222220; transform:rotate(-5deg); margin:2px 3px }
.sys-center { text-align:center }
.sys-board .sys-do { background:#222220; color:#fff; font-weight:680; border-radius:11px; padding:8px 15px; min-height:42px }
.sys-board .sys-do:disabled { background:#e4e4e3; color:#696962 }
.sys-lib { max-width:332px; border-radius:28px; padding:14px; border-width:2.5px }
.sys-lib .sys-book { border-radius:15px; background:#f4f3ef; padding:18px 12px; min-height:137px; gap:18px }
.sys-lib .sys-head { font-size:20px }
.sys-lib .sys-flex { flex:1; min-width:0 }
.sys-lib .sys-save { display:inline-flex; gap:5px; padding:6px 12px; background:white; align-items:center; border-radius:24px; min-height:42px; border:1px solid #d4d2c9; color:#1b5386; font-weight:700; margin-top:8px }
.sys-lib .sys-circle { width:44px; height:44px; border-radius:50%; display:grid; place-items:center; color:#1b5386 }
.sys-lib .sys-nav { display:flex; gap:6px; background:#fff; border:1px solid #ddd; border-radius:28px; padding:4px; box-shadow:0 3px 11px #26232013 }
.sys-lib .sys-nav button { flex:1; border-radius:28px; font-weight:650; display:flex; gap:6px; align-items:center; justify-content:center; min-height:44px }
.sys-lib .sys-nav button[aria-pressed=true] { background:#dceeff; color:#164b86 }
.sys-seq { display:flex; align-items:center; justify-content:center; gap:12px; min-height:44px }
.sys-lib .sys-empty { padding:16px 0; text-align:center; color:#575753 }
.sys-board .sys-poster { background:var(--sys-bg); color:var(--sys-ink); padding:19px; border-color:#222220; border-radius:28px }
.sys-board .sys-poster .sys-chip { background:var(--sys-fill); color:var(--sys-text); border-radius:30px; min-height:44px; font-weight:700; padding:8px 20px; margin-top:8px }
.sys-roles { display:flex; justify-content:space-evenly; flex-wrap:wrap; gap:8px; border-top:1px dashed; padding:16px 0 0; margin-top:18px }
.sys-roles > span { display:grid; grid-template-columns:auto 1fr; gap:1px 8px; align-items:center; font-size:13px }
.sys-roles i { height:28px; width:28px; border:1px solid #888; border-radius:50%; grid-row:1/3 }
.sys-roles small { font:12px/1.3 ui-monospace,monospace }
.sys-meter { margin:15px auto 0; max-width:448px; display:flex; align-items:center; gap:12px; justify-content:center; flex-wrap:wrap }
.sys-meter b { font:800 21px/1.3 ui-monospace,monospace; font-variant-numeric:tabular-nums }
.sys-meter span { font-weight:680 }
.sys-grid { max-width:486px }
.sys-grid .sys-filter { font-size:13px; padding:7px 11px; color:#204c88; border:1px solid #a9bfd9; border-radius:8px; min-height:42px }
.sys-grid .sys-filter[aria-pressed=true] { color:white; background:#214e9c }
.sys-grid label { display:flex; align-items:center; gap:10px; min-height:46px; cursor:pointer; border-bottom:1px solid #e4e7ed; padding:0 10px }
.sys-grid label[hidden] { display:none }
.sys-grid label:has(:checked) { background:#e8f1ff }
.sys-grid input { width:18px; height:18px; flex-shrink:0; accent-color:#234e99; margin:0; cursor:pointer }
.sys-grid label > span:last-child { margin-left:auto; font-size:13px }
.sys-grid .sys-tablehead { background:#f4f5f9; border-radius:9px 9px 0 0; font-size:13px; font-weight:650 }
.sys-grid .sys-msg { background:#eef3fc; border-radius:9px; font-size:13px; padding:8px 10px; overflow-wrap:anywhere }
.sys-grid .sys-msg:empty { display:none }
.sys-grid .sys-do:enabled { background:#214e9c }
.sys-grid .sys-count { font-size:14px; font-variant-numeric:tabular-nums }
.sys-blueprint { display:grid; gap:15px; max-width:464px; margin:auto }
.sys-joint { display:flex; gap:8px; align-items:center; justify-content:center; flex-wrap:wrap; font-size:13px }
.sys-joint b { border-radius:8px; background:white; border:1px solid; display:inline-flex; padding:7px 11px; gap:7px; align-items:center; font-family:ui-monospace,monospace }
.sys-joint b i { display:inline-block; width:16px; height:16px; border-radius:5px; background:var(--sys-accent) }
.sys-component { padding:16px 12px; display:grid; gap:16px; border-radius:12px; border:1.5px dashed #7743ab; background:#ffffffad }
.sys-component .sys-row { flex-wrap:wrap; gap:7px }
.sys-blueprint .sys-actions { display:flex; align-items:center; flex-wrap:wrap; gap:12px; justify-content:center }
.sys-blueprint label { display:flex; align-items:center; gap:6px; background:#fff; padding:7px 12px; cursor:pointer; border-radius:9px; min-height:42px; border:1px solid #7c6094 }
.sys-blueprint input { margin:0; width:17px; height:17px; accent-color:#673ca2 }
.sys-board .sys-instance { display:inline-flex; gap:5px; align-items:center; background:var(--sys-accent); color:white; font-weight:650; min-height:44px; padding:8px 13px; border-radius:10px }
.sys-board .sys-instance[aria-pressed=true] { background:#f3f2ef; color:#272624; box-shadow:inset 0 0 0 1px #706c63 }
.sys-board .sys-instance svg { width:17px; height:17px }
.sys-blueprint .sys-head { font-size:16px }
.sys-board .sys-labelled { max-width:382px; padding:14px; display:grid; gap:12px }
.sys-labelled .sys-mark { position:relative; outline-offset:3px; border-radius:8px; padding:6px }
.sys-labelled .sys-on { outline:2px dashed #99531a; background:#fff0ce }
.sys-board .sys-spec { display:flex; gap:12px; align-items:center; justify-content:center; font-weight:680; border-top:1px dashed #aeaa9d }
.sys-board .sys-renew { background:#284892; color:white; border-radius:24px; padding:12px 16px; text-align:center; font-weight:bold }
.sys-board .sys-hint { margin:15px auto 0; max-width:448px; text-align:center; font-weight:650 }
.sys-timeline { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:8px; font-size:13px; margin-bottom:16px }
.sys-timeline span { padding:6px 10px; border:1px solid; border-radius:9px; background:white }
.sys-timeline span[aria-current=step] { font-weight:720; background:#ffca73 }
.sys-trial { max-width:404px }
.sys-trial .sys-action { display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap }
.sys-trial .sys-again { min-height:44px; text-decoration:underline; text-underline-offset:4px }
.sys-trial .sys-do { min-width:7.5em }
.sys-trial .sys-do[aria-disabled=true] { color:#363330; background:#e5e2df }
.sys-trial .sys-notice { --book-size:40px; display:flex; align-items:center; gap:10px; min-height:68px; padding:12px; border-radius:12px; background:#f3f3f0; font-size:14px }
.sys-trial .sys-notice[data-result=ok] { background:#d9f9da }
.sys-trial .sys-notice[data-result=lost] { background:#ffebd8 }
@container (max-width:360px) {
  .sys-sheet { padding:12px }
  .sys-lib .sys-book { gap:12px; padding:14px 10px }
  .sys-board .sys-head { font-size:16px }
  .sys-board .sys-pick { gap:5px }
  .sys-pick button { padding:6px 9px; font-size:13px }
  .sys-board .sys-roles { justify-content:space-around; gap:10px }
  .sys-roles i { height:20px; width:20px }
  .sys-board .sys-poster { padding:14px }
  .sys-board .sys-do { padding:8px 12px }
  .sys-grid label { padding:0 6px }
  .sys-grid .sys-row { gap:8px }
  .sys-board .sys-seq { gap:5px }
  .sys-board .sys-meter { gap:6px }
  .sys-board .sys-joint { gap:5px }
  .sys-board .sys-joint b { padding:7px }
  .sys-board .sys-instance { font-size:13px; padding:7px 10px }
  .sys-board .sys-cover { width:58px }
  .sys-board .sys-component { padding:14px 8px }
  .sys-board .sys-component .sys-sub { display:none }
}
`;
  document.head.appendChild(style);

  const board = (color, body) => `<div class="sys-board" style="--sys-paper:${color}">${body}</div>`;
  const pick = (name, labels) => `<div role="group" aria-label="${name}" class="sys-pick">${labels.map((label, i) =>
    `<button type="button" aria-pressed="${i === 0}">${label}</button>`).join('')}</div>`;
  function switchDemo(root, draw) {
    const items = [...root.querySelectorAll('.sys-pick button')];
    items.forEach((btn, i) => btn.addEventListener('click', () => {
      items.forEach(el => el.setAttribute('aria-pressed', el === btn));
      draw(i);
    }));
    draw(0);
  }

  const icons = {
    star:'<path d="m12 2 3 6.35 7 .9-5 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5-5 7-.9z"/>',
    library:'<path d="M3 4v16h4V4zm8 0v16m3-15 4-1 4 15-4 1z"/>',
    prev:'<path d="m15 5-7 7 7 7"/>',
    next:'<path d="m9 5 7 7-7 7"/>',
    bookmark:'<path d="M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4z"/>',
    check:'<path d="m3 13 6 6L21 5"/>',
    link:'<path d="M2 12h20m-7-6 7 6-7 6"/>'
  };
  const icon = (name, fill='none') => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  const art = [
    `<path fill="#c8b9ff" d="M0 0h76v100H0z"/>
    <path fill="#fff3c4" d="M51 16A22 22 0 1 0 63 49Q33 49 51 16Z"/>
    <path d="M20 67h42m-30 8h18M14 10h17M14 14h8M58 29h9m-4-5v10M17 43h8m-4-4v8" fill="none"/>
    <circle cx="35" cy="37" r="1.2"/><path d="M32 43q3 4 7 0" fill="none"/>
    <path d="M0 97Q18 74 43 92Q68 82 76 87v13H0" fill="#493c8d"/>`,
    `<path fill="#ffc099" d="M0 0h76v100H0z"/>
    <circle fill="#fff2bd" cx="45" cy="29" r="17"/><path d="m7 78 18-36 9 11 10-17 32 42" fill="#5aaa78"/>
    <path d="M17 22q5-1 6 5 4-6 9-4M56 44l6-2 5 2" fill="none"/>
    <path d="M0 73q28-9 76 0v29H0" fill="#9bc8ff"/><path d="M17 81h12m9 8h17m-4-11h12" fill="none"/>`,
    `<path fill="#ffe176" d="M0 0h76v100H0z"/>
    <path d="M43 96Q47 49 29 26M42 73Q9 70 16 41q25 2 26 32M43 59Q39 26 64 21q9 27-21 38M43 93q0-29 22-27-1 24-22 27Z" fill="#14966b"/>
    <path d="M32 28Q14 37 16 18q7-12 15 1 7-13 14-3 5 15-13 12" fill="#ff8766"/>
    <circle cx="31" cy="25" r="4" fill="white"/>`
  ];
  const cover = (i=0) => `<svg viewBox="0 0 76 100" class="sys-cover" aria-hidden="true" stroke="#222220" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6">${art[i]}<path fill="#1919141a" d="M0 0h7v100H0z"/><rect x="1" y="1" width="74" height="98" fill="none" rx="2"/></svg>`;
  const names = ['月亮来信','沿河旅行','种子日记'];
  const apple = 'https://developer.apple.com/design/human-interface-guidelines/';
  const colorRoles = 'https://m3.material.io/styles/color/the-color-system/';
  const figmaStory = 'https://www.figma.com/blog/figma-pattern-library/';
  const arco = 'https://arco.design/docs/spec/philosophy';
  const testing = 'https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing';

  function contrast(a, b) {
    const luminance = hex => {
      const rgb = hex.slice(1).match(/../g).map(s => parseInt(s, 16) / 255)
        .map(n => n <= 0.04045 ? n/12.92 : ((n + 0.055)/1.055)**2.4);
      return rgb[0]*0.2126 + rgb[1]*0.7152 + rgb[2]*0.0722;
    };
    const x = luminance(a), y = luminance(b);
    return (Math.max(x,y) + 0.05) / (Math.min(x,y) + 0.05);
  }

  window.book.systems = [
    {
      title:'Apple 的标签栏该放什么？',
      intro:'给小小图书馆做一个 iPhone 应用。你在书架上看见《月亮来信》，想先记下来，明天再读。“收藏这本书”和“去看收藏夹”，这两件事要放在同一个地方吗？',
      figure:board('#daeaff', `
        <div class="sys-sheet sys-lib sys-stack">
          <div class="sys-row sys-spread"><b class="sys-head">书架</b><span class="sys-sub"></span></div>
          <div class="sys-book sys-row">
            <div class="sys-art"></div>
            <div class="sys-flex">
              <b class="sys-head"></b>
              <div><button type="button" class="sys-save" aria-pressed="false"></button></div>
            </div>
          </div>
          <div class="sys-seq">
            <button type="button" class="sys-circle" aria-label="上一本">${icon('prev')}</button>
            <span class="sys-sub" aria-live="polite"></span>
            <button type="button" class="sys-circle" aria-label="下一本">${icon('next')}</button>
          </div>
          <div role="group" aria-label="图书馆栏目" class="sys-nav">
            <button type="button" aria-pressed="true">${icon('library')}书架</button>
            <button type="button" aria-pressed="false">${icon('star')}收藏夹</button>
          </div>
        </div>`),
      mount(root) {
        const one = s => root.querySelector(s);
        const tabs = [...root.querySelectorAll('.sys-nav button')];
        const save = one('.sys-save');
        const shelf = [0,1,2], saved = [], positions = [0,0];
        let tab = 0;
        const currentList = () => tab === 0 ? shelf : saved;
        function draw() {
          const list = currentList();
          positions[tab] = Math.max(0, Math.min(positions[tab], list.length - 1));
          const i = list[positions[tab]], on = saved.includes(i);
          tabs.forEach((el,t) => el.setAttribute('aria-pressed',t === tab));
          one('.sys-row .sys-head').textContent = tab ? '收藏夹' : '书架';
          one('.sys-row .sys-sub').textContent = '已收藏 ' + saved.length + ' 本';
          one('.sys-art').innerHTML = i === undefined ? icon('star') : cover(i);
          one('.sys-art').style.width = i === undefined ? '24px' : '30%';
          const artEl = one('.sys-art svg');
          artEl.style.maxWidth = '100%';
          one('.sys-flex .sys-head').textContent = i === undefined ? '还没有藏书' : names[i];
          save.innerHTML = i === undefined ? '去书架' : icon('star',on?'#ffdc64':'none') + (on?'取消收藏':'收藏本书');
          if (i === undefined) save.removeAttribute('aria-pressed');
          else save.setAttribute('aria-pressed', on);
          one('.sys-seq span').textContent = i === undefined ? '先选一本喜欢的书' : `${names[i]} · ${positions[tab]+1} / ${list.length}`;
          root.querySelectorAll('.sys-circle').forEach(b => b.disabled = list.length <= 1);
          one('.sys-seq').style.opacity = list.length <= 1 ? '.75' : '1';
        }
        tabs.forEach((btn, t) => btn.addEventListener('click', () => { tab = t; draw(); }));
        root.querySelectorAll('.sys-circle').forEach((btn, index) => btn.addEventListener('click', () => {
          const n = currentList().length;
          if (n) positions[tab] = (positions[tab] + (index ? 1 : -1) + n) % n;
          draw();
        }));
        save.addEventListener('click', () => {
          const id = currentList()[positions[tab]];
          if (id === undefined) tab = 0;
          else if (saved.includes(id)) saved.splice(saved.indexOf(id),1);
          else saved.push(id);
          draw();
        });
        draw();
      },
      caption:'先收藏一本，再翻到下一本。去“收藏夹”逛一圈，回“书架”看看，刚才读到哪儿了？图中是本书绘制的简化示意。',
      sections:[
        ['先认识设计系统','想象四个人一起盖图书馆。若每个人都发明自己的路牌，换个楼层就得重新认路。大家可以一起约好三件事。哪些路牌能直接拿来用？什么时候用哪块？遇到新的房间，为什么这样选？可反复用的零件叫<strong>组件</strong>，用法和理由写成<strong>规范</strong>。把它们整理起来，经常检查和更新，就有了设计系统的雏形。'],
        ['把图书馆画成地图','图书馆有好几个房间。书架和收藏夹是两个<strong>目的地</strong>，人可以进去逛，也能原路回来。“收藏本书”像往一本书上贴星星，是一次<strong>操作</strong>。如果把三个词平排在底部，按星星时，有人会等着房间切换，有人会等着星星亮起来。光靠图标，解不开两种期待。'],
        ['从平台习惯里借力','Apple 的人机界面指南（HIG）教我们借用人们已经学会的习惯。标签栏负责在顶层栏目间切换，各栏尽量保留自己刚才的位置。操作则跟着它影响的对象走，可以放在书旁，或收进当前页面的工具栏。这样，“收藏夹”即使空着也能打开，里面告诉你如何放进第一本书。'],
        ['好看的层次，也在讲谁管谁','把书封和书名放在同一张纸上，把导航放在另一层。眼睛就容易看出，翻书时哪些内容会换，哪个位置一直能带我回去。在支持 Liquid Glass 的系统里，Apple 用这种材质区分悬浮的操作、导航与底下的内容。每张书封都镀上亮边，会冲淡这层区别。先用普通色块检查结构，再挑材质。'],
        ['拿一根手指和大号字试试','把字号调大，让书名换行，给整张卡片长高的空间。带着一只手拿书包时，试试另一只手能否点中收藏。再请同学先说“按它后会发生什么”，然后动手。若对方找对了图标却猜错结果，就该重看位置和动词。']
      ],
      task:'把“下载”“下载记录”“搜索书名”“归还此书”写到纸条上，分别摆进目的地和操作两栏。想一想，能长期停留的“搜索页”和“搜索这一个词”有何区别？',
      quiz:{q:'书架上的书还没被收藏过。底部的“收藏夹”怎样处理更容易让人学会？',options:['暂时换成“收藏本书”','保留入口，进去后说明怎么添加','先把入口藏起来'],answer:1,why:'空房间也有房门。稳定的入口让人记得在哪里找，空状态还可以教人完成第一次收藏。'},
      sources:[['Apple · 设计原则',apple+'design-principles/'],['Apple · 标签栏',apple+'tab-bars'],['Apple · 材质与层次',apple+'materials'],['Apple · 布局与动态字体',apple+'layout']]
    },
    {
      title:'Google 的颜色有分工',
      intro:'清早和睡前，你都想读《种子日记》。把页面调暗，白天的深绿色按钮换成浅绿色，白色按钮字却看不清了。是绿色选错了吗？',
      figure:board('#e2f3d9', `
        ${pick('颜色搭配',['白天','夜晚','夜晚配错字色'])}
        <div class="sys-sheet sys-poster">
          <div class="sys-row">
            ${cover(2)}
            <div>
              <div class="sys-head">种子日记</div>
              <div>自然观察 · 12 页</div>
              <button type="button" class="sys-chip" aria-pressed="false">加入书单</button>
            </div>
          </div>
          <div class="sys-roles">
            <span><i style="background:var(--sys-fill)"></i><b>按钮底色</b><small></small></span>
            <span><i style="background:var(--sys-text)"></i><b>按钮字色</b><small></small></span>
          </div>
        </div>
        <div class="sys-meter" role="status"></div>`),
      mount(root) {
        const panel = root.querySelector('.sys-poster');
        const chip = root.querySelector('.sys-chip');
        chip.addEventListener('click', () => {
          const add = chip.getAttribute('aria-pressed') === 'false';
          chip.setAttribute('aria-pressed',add);
          chip.textContent = add ? '已加入 ✓' : '加入书单';
        });
        switchDemo(root,i => {
          const [bg,ink,fill,letter] = [
            ['#F4F9EF','#172018','#176646','#FFFFFF'],
            ['#13241C','#E7F8EC','#91E6B8','#003923'],
            ['#13241C','#E7F8EC','#91E6B8','#FFFFFF']
          ][i];
          Object.entries({bg,ink,fill,text:letter}).forEach(([k,v]) => panel.style.setProperty('--sys-'+k,v));
          panel.querySelectorAll('small').forEach((el,t) => el.textContent = t ? letter : fill);
          const score = contrast(fill,letter);
          root.querySelector('.sys-meter').innerHTML = `<b>${score.toFixed(2)}∶1</b><span>${score>=4.5?'✓ 达到':'× 低于'}普通文字 AA 门槛</span>`;
        });
      },
      caption:'切到夜晚，再试试只换错一个颜色。下方实时计算按钮文字与底色的对比度。这里的色值是教学配色。',
      sections:[
        ['从一支画笔到一套分工','想象校运会的接力队。队员今天穿绿衣，明天可以穿紫衣，但起跑、交棒、冲线各由谁来做，大家得清楚。Google 的 Material Design 3 把颜色、文字样式和形状整理成可复用的主题。单看颜色，每种用途都有一个<strong>角色</strong>。主题规定各角色今天穿什么色，组件只需知道该请谁来。'],
        ['读懂三个名字就能检查一屏','页面底色可以找 Surface，表面上的正文找 On Surface。重要的实心按钮可以找 Primary，它上面的字和图标找 On Primary。看到 On，就追问“写在哪块底色上？”遇到浅底容器 Primary Container，要找对应的 On Primary Container。只因为都叫“主色”就混搭，换主题时可能读不清。'],
        ['换一张壁纸，为什么颜色会跟着变？','在支持动态取色的 Android 12 及以上设备上，采用这项功能的应用可以从壁纸等来源获得配色，再选取适合明暗主题的一套角色。没有这项能力时，应用也可以提供自己的日间和夜间方案。个性来自不同颜料，秩序来自稳定分工。错误消息还要配文字或图标，免得只能靠颜色猜。'],
        ['把同一份分工带去大屏幕','换屏幕也能沿用“保留角色、改变外形”的思路。Android 的 Material 3 自适应导航可以在紧凑的窗口底部放导航栏，窗口变宽时换成侧边导航轨。书架和收藏夹仍是熟悉的两个去处。手握平板两侧时，靠近一侧的入口更容易够到。试着旋转设备，检查当前栏目、选中的书和阅读位置有没有丢失。'],
        ['给眼睛一把尺','网页无障碍指南 WCAG 2.2 的 AA 级要求一般大小的普通文字与背景对比度至少为 4.5∶1。它比较的是两种颜色经过换算后的相对亮度。纯黑配纯白是 21∶1，完全相同的两色是 1∶1。图中只检查按钮字色这一项，达标后仍要看字重、字号，以及照片、阴影或半透明背景会不会改变实际底色。']
      ],
      task:'画出同一张书卡的明暗两版。给底色、正文、按钮底、按钮字分别贴上角色名。盖住色值，看看朋友能否凭角色把它们配回去。',
      quiz:{q:'夜间主题中，浅绿按钮上的白字糊成一团。最先查哪里？',options:['按钮是否足够圆','书封是否要降低饱和度','按钮字色是否随底色切换，并检查对比度'],answer:2,why:'按钮和上面的字是一对。修正相应的角色映射，还能帮所有使用这对角色的地方一起变清楚。'},
      sources:[['Google · Material 3 颜色角色',colorRoles],['Android · 自适应导航','https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation'],['Android · Material 3 主题与动态取色','https://developer.android.com/develop/ui/compose/designsystems/material3'],['W3C · 最低文字对比度','https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum']]
    },
    {
      title:'字节跳动的表格怎样防错？',
      intro:'轮到你当小馆长，要把两本自然类的书摆上展架。书多得看不完，先勾了一本又切换分类。藏起来的那一本也会被摆上去吗？',
      figure:board('#dfeaff', `
        <div class="sys-sheet sys-grid sys-stack">
          <div class="sys-row sys-spread">
            <b class="sys-head">布置展架</b>
            <button type="button" class="sys-filter" aria-pressed="false">只看自然类</button>
          </div>
          <div class="sys-table">
            <label class="sys-tablehead"><input type="checkbox">全选可见项<span>分类</span></label>
            ${names.map((name,i) => `<label><input type="checkbox">${name}<span>${i?'自然':'童话'}</span></label>`).join('')}
          </div>
          <div class="sys-row sys-spread">
            <span class="sys-count" aria-live="polite"></span>
            <button type="button" class="sys-do" disabled>预览展架</button>
          </div>
          <div class="sys-msg" role="status"></div>
        </div>`),
      mount(root) {
        const filter = root.querySelector('.sys-filter');
        const [all,...items] = root.querySelectorAll('.sys-grid input');
        const preview = root.querySelector('.sys-do');
        const note = root.querySelector('.sys-msg');
        const visible = () => items.filter(el => !el.parentElement.hidden);
        const chosen = () => items.filter(el => el.checked);
        function draw() {
          const shown = visible(), n = chosen().length;
          const checked = shown.filter(el => el.checked).length;
          all.indeterminate = checked > 0 && checked < shown.length;
          all.checked = checked === shown.length;
          preview.disabled = !n;
          root.querySelector('.sys-count').textContent = '已选 ' + n + ' 本' + (n > checked ? '，含隐藏 ' + (n - checked) + ' 本' : '');
          note.textContent = n > checked ? '有书被筛选藏起来了。关闭“只看自然类”可检查全部勾选。' : '';
        }
        filter.addEventListener('click', () => {
          const active = filter.getAttribute('aria-pressed') === 'false';
          filter.setAttribute('aria-pressed', active);
          items[0].parentElement.hidden = active;
          draw();
        });
        all.addEventListener('change', () => { visible().forEach(el => el.checked = all.checked); draw(); });
        items.forEach(el => el.addEventListener('change',draw));
        preview.addEventListener('click', () => {
          note.textContent = '将展出 ' + chosen().length + ' 本，分别是' + chosen().map(el => '《'+names[items.indexOf(el)]+'》').join('、') + '。';
        });
        draw();
      },
      caption:'勾选《月亮来信》，开启“只看自然类”，再全选可见项。猜一猜预览里有几本。留意表头的小横线和底部计数。',
      sections:[
        ['先认清两套工具','字节跳动有多套公开的设计资源。Arco Design 主要服务于中后台产品，也就是馆员整理藏书、店员处理订单这类工作用的软件。Semi Design 由抖音前端团队和 MED 产品设计团队打造，也关注企业应用。它们都能帮助团队复用常见方案。手机上刷短视频的页面有自己的任务，不能拿这两套资料推断它的全部规则。'],
        ['从 Arco 学到的提问','Arco 把清晰、一致和有韵律的表达放在一起看。拿“及时反馈”和“预防错误”两条原则检查表格。勾选后，行底色和底部数字一起变化。部分选中时，表头画短横线。切到自然类，童话书离开视野，数字旁边明确说出隐藏了几本。节奏整齐的行帮助眼睛横着读，变化的信号帮人及时发现异常。'],
        ['从 Semi 学到的分工','Semi 希望把稳定的默认做法和按需定制结合起来。想象一辆自行车，刹车得可靠，座位要能调高低。它的表格组件提供勾选行等能力，主题工具还可以调整颜色、间距等设计变量。组件像一把尺，能让每页的勾选框长得一样、操作相近。究竟“全选”指本页、当前筛选结果，还是所有藏书，仍要由做图书馆的人决定。图中的规则是本书的选择，改筛选保留旧选择，表头只改可见项，预览包含全部已选项。'],
        ['越是批量，越要看清范围','跨分类策展时，保留选择省去来回查找。若工作是逐班发放图书，切班时保留上一班可能造成错发。可以让每个班的选择独立，并在提交前写清班名、数量和名单。找两位馆员分别试一遍，记录他们预期的名单和真实名单有几处差异，先解决错选，再比较速度。']
      ],
      task:'在图中试着只展出《沿河旅行》和《种子日记》。再写一个版本，让切换分类时自动清空旧选择。说说这样会帮到谁，又会让谁白忙一次。',
      quiz:{q:'有一本选中的童话被筛选隐藏了。点“全选可见项”后，为什么总计会比可见行数多？',options:['之前选的童话仍在总名单里','系统把表头也当成一本书','一行自然类图书会计算两次'],answer:0,why:'筛选决定哪几行能看见，勾选决定谁会进名单。两种状态各有范围，要分别告诉操作者。'},
      sources:[['Arco · 系统介绍','https://arco.design/docs/en-US/spec/introduce'],['Arco · 设计原则',arco],['Semi · 团队与设计理念','https://semi.design/zh-CN/start/introduction'],['Semi · 表格与行选择','https://semi.design/zh-CN/show/table']]
    },
    {
      title:'Figma 怎样让组件一起变？',
      intro:'学校给图书馆换了新馆徽。书架和搜索结果里的收藏按钮都要改色，已经收藏的书又得保持原样。要把每个页面都翻出来改一遍吗？',
      figure:board('#eae0ff', `
        ${pick('主操作色',['蓝莓色','松叶色','葡萄色'])}
        <div class="sys-blueprint">
          <div class="sys-joint" role="status"><b><i></i><span></span></b>${icon('link')}<b>主操作底色</b></div>
          <div class="sys-component">
            <div class="sys-row sys-spread"><b>收藏按钮</b><span class="sys-sub">两个实例，共用一套规则</span></div>
            ${['书架','搜索结果'].map((place,i) => `
              <div class="sys-row sys-spread">
                <div><span class="sys-sub">${place}</span><div class="sys-head">${names[i]}</div></div>
                <button type="button" class="sys-instance" aria-pressed="false"></button>
              </div>`).join('')}
          </div>
          <div class="sys-actions">
            <label><input type="checkbox" checked>显示图标</label>
            <label><input type="checkbox">长文案</label>
          </div>
        </div>`),
      mount(root) {
        const demo = root.querySelector('.sys-blueprint');
        const [show, long] = demo.querySelectorAll('input');
        const buttons = [...demo.querySelectorAll('.sys-instance')];
        function draw() {
          buttons.forEach((el,i) => {
            const on = el.getAttribute('aria-pressed') === 'true';
            const label = on ? (long.checked?'已加入收藏夹':'已收藏') : (long.checked?'加入收藏夹':'收藏');
            el.innerHTML = (show.checked ? icon(on?'check':'bookmark') : '') + label;
            el.setAttribute('aria-label',label + '，' + names[i]);
          });
        }
        buttons.forEach(el => el.addEventListener('click', () => {
          el.setAttribute('aria-pressed',el.getAttribute('aria-pressed') === 'false');
          draw();
        }));
        [show,long].forEach(el => el.addEventListener('change',draw));
        switchDemo(root,i => {
          const paint = ['#254998','#14624B','#7031A4'][i];
          demo.style.setProperty('--sys-accent',paint);
          demo.querySelector('.sys-joint span').textContent = paint;
        });
        draw();
      },
      caption:'先收藏其中一本，再换主操作色。两个按钮为什么只变了一个？勾选“长文案”，检查同一套规则能照顾几种情况。',
      sections:[
        ['Figma 自己也遇到了这个问题','Figma 是设计工具，也是一款需要设计的产品。团队回顾 UI3 改版时说，设计稿的颜色和工程师维护的表格曾经容易不同步。后来，设计师和工程师配对建设内部系统 Figma Pattern Library，简称 FPL。他们从复选框等基础控件做起，梳理使用频率和无障碍影响，再推进复杂组件。这是他们自己的做法，你的产品可以按自己的任务来排先后。'],
        ['给同一桶油漆贴两层标签','底层写着蓝色的具体色值，上一层写“主操作底色”。后者通过引用找到前者，就像按书架编号找书。给颜色、间距这类设计决定一个能反复使用的名字，常叫<strong>设计令牌（Design Token）</strong>。Figma 的变量可以保存这些值，让不同主题下的同一个名字指向不同颜色。'],
        ['一个模具，两块饼干','主组件规定按钮的结构。把它放进书架和搜索结果，得到两个<strong>实例</strong>。可以用变体表达普通与已收藏两种外观，用文字属性修改名称，用一个开关决定图标是否显示。图里，普通按钮用主操作底色，已收藏按钮用中性色。切换主题时，只有引用主操作色的地方才跟着换。两本书分别记录自己的收藏状态。'],
        ['设计稿怎样走到真页面','FPL 团队让设计变量的改动自动生成代码变更请求，经过审查再合并。还用 Code Connect 把设计组件和可用的代码示例联系起来。做小项目也能学这一点。先把“什么能改、什么必须保持”写在组件边，再让搭档拿两个真实页面试装。尤其要检查长名字、窄屏和键盘焦点。']
      ],
      task:'给“借阅”按钮列三种状态。将按钮文案、是否显示图标、能不能再次点击分成三列填进去。想想哪些由设计属性决定，哪些要由借阅记录决定。',
      quiz:{q:'产品想换主色，但同样是蓝色的海洋插图要保留。怎么改最稳妥？',options:['全局搜旧色值，全部替换','只让“主操作底色”改为引用新色','把所有按钮从主组件分离后再改'],answer:1,why:'碰巧同色的东西可能用途不同。按用途改引用可以限定影响范围，插图继续用自己的颜色。'},
      sources:[['Figma · 内部设计系统 FPL 的重建',figmaStory],['Figma · 组件属性与变体','https://help.figma.com/hc/en-us/articles/5579474826519-Explore-component-properties'],['设计令牌社区组 · 格式与引用','https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/']]
    },
    {
      title:'四种视角看同一张借书卡',
      intro:'“这周看不完了，我还能多借七天吗？”小读者只问了一个问题。把前四节的资料带到同一张桌子上，你可以从四个方向检查这张卡。',
      figure:board('#fff0cc', `
        ${pick('检查视角',['Apple','Google','字节跳动','Figma'])}
        <div class="sys-sheet sys-labelled">
          <div class="sys-mark sys-row sys-spread"><b class="sys-head">我的借阅</b><span class="sys-sub">共 1 本</span></div>
          <div class="sys-row">
            ${cover(1)}
            <div>
              <b class="sys-head">沿河旅行</b>
              <div class="sys-sub">可续借 1 次</div>
            </div>
          </div>
          <div class="sys-mark sys-row sys-spread">
            <div>原到期日<br><b>5 月 18 日</b></div>
            ${icon('link')}
            <div>续借后<br><b>5 月 25 日</b></div>
          </div>
          <div class="sys-mark"><div class="sys-renew">续借 7 天</div></div>
          <div class="sys-spec sys-mark">${icon('bookmark')}组件 · 续借按钮 / 可用</div>
        </div>
        <div class="sys-hint" role="status"></div>`),
      mount(root) {
        const parts = [...root.querySelectorAll('.sys-mark')];
        switchDemo(root,i => {
          parts.forEach((el,k) => el.classList.toggle('sys-on',k === [0,2,1,3][i]));
          root.querySelector('.sys-hint').textContent = [
            '去“我的借阅”看书，在具体书卡上办续借。','白字配深蓝按钮。换到夜间，要检查这两种颜色。','把改动前后的日期摆在一起，确认前就能预见结果。','给组件和状态起名字，让设计稿与代码说同一种话。'
          ][i];
        });
      },
      caption:'切换上方的观察视角，找到卡片里的虚线框。这是本书综合公开资料绘制的拆解图，最下面一行是给设计师的批注。',
      sections:[
        ['四本手册，先看封面再翻页','Apple HIG 面向 Apple 平台的体验。Material 3 提供一套包含主题、组件和交互的设计系统。Arco 与 Semi 为复杂的工作场景提供规范与可复用的前端组件。Figma 的 FPL 则让我们看见一家团队如何维护自己的产品。它们涉及的范围有重叠，下面挑出每套资料中对续借有帮助的一点。'],
        ['第一遍，从人走的路看','“我的借阅”是可以反复回来的地方，“续借”要作用在某一本书上。按 Apple 的导航思路，把它们分开。再用 Arco 的防错思路向前多想一步。今天是 5 月 12 日，续借七天，有人会从今天开始算。图书馆按原到期日顺延，直接画出 18 日到 25 日，误解就有机会在提交前消失。'],
        ['第二遍，从团队怎么做看','借用 Material 的颜色角色，让按钮底色和字色成对。再借用 FPL 的协作思路，在设计稿和实际页面上核对同一个组件。可续借、正在办理、达到次数上限，三种情况由什么条件决定？到了上限时，界面能解释原因吗？把这些约定写出来，才有办法逐项检查。'],
        ['遇到冲突时怎样选','馆员电脑上并排看 30 本书，表格便于逐行对日期。小读者拿手机只想续借一本，书卡更有空间写清新日期。两端可以保留同样的书名、日期算法和成功回执。再用相同的任务观察两端分别在哪里停顿。若有人续错了书，先改书与动作的对应关系，再调圆角。']
      ],
      task:'换成“归还”任务，依次写四张便签。第一张写入口在哪，第二张写关键颜色配对，第三张写最怕发生的错误，第四张写哪些组件能复用。',
      quiz:{q:'同一家图书馆的手机端用卡片，馆员电脑端用表格。怎样判断这两套界面是否协调？',options:['量一量两个圆角是否完全相等','强制把电脑端也改成单列书卡','核对词义、日期和结果，再看各自任务能否顺利完成'],answer:2,why:'同样的词应传达同样的意思，同一个动作应得到可预期的结果。容器和排列可以适应屏幕与任务。'},
      sources:[['Apple · 标签栏',apple+'tab-bars'],['Google · 颜色角色',colorRoles],['Arco · 防错与反馈',arco],['Figma · 系统协作',figmaStory]]
    },
    {
      title:'动手写一页能检验的规范',
      intro:'小读者按了“续借”，地铁恰好钻进隧道。屏幕上转了几圈，书究竟借好了没有？用这次小事故，给图书馆写一页新规范。',
      figure:board('#ffdfcb', `
        ${pick('模拟网络情况',['正常回信','回信丢失'])}
        <div class="sys-timeline"><span>待办理</span>${icon('link')}<span>办理中</span>${icon('link')}<span>看结果</span></div>
        <div class="sys-sheet sys-stack sys-trial">
          <div class="sys-row">${cover(1)}
            <div><b class="sys-head">沿河旅行</b><div class="sys-due"></div></div>
          </div>
          <div role="status" class="sys-notice"></div>
          <div class="sys-action">
            <button type="button" class="sys-do">续借 7 天</button>
            <button type="button" class="sys-again">重新演示</button>
          </div>
        </div>`),
      mount(root,flip) {
        const go = root.querySelector('.sys-do'), msg = root.querySelector('.sys-notice');
        const due = root.querySelector('.sys-due');
        const labels = root.querySelectorAll('.sys-timeline span');
        let timer, mode, phase;
        function draw(next) {
          phase = next;
          const step = phase === 'ready' ? 0 : ['wait','check'].includes(phase) ? 1 : 2;
          labels.forEach((el,i) => el.setAttribute('aria-current', i === step ? 'step' : 'false'));
          labels[2].textContent = ({lost:'待核实',ok:'已办理'})[phase] || '看结果';
          due.textContent = phase === 'ok' ? '到期日 · 5 月 25 日' : '原到期日 · 5 月 18 日';
          msg.dataset.result = phase;
          msg.textContent = ({
            ready:'从原到期日顺延 7 天，可借至 5 月 25 日。',
            wait:'正在续借，请稍候。请勿重复提交。',
            lost:'没收到回信，结果还不确定。请先查借阅记录。',
            check:'正在读取借阅记录……',
            ok:'续借成功。请在 5 月 25 日或之前归还。'
          })[phase];
          if (step === 1) msg.insertAdjacentHTML('afterbegin',flip);
          go.setAttribute('aria-busy', step === 1);
          go.setAttribute('aria-disabled', !['ready','lost'].includes(phase));
          go.textContent = ({ready:'续借 7 天',wait:'办理中…',lost:'查借阅记录',check:'查询中…',ok:'已续借 ✓'})[phase];
        }
        function reset() { clearTimeout(timer); draw('ready'); }
        root.querySelector('.sys-again').addEventListener('click',reset);
        go.addEventListener('click', () => {
          if (!['ready','lost'].includes(phase)) return;
          const checking = phase === 'lost';
          draw(checking?'check':'wait');
          timer = setTimeout(() => {
            if (go.isConnected) draw(checking || mode === 0 ? 'ok' : 'lost');
          }, 1150);
        });
        switchDemo(root,i => { mode = i; reset(); });
        return () => clearTimeout(timer);
      },
      caption:'分别在两种情况下办理续借。图中假设图书馆都已记账，第二次只丢了回信。试着查记录，看新日期究竟是哪天。',
      sections:[
        ['第一行，写清谁在什么时候要做什么','“按钮要好看”很难检查。换成“读者想延长这本书的借期，提交前要知道新日期，提交后要能确认是否办成”。接着画出最小的样子。书名和原日期帮人核对对象，新日期用来预告结果，按钮上的动词说明按下去就会办理。'],
        ['第二行，每个状态配一句话和一个动作','待办理时显示“续借 7 天”。提交后改成“办理中”，避免重复提交。收到成功回执，就显示新到期日。明确被拒时，写出“已达续借上限”，并告诉读者何时归还。若只是没收到回信，结果仍然未知。先让读者查记录，确认没有办成且还能续借时，才提供重试。把这条岔路画出来，就能发现一张成功截图漏掉了多少决定。'],
        ['第三行，写一个可能被推翻的猜想','猜想是“把‘出错了’改成‘结果待核实，请查借阅记录’，会让更多人先查记录”。做两份原型，保留相同的按钮和位置，只改这句提示。请没见过原型的人各自随机试其中一份。给任务时只说“你想知道最晚哪天还书”，别说“请查记录”。'],
        ['第四行，把证据留给下一位设计师','每人记三项，第一次按了哪里、能否说对还书日、有没有求助。假设甲版 5 人中 2 人先查记录，乙版 5 人中 4 人先查。这组虚构的小样本值得继续调查，还不足以宣布乙版对所有人都更好。若查到记录却看不懂日期，下一轮就改日期表达。把适用范围、试验发现和改动理由一起收进规范。']
      ],
      task:'在纸上补画第四种结局“本书已被预约，无法续借”。写清旧日期是否改变、读者还有什么选择。请同学指出他看完后打算做什么，再修订一次。',
      quiz:{q:'只想确认“结果待核实”这句话有没有帮助，哪种试法最容易解释结果？',options:['保持其余条件一致，随机分配文案并记录首次动作','同时改文案、颜色、位置，统计喜欢哪一版','先告诉大家正确路径，再看他们能否照着做'],answer:0,why:'只改文案更容易分清变化的原因。记录实际动作，再检查能否说对日期，才知道用户有没有真正完成任务。'},
      sources:[['GOV.UK · 制作交互原型','https://www.gov.uk/service-manual/design/making-prototypes'],['GOV.UK · 主持可用性测试',testing],['GOV.UK · 完成确认与下一步','https://design-system.service.gov.uk/patterns/confirmation-pages/'],['Arco · 反馈和错误帮助',arco]]
    }
  ];
})();
