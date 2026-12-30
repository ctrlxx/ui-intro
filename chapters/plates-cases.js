// Small diagrams printed between paragraphs, independent of the interactive figures.
(() => {
  const ink = '#1d2122', paper = '#fff', sun = '#ffdf80', sky = '#a3c8ff',
    lilac = '#e2daff', peach = '#ffc9b5', mint = '#b5ebd6', pale = '#f3f3ef'
  const path = (d,fill='none',attr='') => `<path d="${d}" fill="${fill}" ${attr}/>`
  const dot = (x,y,r,fill=paper,attr='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`
  const box = (x,y,w,h,fill=paper,r=6,attr='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attr}/>`
  const word = (x,y,text,size=13,weight=650,fill=ink) => `<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="${fill}" font-size="${size}" font-weight="${weight}">${text}</text>`
  const dashed = 'stroke-dasharray="3 4"'
  const fine = 'stroke-width="1"'
  const noLine = 'stroke="none"'
  const split = path('M160 7v94','none',dashed + ' opacity=".34"')
  const plate = (item,title,content,caption,description) => {
    item.plate = {title,caption,art:`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${description}" viewBox="0 0 320 108" width="100%" style="display:block;height:auto" fill="none" stroke="${ink}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" font-family="-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif">${content}</svg>`}
  }
  const {cases,practice} = window.book

  // 1. A Venn diagram of the same three hypothetical listings as in the map.
  plate(cases[0],'三间小屋，两个条件',
    `<ellipse cx="121" cy="55" rx="75" ry="46" fill="${mint}"/>
     <ellipse cx="199" cy="55" rx="75" ry="46" fill="${lilac}"/>
     <path d="M160 15.7A75 46 0 0 0 160 94.3A75 46 0 0 0 160 15.7Z" fill="${sun}"/>`+
    word(87,49,'松林屋',12)+word(87,68,'¥280',14,800)+
    word(160,49,'港口家',12)+word(160,68,'¥520',14,800)+
    word(233,49,'小白楼',12)+word(233,68,'¥360',14,800)+
    box(2,6,54,23,mint,11)+word(29,22,'有厨房')+path('M56 18h13l9 8')+
    box(253,6,65,23,lilac,11)+word(285,22,'可带宠物')+path('M253 18h-7l-7 8'),
    '左圈有厨房，右圈可带宠物。两个条件同时满足的只有中间那间。再加上 400 元上限，中间就空了。',
    '松林屋有厨房，小白楼可带宠物，520 元的港口家同时满足两项。')

  const folder = (y,label,reason,fill) =>
    path(`M16 ${y+5}q0-4 4-4h25l8 6h24q4 0 4 4v22q0 4-4 4H20q-4 0-4-4Z`,fill)+
    word(49,y+28,label)+path(`M81 ${y+22}h18`)+
    dot(105,y+22,6,fill)+dot(105,y+22,1.6,ink,noLine)+
    word(134,y+27,'#12',15,800)+path(`M158 ${y+22}h18m-5-5 5 5-5 5`)+
    box(187,y+7,121,30,fill,8)+word(247,y+27,reason)
  plate(cases[1],'给同一个编号加上地址',
    folder(5,'校报','封面缺了日期',sun)+folder(57,'图册','封面照片太暗',sky),
    '把“看一下第 12 条”写成“看一下图册里的第 12 条”。把范围也带上，一句话就能指向唯一的便签。',
    '第 12 条在校报仓库里是缺少日期，在图册仓库里是照片太暗。')

  const scale = [5,10,20,30].map((s,i) => {
    const y = 30 + i*21
    return word(22,y+5,s+' 秒')+box(49,y-6,240,12,pale,6,noLine)+
      box(49,y-6,s*8,12,i===0?peach:mint,6)+
      (i===0 ? path('M298 25l10 10m0-10-10 10') : path(`M297 ${y}l4 4 8-9`))
  }).join('')
  plate(cases[2],'第 8 秒，来得及吗？',
    scale+word(113,15,'第 8 秒')+path('M113 20v83','none',dashed)+
    [51,72,93].map(y=>dot(113,y,3.3,sun)).join(''),
    '每行从同一时刻开始。假如发现错误花 6 秒，找到按钮又花 2 秒，5 秒的窗口已经错过，10 秒的还剩 2 秒。',
    '第 8 秒时，5 秒窗口已关闭，10、20、30 秒的窗口仍能撤销。')

  // 4. The viewing cursor is independent of the editing history.
  const history = (x,position) =>
    path(`M${x} 59h102`)+[0,1,2].map((j) => {
      const cx=x+j*51
      return dot(cx,59,position===j?9:5,position===j?sun:paper)+
        word(cx,88,['原片','+40','+60'][j],13,position===j?850:500)
    }).join('')
  plate(cases[3],'眼睛看哪张，进度停在哪？',
    split+word(80,16,'点原片对照')+word(240,16,'撤销一步')+
    history(29,2)+history(189,1)+
    path('M15 36Q29 19 43 36Q29 53 15 36Z',sky)+dot(29,36,4,ink)+
    path('M40 38Q84 26 125 40','none',dashed)+path('M119 34l7 6-9 2')+
    path('M290 45q-16-29-50-6m2-8-3 9 10 1','none','stroke-width="2.4"')+
    word(80,104,'调整保留在 +60',12,500)+word(240,104,'调整退回到 +40',12,500),
    '先调到 +40，再调到 +60。黄点表示编辑进度。左边只把原片拿给眼睛看，右边把进度退回上一格。',
    '对照原片时编辑值仍是加 60，撤销后编辑值变成加 40。')

  const ring = (x,fraction,fill,total) =>
    dot(x,44,31,'none','stroke="#efefeb" stroke-width="11"')+
    dot(x,44,31,'none',`stroke="${fill}" stroke-width="11" stroke-dasharray="${2*Math.PI*31*fraction} 210" stroke-linecap="butt" transform="rotate(-90 ${x} 44)"`)+
    dot(x,44,36.5,'none',fine)+dot(x,44,25.5,'none',fine)+
    path(`M${x} 8v11`)+word(x,50,'8 秒',16,800)+
    word(x,101,total+' 秒的 '+(total===12?'2/3':'1/3'))
  plate(cases[4],'环长不同，剩余时间却一样',
    ring(80,2/3,sky,12)+ring(240,1/3,peach,24)+
    path('M144 40h32m-32 9h32','none','stroke-width="3"'),
    '假设两块表都还剩 8 秒。12 秒的短计时还剩三分之二，24 秒的长计时只剩三分之一。要比谁先结束，先读秒数。',
    '两块表都还剩 8 秒，短计时圆环的着色部分是长计时的两倍。')

  const letter = (x,copy,accent) =>
    box(x,9,144,89)+box(x+9,19,20,20,sky,10)+
    path(`M${x+14} 32v-6h10v6ZM${x+14} 26l5 4 5-4`,paper,fine)+
    word(x+69,34,'海风自然社',12)+path(`M${x+9} 49h126`,'none','stroke="#c6c8c8"')+
    box(x+10,57,accent?54:39,20,accent?mint:peach,3,noLine)+
    word(x+71,72,copy,13)+path(`M${x+12} 86h59`,'none','stroke="#d1d2d0" stroke-width="3"')
  plate(cases[5],'同样只露一行，先说什么？',
    letter(5,'今天下午五点，请…',false)+letter(171,'改到东大门，下午…',true),
    '这两条摘要留了相同的宽度。若本次通知只改变集合地点，先说“改到东大门”，读者不用点开就能看见变化。',
    '两封信一样宽，第一封只露出时间，第二封先露出改变后的地点。')

  // 7. Show the information that a tightly cropped visual reference loses.
  plate(practice[0],'保存参考时，把场景也留下',
    box(8,17,103,63,pale,9)+path('M6 30V15h15m77 0h15v15M6 67v15h15m77 0h15V67')+
    box(22,37,75,24,peach,12)+word(59,54,'换个日期')+word(59,102,'只存按钮')+
    path('M119 49h23m-7-6 7 6-7 6')+
    box(153,4,159,84,paper,8)+box(161,11,143,19,lilac,4,noLine)+
    word(232,25,'周六 · 天文台',12)+word(232,48,'本场已约满',14,800)+
    box(195,56,75,24,peach,12)+word(232,73,'换个日期')+word(232,104,'保留前因'),
    '把右图裁到只剩左边那块，试着猜它为什么出现。收集参考时，至少保留动作上方的一句状态说明。',
    '裁剪图只有换个日期按钮，完整画面还说明天文台本场名额已满。')

  const wire = (x,lines) => box(x,7,122,73,paper,7)+
    lines.map(([y,w,fill])=>box(x+12,y,w,7,fill,3,fine)).join('')
  plate(practice[1],'只动空白，改变分组',
    wire(16,[[16,73,sky],[32,95,pale],[48,73,sky],[64,95,pale]])+
    wire(183,[[16,73,sky],[27,95,pale],[53,73,sky],[64,95,pale]])+
    path('M147 20h6v15h-6m0 0h6v17h-6m0 0h6v16h-6','none',fine)+
    path('M177 20h-6v11h6m0 25h-6v11h6')+
    word(77,101,'间隔相同')+word(244,101,'组内近，组外远'),
    '设蓝条为片名，灰条为场次。两版用掉的总高度一样。右图把空白从组内挪到组间，片名和对应场次更容易配对。',
    '同样四条线，左图等距排列，右图每两条紧挨着，中间留出更大的间距。')

  const ruler = (x,gap,label) =>
    box(x,7,111,22,sky,4)+
    word(x+55,22,'插画',12)+
    box(x,29+gap,111,22,sun,4)+word(x+55,44+gap,'标题',12)+
    path(`M${x+114} 29h12m-6 0v${gap}m-6 0h12`,'none',fine)+
    word(x+56,102,label)
  plate(practice[2],'把标题当成一把小尺子',
    split+ruler(12,11,'间隔约半格')+ruler(176,33,'间隔约一格半'),
    '黄色标题框的高度算一格。左边的空隙是半格，右边是一格半。先用身边已有的物件估量比例，再用刻度核对。',
    '同样大小的标题框，左边的图文间距为半个框高，右边为一个半框高。')

  const button = (x,y,color,text) => box(x,y,106,28,color,7)+word(x+53,y+19,text,13,650,paper)
  plate(practice[3],'沿着一行或一列做比较',
    word(56,18,'按钮底色',12)+word(137,18,'原来的字',12)+word(258,18,'改过的字',12)+
    word(44,47,'黑色')+word(44,88,'紫色')+
    button(84,28,ink,'继续')+button(205,28,ink,'预约 1 张')+
    button(84,69,'#6639ba','继续')+button(205,69,'#6639ba','预约 1 张')+
    path('M193 42h9m-65 17v7M193 83h9m56-24v7','none','stroke-width="2"'),
    '补上右下角“文字和颜色都改”的第四版。横着比，只变了文字。竖着比，只变了底色。斜着比就换了两样。',
    '四个按钮形成两行两列，行内底色相同，列内文字相同。')

  const breakdown = (y,label,counts) => {
    let x=41
    return word(20,y+18,label,15,800)+counts.map((n,i) => {
      const w = n*2.7
      const part = box(x,y,w,26,[mint,peach,pale][i],0,fine)+word(x+w/2,y+18,n,13,700)
      x += w
      return part
    }).join('')
  }
  plate(practice[4],'点过却没约成的人有多少？',
    box(10,7,13,13,mint,3)+word(52,18,'已约成',12)+
    box(91,7,13,13,peach,3)+word(158,18,'点过但没约成',12)+
    box(226,7,13,13,pale,3)+word(277,18,'没点过',12)+
    breakdown(34,'A',[60,10,30])+breakdown(72,'B',[54,31,15]),
    '假设每个成功预约的人都点过按钮。A 组有 70 − 60 = 10 人点击后没约成，B 组有 85 − 54 = 31 人。下一步就去观察这段过程。',
    '每行 100 人。点过却没约成的，A 组有 10 人，B 组有 31 人。')

  const home = path('M9 85 25 70l16 15-4 1v14H13V86Z',sky)+path('M21 100V89h8v11',paper)
  const confirmation = dot(25,22,15,mint)+path('M17 22l6 6 10-12','none','stroke-width="2.4"')
  plate(practice[5],'隔一天，再找一次票',
    confirmation+home+
    word(88,20,'预约成功')+word(88,37,'立即查看',12,500)+
    word(88,82,'重新打开')+word(88,99,'我的票',12,500)+
    path('M126 24q31 0 42 24m-8-3 8 4 1-9M126 86q31 0 42-24m-8 3 8-4 1 9')+
    path('M185 18h118q8 0 8 8v20a8 8 0 0 0 0 16v20q0 8-8 8H185q-8 0-8-8V62a8 8 0 0 0 0-16V26q0-8 8-8Z',sun)+
    word(226,43,'纸飞机剧场',13,800)+word(226,69,'周六 14:00',13)+path('M272 19v70','none',dashed)+
    [0,1,2,3,4,5,6].map(i=>box(282,32+i*7,18,i%2?3:1.5,ink,0,noLine)).join(''),
    '同一张票要从两处都找得到。第一轮让朋友预约并查看，第二轮先合上原型，再从首页开始，观察他能否自己找到票。',
    '从预约成功页立即查看，或第二天从首页的我的票进入，都能找回同一张票。')
})()
