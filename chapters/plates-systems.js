// 小小图书馆的六张放大图。长度均为 SVG 图内坐标，触摸区的 pt 只在标注中使用。
(() => {
  const chapter = window.book.systems;
  const ink='#1d2122', yellow='#ffdf80', blue='#a3c8ff', lilac='#e2daff', pink='#ffc9b5', mint='#b5ebd6';
  const rect=(x,y,w,h,r,c='white')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const path=(d,c='none')=>`<path d="${d}" fill="${c}"/>`;
  const label=(x,y,t,s=13,weight=650,c=ink)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${weight}" fill="${c}" text-anchor="middle" stroke="none">${t}</text>`;
  const draw=(alt,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 108" role="img" aria-label="${alt}" style="display:block;width:100%;height:auto" font-family="-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif">
    <rect width="320" height="108" rx="12" fill="white"/>
    <g stroke="${ink}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${body}</g>
  </svg>`;
  chapter[0].plate={
    title:'手指可以点在星星外面',
    art:draw('星星宽 20 点。蓝色虚线框是 44 点见方的按钮响应区，手指落在星星外面也能按到。',`
      <g stroke-dasharray="4 3">${rect(56,10,88,88,15,blue)}</g>
      ${path('M100 34l6.2 13.4L120 49.2l-10 10 2.4 14.4L100 67l-12.4 6.6L90 59.2l-10-10 13.8-1.8z',yellow)}
      ${path('M114 50h43l13-22h12M143 81h39')}
      <circle cx="114" cy="50" r="2.2" fill="${ink}"/>
      <circle cx="143" cy="81" r="2.2" fill="${ink}"/>
      ${label(237,32,'图标宽 20 pt',14)}
      ${label(245,86,'点按区 44 × 44 pt',14)}
      <circle cx="73" cy="76" r="10" fill="white" stroke-dasharray="2 3"/>
      ${path('M14 94l14-17 4-15q1-6 6-5 5 1 4 7l-1 5 26 1q13 2 8 9-2 2-7 2l-13 1q7 2 5 8-1 3-6 4 2 5-4 7l-15 5z',pink)}
      ${path('M55 82h-9m8 12h-8M69 59l-1-5m13 8 3-5m-23 6-4-4')}
    `),
    caption:'Apple 给 iOS 按钮的一般建议是点按区至少 44 × 44 pt。这里的图标宽 20 pt 是示例，pt 是界面布局用的“点”，一边留 12 pt 就够到 44 pt。'
  };
  chapter[0].sources.push(['Apple · 按钮与点按区','https://developer.apple.com/design/human-interface-guidelines/buttons']);

  // 以 WCAG 相对亮度计算 #a3c8ff 分别与白色、#1d2122 配对的比值。
  const sample=(x,fg,score,ok)=>`
    ${rect(x-58,6,116,35,17.5,blue)}
    ${label(x,29,'加入书单',16,700,fg)}
    ${rect(x-62,55,124,12,6,'white')}
    ${rect(x-62,55,score*12.4,12,6,ok?mint:pink)}
    ${path(`M${x-6.2} 49v24`)}
    ${label(x,94,score.toFixed(2)+' ∶ 1',15,760)}
  `;
  chapter[1].plate={
    title:'底色相同，换个字色再量一次',
    art:draw('同样的浅蓝底，配白字对比度是 1.71 比 1，配墨黑字是 9.49 比 1。竖线标出 4.5 比 1 的参考位置。',`
      ${sample(80,'#fff',1.71,false)}
      ${sample(240,ink,9.49,true)}
      ${path('M160 7v91')}
    `),
    caption:'两条尺子都从 0 画到 10，竖线标在普通文字的 AA 门槛 4.5 处。看填色能不能越过竖线，图里的白字再粗也没有改变这两个颜色的亮度。'
  };

  function book(x,y,checked,i) {
    return `<g transform="translate(${x} ${y})">
      ${rect(0,0,20,27,3,checked?[yellow,lilac,pink][i]:'white')}
      ${path('M5 1v25M9 6h7m-7 4h4')}
      ${checked ? `<circle cx="16" cy="22" r="7" fill="${mint}"/>${path('M13 22l2 2 4-4')}` : ''}
    </g>`;
  }
  function selection(x,n) {
    return `<g transform="translate(${x} 0)">
      ${rect(-46,4,92,98,10)}
      ${rect(-35,12,16,16,3,n?blue:'white')}
      ${n === 3 ? path('M-32 20l4 4 6-8') : n ? path('M-31 20h8') : ''}
      ${label(11,25,['未选','部分选中','','全选'][n],12)}
      ${path('M-46 36h92')}
      ${[0,1,2].map(i => book(-37+26*i,44,i<n,i)).join('')}
      ${label(0,93,n+' / 3',14)}
    </g>`;
  }
  chapter[2].plate={
    title:'表头的一横，解释了什么？',
    art:draw('三组书分别选中零本、一本和三本。表头方框依次是空白、短横线、对勾。',selection(54,0)+selection(160,1)+selection(266,3)),
    caption:'先看下方的三本书，再看上方的总开关。选中一本和选中两本都画短横，所以要想知道确切数量，还得看数字。'
  };

  function poster(x,color,txt) {
    return `<g transform="translate(${x} 0)">
      ${label(55,15,txt)}
      ${rect(0,22,110,81,8)}
      ${rect(8,29,94,37,5,blue)}
      <circle cx="81" cy="41" r="7" fill="${yellow}"/>
      ${path('M9 51l21-15 24 18 8-5 30 16H13q-4 0-4-4Z',mint)}
      ${path('M16 56h22m6 5h15')}
      ${rect(8,72,94,24,7,color)}
      ${label(55,89,'阅读',13)}
    </g>`;
  }
  chapter[3].plate={
    title:'同一抹蓝色，两份不同的工作',
    art:draw('左图的天空与阅读按钮都是蓝色。换主题后，右图的按钮变紫，天空依然是蓝色。',`
      ${poster(8,blue,'旧主题')}${poster(202,lilac,'新主题')}
      ${label(160,36,'天空',12)}
      ${path('M110 44h100M110 44l5-4m-5 4 5 4m95-4-5-4m5 4-5 4')}
      ${label(160,76,'主操作色',12)}
      ${path('M110 84h100m-5-4 5 4-5 4')}
    `),
    caption:'遮住右图，假想要把所有蓝色一口气换成紫色。哪些地方会被误改？给按钮底色单独命名，换主题就能保留天空原来的样子。'
  };

  function ruler(x,y,fill) {
    return `${rect(x,y,140,14,5,fill)}
      ${Array.from({length:6},(_,i)=>path(`M${x+20*(i+1)} ${y}v14`)).join('')}
      ${path(`M${x-1} ${y-3}v20m142-20v20`)}`;
  }
  chapter[4].plate={
    title:'同样是七天，从哪天开始数？',
    art:draw('两把刻度相同的七天尺。若从今天五月十二日算，七天后是十九日。若从原到期日五月十八日算，七天后是二十五日。',`
      ${ruler(26,27,pink)}
      ${label(52,17,'今天 12 日')}${label(166,17,'19 日')}
      <g stroke-dasharray="2 3">${path('M146 46v17m20-17v17')}</g>
      ${ruler(146,68,mint)}
      ${label(130,101,'原到期日 18 日')}${label(286,101,'25 日')}
      ${path('M184 28l12 12m0-12-12 12M121 74l5 5 10-11')}
      ${rect(226,21,12,12,3,yellow)}${label(268,32,'一格一天',12)}
    `),
    caption:'在同一个五月，两把尺子相差六天。图书馆规定从原到期日顺延，所以把新旧日期一起写在按钮旁，比单写“多借七天”更清楚。'
  };

  function reader(x,y,checked) {
    return `<g transform="translate(${x} ${y})">
      ${path('M-15 16v-5Q-15 3 -6 3H6Q15 3 15 11v5Z',checked?mint:'white')}
      <circle cx="0" cy="-5" r="10" fill="${checked?yellow:'white'}"/>
      ${path('M-4-6v1m8-1v1M-3-1q3 3 6 0')}
      ${checked?path('M-5 11l3 3 7-7'):path('M-4 11h8')}
    </g>`;
  }
  function cohort(y,n,name) {
    return `${label(22,y+5,name,14)}
      ${Array.from({length:5},(_,i)=>reader(65+42*i,y,i<n)).join('')}
      ${rect(261,y-14,52,29,14,n===4?mint:lilac)}
      ${label(287,y+5,n+' / 5',14)}
    `;
  }
  chapter[5].plate={
    title:'谁先查了记录？',
    art:draw('假想测试的两组人。甲版五人中两人先查记录，乙版五人中四人先查记录。每个打勾的小人表示一人先查了记录。',`
      ${cohort(26,2,'甲版')}
      <g stroke-dasharray="3 4">${path('M8 54h304')}</g>
      ${cohort(80,4,'乙版')}
    `),
    caption:'每个小人代表一次虚构的测试，胸前打勾说明第一步就查了记录。每组只有五人，一个人的选择就能让比例变动 20 个百分点。'
  };
})();
