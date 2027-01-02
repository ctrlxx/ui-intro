// 图中时间与数量都是演示值。只有手动操作会换画面，不播放闪光或计时动画。
(() => {
window.insightLab=(root,entry,art)=>{
  const {drawing,runner,star,eyes,icon,ink,blue,sun,coral,cream}=art
  const id=entry.id, mint='#a9edd1', lilac='#d9d4ff'
  const blueText=`var(--ix-label-blue,${blue})`
  const $=sel=>root.querySelector(sel)
  const label=(x,y,text,size=13,fill=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-weight="700" stroke="none" font-size="${size}">${text}</text>`
  const box=(x,y,w,h,fill=cream,r=7)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke-width="1.6"/>`
  const picture=(h,inside)=>drawing('340 '+h,inside,2)
  const book=(x,y,k=.4)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke-width="3.5">${runner}</g>`
  const pick=(name,values,start=0)=>({name,values,start})
  const slider=(name,min,max,step,start,unit)=>({name,min,max,step,start,unit})
  // 控件常驻，换图时保留焦点。图有当前条件的文字说明，只有结论主动播报。
  function show(title,caption,controls,draw){
    const initial=controls.map(c=>c.start)
    let values=[...initial]
    root.innerHTML=`<div class="ix-board">
      <div class="ix-lab-head"><h3>${title}</h3><button type="button" class="ix-reset">重来</button></div>
      <div class="ix-stage" role="img"></div>
      <div class="ix-controls">${controls.map((c,i)=>c.values?
        `<div role="group" aria-label="${c.name}">${c.values.map((v,j)=>`<button type="button" data-set="${i}" data-val="${j}">${v}</button>`).join('')}</div>`:
        `<label>${c.name}<input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.start}" aria-label="${c.name}" data-range="${i}"><b></b></label>`
      ).join('')}</div>
      <p role="status" aria-atomic="true"></p></div><figcaption>${caption}</figcaption>`
    const stage=$('.ix-stage'), buttons=[...root.querySelectorAll('[data-set]')], ranges=[...root.querySelectorAll('[data-range]')]
    function update(){
      buttons.forEach(b=>b.setAttribute('aria-pressed',values[b.dataset.set]===Number(b.dataset.val)))
      for(const input of ranges){
        const i=input.dataset.range, display=values[i]+' '+controls[i].unit
        input.value=values[i]
        input.setAttribute('aria-valuetext',display)
        input.nextElementSibling.textContent=display
      }
      const [diagram,conclusion]=draw(...values)
      stage.innerHTML=diagram
      const settings=controls.map((c,i)=>c.name+' '+(c.values?c.values[values[i]]:values[i]+c.unit))
      stage.setAttribute('aria-label',title+' '+settings.join('，')+'。'+[...stage.querySelectorAll('text')].map(t=>t.textContent).join('，'))
      $('[role="status"]').textContent=conclusion
    }
    buttons.forEach(b=>b.onclick=()=>{values[b.dataset.set]=Number(b.dataset.val);update()})
    ranges.forEach(input=>input.oninput=()=>{values[input.dataset.range]=input.valueAsNumber;update()})
    $('.ix-reset').onclick=()=>{values=[...initial];update()}
    update()
  }

  function jump(){
    show('跳早了，还是跳晚了？','教学模拟 · 两种规则各给 100 毫秒，含边界。把间隔从 100 调到 110，看看还能不能跳。图中横轴表示时间。',
      [pick('按键时机',['离地后按','落地前按'],id==='input-buffering'?1:0),slider('间隔',0,160,10,60,'毫秒')],(early,ms)=>{
      const ok=ms<=100
      const tick=x=>early?306-1.7*x:34+1.7*x
      const start=tick(0), end=tick(100), pressed=tick(ms)
      const x=early?225:126
      const platform=early?222:15
      const width=early?102:67
      const dot=ms?`<circle cx="${start}" cy="124" r="4" fill="${ink}"/>`:''
      const caption=early?'落地':'离地'
      const where=early?'落地前':'离地后'
      const result=early?(ok?'落地就跳':'输入过期'):(ok?'还能起跳':'错过时机')
      return [picture(172,`
        ${box(platform,82,width,10,'#ffb88b',3)}${box(platform-5,73,width+10,13,mint,5)}
        <path d="${early?'M98 23Q170 12 225 72':'M46 70L126 74'}" stroke-dasharray="3 6" fill="none"/>
        ${ok||!early?`<path d="M${x} 74 ${ok?'q34-74 88-52':'q27 1 51 16'}" fill="none" stroke="${ok?blue:ink}" stroke-dasharray="4 5" stroke-width="2.7"/>`:''}
        ${book(x-28,early?7:15,.44)}${ok?star(x+87,20,.72):''}
        ${box(early?11:237,39,92,27,ok?sun:'#ffd2c6',13)}${label(early?57:283,57,result)}
        ${box(Math.min(start,end),115,170,18,mint,4)}
        <path d="M19 124h302l-6-5m6 5-6 5" fill="none"/>
        ${dot}<path d="M${end} 111v25" stroke-dasharray="3 3"/>
        <path d="M${pressed} 111v13" stroke="${blue}" stroke-width="3"/>
        <circle cx="${pressed}" cy="124" r="6" fill="${blue}"/>
        ${label(pressed,108,'按跳',13,blueText)}
        ${label(start,153,caption)}${label(end,153,'100 毫秒')}
      `), (early?'输入缓冲':'土狼时间')+' · '+(ms?where+' '+ms+' 毫秒':'在'+caption+'的那一刻')+'按下。'+
        (early?(ok?'按键还有效，落地时用掉这次输入。':'按键只记 100 毫秒，落地时已经失效。'):
        (ok?'地面起跳资格还在，可以跳一次。':'起跳资格已过期，这次按键不能让它跳起。'))]
    })
  }

  function height(){
    show('松手会改变哪一段？','示意图 · 起跳点和起跳速度相同。虚线是一直按住时的轨迹。',[pick('松手时机',['早松手','晚松手','一直按'])],mode=>{
      // 上升途中松手时将竖直速度减半，随后仍以原来的加速度下落。
      const t=[.22,.62,1][mode], y=t=>119-100*(2*t-t*t), x=t=>32+132*t
      const v=(1-t)/2, duration=v+Math.sqrt(v*v+1-(1-t)**2), end=t+duration
      const peak=y(t)-100*v*v
      const path=`M32 119 Q${x(t/2)} ${119-100*t} ${x(t)} ${y(t)} Q${x(t+duration/2)} ${y(t)-100*v*duration} ${x(end)} 119`
      return [picture(147,`<path d="M32 119Q164-81 296 119" stroke-dasharray="3 5" fill="none"/>
        <path d="${path}" fill="none" stroke="${blue}" stroke-width="3"/><path d="M16 120h308"/>
        ${mode<2?`<circle cx="${x(t)}" cy="${y(t)}" r="5" fill="${sun}"/>${label(x(t)-26,y(t)-7,'松手')}`:''}
        ${book(x(t+v)-14,Math.max(4,peak-25),.23)}${label(32,139,'起跳')}${label(x(end),139,'落地')}`),
        ['松手早，向上速度提早减小，跳得最低。','多按一会儿才松手，能跳得高一些。','一直按住，上升速度自然减到零，跳得最高。'][mode]]
    })
  }


  // 拳套与铃铛都以左上角为原点。肉眼看到的轮廓与用于判断的方框分别绘制。
  const fist=`<rect x="0" y="17" width="23" height="26" rx="7" fill="${blue}"/>
    <path d="M18 14Q19 4 33 5q10-5 15 2 13-1 12 11 8 11-1 23-9 11-21 8l-20-9Z" fill="${coral}"/>
    <path d="M18 31q-3-14 9-13h10q10 4 2 12h-8q8 6 3 12" fill="${coral}"/>
    <path d="M37 11v5m12-5v6M7 24v12" fill="none"/>`
  const bell=`<circle cx="29" cy="12" r="7" fill="${sun}"/>
    <circle cx="29" cy="62" r="7" fill="${coral}"/>
    <path d="M6 55q6-4 6-17Q12 17 29 17T46 38q0 13 6 17Z" fill="${sun}"/>
    <rect x="4" y="54" width="50" height="8" rx="4" fill="${sun}"/>
    <g transform="translate(29 36) scale(.8)">${eyes}</g>`
  function impact(){
    if(id==='hitstun'){
      show('谁还不能动？','模拟一次命中 · 从顿帧结束后开始数，机器人第 5 帧能行动。',[slider('受击后',1,6,1,2,'帧')],n=>{
        const free=n>=5
        return [picture(142,`<g transform="translate(137 3) rotate(${free?0:12} 30 60)">${bell}</g>
          ${Array.from({length:6},(_,i)=>box(19+51*i,83,46,30,i+1===n?sun:i<4?'#ffdfcd':mint)+label(42+51*i,103,i+1)).join('')}
          ${label(117,133,'硬直 · 不能移动')}${label(271,133,'可以行动')}`),
          free?'机器人已经站稳，可以按键移动了。':'动作在继续，机器人仍在受击硬直中，不能转身。']
      })
      return
    }
    show('给碰铃动作排一排格子','静态分格 · 每格代表一个相同的时间步。分别改变停顿和画法，数数格子，再看哪一格有星芒。',
      [pick('停顿时长',['不停顿','顿帧 2 格'],id==='hitstop'?1:0),pick('接触画法',['普通画法','加入冲击帧'],id==='impact-frame'?1:0)],(stop,accent)=>{
      const frames=['接近','碰到',...(stop?['停留','停留']:[]),'弹开']
      return [picture(125,frames.map((name,i)=>{
        const x=170+(i-(frames.length-1)/2)*66
        const hit=name==='碰到'&&accent, apart=i===0||name==='弹开'
        return `<g transform="translate(${x} 0)">${box(-30,8,60,88,hit?'#ffedb0':cream)}
          ${label(0,26,i+1,11)}
          ${hit?`<path d="M-26 32l23 24-12-23 21 24 18-24-11 25 12 20-22-13-15 23 5-23-21 16 13-22Z" fill="${ink}" stroke="none"/>`:''}
          <g transform="translate(${apart?-27:-25} 46) scale(${apart ? .34 : .46})" stroke-width="3.6">${fist}</g>
          <g transform="${name==='弹开'?'translate(-2 35) rotate(-20 14 0) scale(.4)':'translate(0 38) scale(.48)'}" stroke-width="3.5">${bell}</g>
          ${hit?`<path fill="${sun}" stroke-width="1.4" d="M3 35l5 15 10-6-6 12 11 4-13 3 2 15-9-12-12 5 7-12-10-6 12-2Z"/>`:''}
          ${label(0,116,name)}
        </g>`
      }).join('')),`共 ${frames.length} 格。${stop?'接触姿势多留了两格。':'碰到后下一格就弹开。'}${accent?'第 2 格添了星芒，没有增加格数。':'接触那格用普通画法。'}`]
    })
  }
  function boxes(){
    show('哪两个框碰上了？','模拟普通拳的一个有效帧。红框是攻击范围，蓝框是受击范围。试着靠近、蹲下或翻滚。图形仅作示意。',
      [pick('距离',['离得远','靠近'],id==='hitbox'?0:1),pick('姿势',['站立','蹲下','翻滚第 4 帧'],id==='hurtbox'?1:0)],(near,pose)=>{
      const x=near?122:72,y=pose===1?80:32, overlaps=x+61>165&&y+17<92
      return [picture(176,`<path d="M${x+32} 63q48-24 83 8l-29-5 13 9-57 7Z" fill="${sun}" stroke="none"/>
        <g transform="translate(${x} 47)">${fist}</g>
        <g transform="translate(154 ${y})">${bell}</g>
        ${!near&&pose!==1?star(166,64,.66):''}
        <path d="M${x+33} 49 108 24H61M200 ${y+18} 233 24H276" stroke-width="1.4" fill="none"/>
        ${label(74,18,'攻击框',14,'var(--ix-label-red,#b92d20)')}${label(263,18,'受击框',14,'#123bc6')}
        <rect x="${x+18}" y="52" width="43" height="40" stroke="#ce311a" fill="#f240202b"/>
        <rect x="165" y="${y+17}" width="36" height="45" stroke="#2349da" stroke-dasharray="5 2" fill="#2349da22"/>
        ${pose===2?box(220,66,92,27,mint)+label(266,84,'免疫普通拳'):''}
        ${label(170,168,overlaps?(pose===2?'重叠 · 受保护':'重叠 · 命中'):'未重叠 · 挥空',15)}`),
        !overlaps?(near?'蹲下后受击框降到拳套下方。只擦到铃顶的小环，铃不响。':'黄光伸出了拳套，两个框之间还有距离。试试靠近。'):
        pose===2?'位置对上了，但第 4 帧有保护，普通拳不会造成伤害。':'有效帧内两框重叠，也没有保护，铃响了。']
    })
  }
  function dodge(){
    show('翻滚到哪一格能躲开？','教学规则 · 假设攻击已经碰到铃铛。翻滚共 7 帧，第 3 到 5 帧只保护它免受普通拳。先换帧，再换攻击种类。',
      [pick('攻击种类',['普通拳','抓取']),slider('翻滚进度',1,7,1,4,'帧')],(grab,n)=>{
        const inside=n>=3&&n<=5, protectedNow=inside&&!grab
        const cells=Array.from({length:7},(_,i)=>{
          const x=15+i*45, allowed=!grab&&i>=2&&i<=4
          return box(x,102,40,31,allowed?mint:'#ffe0d2')+label(x+20,123,i+1,15)
        })
        return [picture(168,`
          ${protectedNow?'<circle cx="138" cy="47" r="41" fill="'+mint+'" stroke="'+blue+'" stroke-dasharray="5 4"/>':''}
          <g transform="translate(109 11) rotate(${(n-1)*60} 29 36)">${bell}</g>
          ${grab?`<g fill="none"><path d="M24 46h61q4-32 47-32m-47 32q4 32 47 32" stroke-width="7"/>
            <path d="M24 46h61q4-32 47-32m-47 32q4 32 47 32" stroke="${coral}" stroke-width="3"/></g>`:
          `<g transform="translate(49 20)">${fist}</g>`}
          ${box(193,22,128,46,protectedNow?mint:'#ffd2c6')+label(257,51,grab?'被抓住':inside?'挡住了':'被击中',16)}
          ${cells.join('')}<path d="M${29+45*(n-1)} 90h12l-6 9Z" stroke="${blue}" fill="${blue}"/>
          ${label(170,156,grab?'抓取 · 没有保护帧':'普通拳 · 第 3 到 5 帧有保护',14)}
        `),'第 '+n+' 帧。'+(grab?'这套规则不防抓取，翻滚中也会被抓住。':inside?'处在保护时段，普通拳不扣分。':n<3?'保护还没开始，普通拳能打中。':'保护已经结束，普通拳能打中。')]
      })
  }
  function frames(){
    show('哪一格能打到铃？','教学示例 · 第 1 帧收到指令，挥空后不允许取消收招。这里把第 3 帧记为第一格有效帧。',[
      slider('逐格看',1,8,1,({'startup-frames':1,'active-frames':3,'recovery-frames':6})[id],'帧')],n=>{
      const phase=n<3?0:n<5?1:n<8?2:3
      const names=['准备','有效','收招','就绪']
      return [picture(164,`<g transform="translate(${[51,57,110,110,86,70,54,49][n-1]} 19)">${fist}</g>
        <g transform="translate(164 7)">${bell}</g>${phase===1?star(175,42,.74):''}
        ${label(266,50,names[phase],16)}
        ${Array.from({length:8},(_,i)=>box(12+40*i,88,36,32,[lilac,mint,'#ffd8be',cream][i<2?0:i<4?1:i<7?2:3])+label(30+40*i,109,i+1)).join('')}
        <path d="M${23+40*(n-1)} 76h14l-7 9Z" fill="${blue}" stroke="${blue}"/>
        ${names.map((s,i)=>label([50,130,230,310][i],143,s)).join('')}`),
        ['还在准备，拳头没有攻击判定。','攻击框开启，铃在范围内就能命中。','判定已关，即使看得见拳套，也不能再打响铃铛。','收招结束，恢复通常操作。'][phase]]
    })
  }


  function results(){
    if(id==='layout-shift'){
      show('封面迟到，按钮会跳吗？','模拟排版 · 两幅图里的按钮一样高。先看左边，再比较图片到达后右边的按钮位置。',[pick('预留空间',['不留位置','先留位置'])],reserve=>{
        const top=reserve?99:47
        return [picture(143,[16,193].map((x,i)=>`<g transform="translate(${x} 2)">
          ${label(64,15,i?'图片到达后':'图片到达前')}
          ${box(1,24,127,109,cream)}
          ${i||reserve?box(39,32,48,59,i?blue:'#e2e3dd',5):''}
          ${i?star(63,61):''}
          ${box(20,i?99:top,88,25,sun)}${label(64,(i?99:top)+17,'借阅')}</g>`).join('')+
          `<path d="M133 ${top+14}h85" stroke="${blue}" stroke-dasharray="4 4"/>`),
          reserve?'预留的灰框正好装下封面。前后两个借阅按钮还在同一条线上。':'等封面到了，借阅按钮被往下挤。手指若还停在原位，就会点到封面。']
      })
      return
    }
    const start=({'skeleton-screen':0,'empty-state':2,'visibility-of-system-status':3})[id]
    show('这张书架现在是空的吗？','模拟收藏列表 · 切换书站的答复。只有收到结果，才能判断有几本书。',[pick('请求状态',['加载中','查到书','零结果','失败'],start)],state=>{
      const skeleton=state===0
      return [picture(122,`${box(16,6,308,109,cream)}
        ${label(170,27,['正在查找可借的书…','找到 1 本','没有可借的书','书站没有响应'][state],15)}
        ${state<2?box(40,38,50,63,skeleton?'#e6e5df':blue,5)+(skeleton?
          `<path d="M111 51h95m-95 24h165" stroke="#dddcd2" stroke-width="11"/>`:
          star(65,70)+label(131,61,'星图',16)+label(155,87,'星光天文馆')+box(235,51,68,36,sun,16)+label(269,74,'借阅')):
          label(170,56,state===2?'已选「只看可借」':'暂时不知道书的数量')+
          box(118,70,104,30,sun,14)+label(170,90,state===2?'清除筛选':'重新查找')}`),
        ['灰块占好了位置。还不知道有没有符合条件的书。','真实书目替换了占位，现在可以打开这本书。','已经查完，当前条件下确实是 0 本。去掉筛选还能看看别的书。','查询失败，先让人重试。此时不能把书架说成空的。'][state]]
    })
  }

  function dates(){
    show('换个日期，还是换个柜子？','模拟预约 · 只改出问题的那一项。看看已经填好的内容有没有保留下来。',[
      pick('办理条件',['遇到闭馆日','柜子已满','换到空柜'],id==='error-recovery'?1:0)],n=>{
      const fields=['小满',n===0?'周二':'周三',n===2?'B 柜':'A 柜']
      return [picture(126,fields.map((v,i)=>`<g transform="translate(${16+i*106} 0)">
        ${label(48,24,['姓名','日期','取书柜'][i])}${box(0,37,96,43,n+1===i?'#ffd4c7':mint)}
        ${label(48,64,v,16)}</g>`).join('')+label(170,109,['周二闭馆，请另选日期','A 柜已满，同楼层 B 柜可用','周三 · B 柜，可以提交'][n],14)),
        ['选日期时就说明周二闭馆，避免填完才被退回。','提交时柜子刚好满了。姓名、日期都保留，只要换个柜子。','其余两栏不变，继续提交。换柜不需要重填整张表。'][n]]
    })
  }

  function disclose(){
    show('要印大字票，先猜该点哪儿','模拟打票机 · 先收起设置，改一次入口的名字，再展开。两版里面的选项完全相同。',
      [pick('按钮上的文字',['写「更多」','写清用途'],id==='information-scent'?0:1),pick('设置内容',['收起设置','展开设置'])],(clear,open)=>{
      return [picture(160,`${box(23,7,294,146)}
        ${label(170,30,'参观票　·　1 份　·　A4　·　2 元',14)}
        ${box(40,44,260,37,clear?lilac:'#e9e8e2')}
        ${label(170,68,clear?'字号与页边距':'更多',15)}
        <path d="M264 60l6 6 6-6" fill="none" transform="rotate(${open?180:0} 270 63)"/>
        ${open?box(40,92,123,42)+box(174,92,126,42)+label(101,118,'字号 · 大')+label(237,118,'页边距 · 窄'):
        label(170,117,'已选大字 · 窄边距',14)}`),
        (open?'展开后才出现具体选项。':'收起后仍能核对总价和已经选好的内容。')+
        (clear?'入口直接说出里面有什么，这条线索更具体。':'只写「更多」，要猜里面有没有字号。')]
    })
  }

  function find(){
    if(id==='faceted-navigation'){
      show('周六的儿童场还有几场？','演示日程 · 先限定两项，再改变场地。三项都要满足。',[pick('场地',['不限场地','只看室内'])],indoor=>{
        const events=[['星球剧场','室内','儿童'],['望远镜体验','室外','儿童'],['星图讲座','室内','成人']]
        const selected=events.filter(([,site,audience])=>audience==='儿童'&&(!indoor||site==='室内'))
        return [picture(144,label(170,21,'周六　·　儿童　·　'+(indoor?'室内':'不限场地'),15)+
          selected.map(([name,site],i)=>box(26,39+44*i,288,36,i?mint:lilac)+label(170,62+44*i,name+'　/　'+site,14)).join('')+
          (indoor?label(170,113,'已隐藏室外的望远镜体验',12):'')),
          '找到 '+selected.length+' 场。日期和年龄条件不变，'+(indoor?'再加室内条件，两场剩下一场。':'取消场地条件，望远镜体验回来了。')]
      })
    }else if(id==='breadcrumbs'){
      show('两个“回去”，回到同一个地方吗？','示意图 · 从消息里的直链进入月球厅。沿着两条路线各走一次。',[pick('回去的方法',['点上级「展厅」','浏览器返回'])],back=>[
        picture(123,box(14,9,91,36,back?sun:cream)+label(59,32,'同学的消息')+
          box(230,44,95,36,lilac)+label(277,68,'月球厅')+
          box(14,79,91,36,back?cream:sun)+label(59,103,'全部展厅')+
          `<path d="M226 53 112 26m13-4-13 4 9 9M226 72 112 97m10-10-10 10 13 4" fill="none"/>`+
          label(169,24,'来时的路',12)+label(169,112,'所属栏目',12)),
        back?'浏览器沿刚才的访问记录回到消息页。':'面包屑沿网站的层级回到「展厅」，还能继续找火星厅。'
      ])
    }else if(id==='signifier'){
      show('能从票面看出还有下一页吗？','两张示意图都能翻页，只改变露出的提示。',[pick('翻页提示',['不提示','露出票边并标注'])],hint=>[
        picture(132,(hint?box(80,10,191,80,mint):'')+box(67,10,184,80,lilac)+star(101,50,1.13)+
          label(180,46,'月球厅',17)+label(180,67,'入馆票')+(hint?label(170,118,'←　左右翻看　→',15):'')),
        hint?'露出的边缘和文字告诉人还有另一张票，也暗示了操作方向。':'只有一张完整的票。翻页能力仍在，外观上却很难发现。'
      ])
    }else{
      show('要查今晚是否开场，往哪里找？','同一处公告页，试试两组摘要。下方的选择只是小满的可能反应，不能当作每个人的决定。',[pick('公告摘要',['只列旧闻','先列今日变更'])],fresh=>[
        picture(117,box(10,12,149,93,fresh?sun:cream)+label(84,39,'公告',16)+
          label(84,66,fresh?'今日变更':'上周花絮')+label(84,88,fresh?'今晚天气提示':'上月回顾')+
          box(181,12,149,93,fresh?cream:sun)+label(255,39,'场次日历',16)+label(255,66,'今晚场次')+label(255,88,'天气与开放情况')),
        fresh?'公告已经露出今天的线索，小满可能留在这里继续读。':'再翻旧闻要花时间，小满可能愿意换到日历找今晚的消息。'
      ])
    }
  }

  function latency(){
    show('两次查书，何时有回音？','模拟时间轴 · 两版都在 2 秒时可选书。试着停在中间，比较当时看得到的内容。感受还需问读者本人。',
      [slider('查书后',0,2000,100,800,'毫秒')],ms=>{
        const x=72+ms*.12
        return [picture(151,`
          ${[42,100].map((y,i)=>{
            const ready=ms===2000, ack=i&&ms>=100
            return `${label(36,y+5,i?'先回音':'等结果')}
            ${box(72,y-13,240,26,cream,6)}
            <path d="M72 ${y}h${ms*.12}" stroke="${i?blue:ink}" stroke-width="4"/>
            ${i?`<circle cx="84" cy="${y}" r="4" fill="${sun}"/>`:''}
            ${label(190,y-21,ready?'《星图》可以点了':ack?'正在查找《星图》':'页面还没变化',13,ack&&!ready?blueText:ink)}`
          }).join('')}
          <path d="M${x} 28v25m0 34v28" stroke="#bc371b" stroke-width="2" stroke-dasharray="3 4"/>
          ${label(72,136,'按下')}${label(192,136,'1 秒')}${label(312,136,'2 秒')}`),
          ms===2000?'两版同时显示可用结果，先回应没有缩短本次查书时间。':ms<100?'刚按下，两个页面都还没有变化。':'只有第二版在第 100 毫秒就有了反馈。你还想按第二次吗？']
      })
  }

  function fallback(){
    show('取书柜地图坏了怎么办？','简化路线图 · 切换浏览器能力。两种设计都要保住取书码和地址，再比较它们先考虑哪一步。',
      [pick('设计起点',['优雅降级','渐进增强'],id==='progressive-enhancement'?1:0),pick('设备能力',['能显示地图','地图不可用'],id==='graceful-degradation'?1:0)],(base,missing)=>{
      const sign=`${box(12,88,316,44,cream)}${label(170,115,'取书码 305　·　一楼东门进，左转到 2 号柜',13)}`
      const map=`${box(12,8,316,71,'#d9f5dc')}<path d="M309 43H132V71M132 16V43H38" fill="none" stroke="white" stroke-width="13"/>
        <path d="M294 43H132V70m-6-7 6 7 6-7" stroke="${blue}" stroke-width="4" fill="none"/>
        ${label(285,29,'东门')}${label(82,70,'2 号柜')}`
      return [picture(141,sign+(missing?label(170,46,base?'基础页 · 不添加地图':'地图不可用 · 保留文字路线',15):map)),
        (base?'先做好文字页。':'先设计带地图的页面。')+(missing?'现在只有文字，仍然知道去哪里、用哪个码。':base?'设备支持，再加上地图。':'地图和文字路线都可用。')]
    })
  }

  function save(){
    // 人工送回回执，不使用计时器，不读写书里的收藏。
    const start=id==='pessimistic-update'?1:0
    let wait=start,state='idle'
    root.innerHTML=`<div class="ix-board">
      <div class="ix-lab-head"><h3>收藏一册《星图》</h3><button class="ix-reset" type="button">重来</button></div>
      <div class="ix-stage ix-save">
        <div class="ix-book-row">${drawing('100 100',`<g transform="translate(0 9) rotate(-7 42 40)">${box(12,0,64,82,blue,6)}
          <path d="M22 2v77" stroke="#a5c0ff"/>${star(48,34,1.35)}<path d="M35 61h24" stroke="white"/></g>`,2)}
          <div><b>星图</b><span></span></div>
          <button type="button" class="ix-star"></button>
        </div>
      </div>
      <div class="ix-controls">
        <div role="group" aria-label="更新方式"><button type="button">乐观更新</button><button type="button">等确认再更新</button></div>
        <div role="group" aria-label="模拟书站回执"><button type="button">成功</button><button type="button">明确失败</button><button type="button">超时</button></div>
      </div>
      <p role="status" aria-atomic="true"></p></div>
      <figcaption>本地模拟 · 点收藏，再替书站送回一次结果。等待时切换更新方式，看哪一版会先亮星。不会修改你的收藏。</figcaption>`
    const modes=[...root.querySelectorAll('.ix-controls div:first-child button')]
    const outcomes=[...root.querySelectorAll('.ix-controls div:last-child button')]
    const starButton=$('.ix-star')
    function paint(){
      const saving=state==='pending'||state==='unknown', lit=state==='saved'||!wait&&saving
      const title={idle:'未收藏',pending:'待同步',unknown:'结果待核对',saved:'收藏成功',failed:'保存失败'}
      const info={idle:'书站里还没有这本收藏。先点右侧的「收藏」。',
        pending:wait?'已经提交。等书站确认才亮星，先选一种回执。':'星星已亮，书站还没确认。选「明确失败」看它会不会回滚。',
        unknown:'超时只表示没等到答复。先查询原请求，不重复收藏。请选择查到的结果。',
        saved:'书站确认保存成功，星星保持点亮。',
        failed:wait?'书站拒绝保存，星星一直没亮。可以重试。':'书站拒绝保存，星星从实心恢复为空心。这就是回滚，可以再试一次。'}
      $('.ix-book-row span').textContent=title[state]
      starButton.innerHTML=`<svg viewBox="0 0 32 32" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="${lit?sun:'none'}" d="m16 2 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z"/></svg>${({idle:'收藏',pending:'同步中',unknown:'待核对',saved:'已收藏',failed:'重试'})[state]}`
      starButton.setAttribute('aria-disabled',saving||state==='saved')
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',wait===i))
      outcomes.forEach((b,i)=>{
        b.setAttribute('aria-disabled',!saving||state==='unknown'&&i===2)
        b.textContent=(state==='unknown'?['查到成功','查到失败','超时']:['成功','明确失败','超时'])[i]
      })
      $('[role=status]').textContent=info[state]
    }
    starButton.onclick=()=>{if(state==='idle'||state==='failed'){state='pending';paint()}}
    modes.forEach((b,i)=>b.onclick=()=>{
      if(i!==wait&&(state==='saved'||state==='failed'))state='idle'
      wait=i;paint()
    })
    outcomes.forEach((b,i)=>b.onclick=()=>{
      if(b.getAttribute('aria-disabled')==='true')return
      state=['saved','failed','unknown'][i];paint()
    })
    $('.ix-reset').onclick=()=>{wait=start;state='idle';paint()}
    paint()
  }

  function panels(){
    const descriptions={
      tabs:['两张面板，留住同一个选择','模拟剧场 · 切到「场次」改日期，再切走、切回来。左右键移动焦点，回车或空格选中。'],
      accordion:['一次能打开几段？','模拟须知 · 展开两段，然后只收起其中一段。也可以用 Tab 走到标题，按空格展开。'],
      'modal-dialog':['座位要留着吗？','模拟订票 · 打开对话框，试试 Tab 和 Esc。取消后看焦点回到哪里。不会实际订票或退票。'],
      'focus-order':['焦点会经过哪一站？','模拟订票 · 从日期开始，按 Tab 或 Shift + Tab，看看蓝框停在哪里。触屏也可依次点选。']
    }
    const tabs=id==='tabs', fold=id==='accordion', modal=id==='modal-dialog'
    const days=`<label>日期 <select><option>周六</option><option>周日</option></select></label>`
    const demo=tabs?`<div role="tablist" aria-label="星球剧场">
      <button type="button" role="tab" id="ix-intro" aria-controls="ix-show">介绍</button>
      <button type="button" role="tab" id="ix-times" aria-controls="ix-calendar">场次</button></div>
      <div role="tabpanel" id="ix-show" aria-labelledby="ix-intro" tabindex="0">星球剧场 · 在半球形银幕上看月球。</div>
      <div role="tabpanel" id="ix-calendar" aria-labelledby="ix-times">${days}　下午 2 点开场</div>`:
      fold?['入馆','寄存','离馆'].map((s,i)=>`<details><summary>${s}</summary>${['开场前 15 分钟可以进场。','大书包放在门口的寄存柜。','记得带走寄存柜里的物品。'][i]}</details>`).join(''):
      modal?`<p>周六下午 2 点 · 3 排 6 座</p><button type="button" class="ix-give-up">放弃座位</button>
        <dialog aria-labelledby="ix-confirm"><h3 id="ix-confirm">放弃 3 排 6 座吗？</h3>
        <form method="dialog"><button type="submit" value="keep" autofocus>保留座位</button><button type="submit" value="give-up">确认放弃</button></form></dialog>`:
      `<div class="ix-stops">${days}<label>场次 <select><option>下午</option><option>晚上</option></select></label>
        <button type="button">提交</button></div>`
    root.innerHTML=`<div class="ix-board">
      <div class="ix-lab-head"><h3>${descriptions[id][0]}</h3><button class="ix-reset" type="button">重来</button></div>
      <div class="ix-stage"><div class="ix-theater">${demo}</div></div>
      <p role="status"></p></div><figcaption>${descriptions[id][1]}</figcaption>`
    const status=$('[role=status]')
    function start(){
      root.querySelectorAll('select').forEach(el=>el.selectedIndex=0)
      if(tabs){
        const controls=[...root.querySelectorAll('[role=tab]')]
        const activate=index=>{
          controls.forEach((b,i)=>{
            b.setAttribute('aria-selected',index===i)
            b.tabIndex=i===index?0:-1
            $('#'+b.getAttribute('aria-controls')).hidden=i!==index
          })
          status.textContent='只显示「'+controls[index].textContent+'」面板。当前选择是'+$('select').value+'。'
        }
        controls.forEach((b,i)=>{
          b.onclick=()=>activate(i)
          b.onkeydown=e=>{
            if(e.key==='ArrowRight'||e.key==='ArrowLeft')controls[1-i].focus()
            else if(e.key==='Home')controls[0].focus()
            else if(e.key==='End')controls[1].focus()
            else return
            e.preventDefault()
          }
        })
        $('select').onchange=()=>activate(1)
        activate(0)
      }else if(fold){
        const parts=[...root.querySelectorAll('details')]
        const count=()=>status.textContent='已展开 '+parts.filter(p=>p.open).length+' 段。这里允许逐段开合，方便放在一起看。'
        parts.forEach(p=>{p.open=false;p.ontoggle=count})
        count()
      }else if(modal){
        const trigger=$('.ix-give-up'), dialog=$('dialog')
        trigger.textContent='放弃座位'
        trigger.setAttribute('aria-disabled','false')
        status.textContent='座位已保留。打开确认框不会立即改变结果。'
        trigger.onclick=()=>{
          if(trigger.getAttribute('aria-disabled')==='true')return
          dialog.returnValue='keep'
          dialog.showModal()
        }
        dialog.onclose=()=>{
          const released=dialog.returnValue==='give-up'
          status.textContent=released?'演示座位已放弃。点重来可以恢复。':'对话框已关闭，座位仍保留。焦点回到了发起操作的按钮。'
          if(released){trigger.setAttribute('aria-disabled','true');trigger.textContent='已放弃'}
          trigger.focus({preventScroll:true})
        }
      }else{
        const stops=[...root.querySelectorAll('.ix-stops select,.ix-stops button')]
        stops.forEach((b,i)=>b.onfocus=()=>status.textContent='第 '+(i+1)+' 站 · '+['选择日期','选择场次','提交选择'][i])
        stops[2].onclick=()=>status.textContent='模拟提交 · '+stops[0].value+stops[1].value+'。没有发送数据。'
        status.textContent='先到日期，再选场次，最后到提交。'
      }
    }
    $('.ix-reset').onclick=start
    start()
  }

  function fields(){
    if(id==='autocomplete'){
      show('慢一步的候选该显示吗？','模拟搜索 · 月球厅和月相课是两个不同的结果。观察旧查询晚到时输入框里的字。',[pick('输入进度',['输入「月」','再输「相」','旧结果晚到'])],n=>[
        picture(132,box(31,10,278,36)+label(70,34,n?'月相':'月',16)+
          box(31,52,278,32,lilac)+label(170,73,n?'月相课':'月球厅')+
          (n?label(170,110,n===2?'旧的「月」已过期':'仅匹配「月相」'):box(31,90,278,32)+label(170,111,'月相课'))),
        ['输入一个字，有两条候选。','继续输入，候选缩到一条。','旧的两条结果晚到了，丢弃它们，保留和当前输入一致的「月相课」。'][n]
      ])
    }else{
      show('三位数字，什么时候提醒？','模拟填写 · 一次只变动一个条件，分辨正在输入、暂时离开和改好后的提示。',[pick('填写进度',['正在输入','移开焦点','补上第 4 位'])],n=>[
        picture(124,label(170,23,'入馆编号 · 4 位数字',15)+box(64,37,212,44,n===1?'#ffddd2':cream)+
          label(170,66,n===2?'0 2 4 8':'0 2 4',19)+(n===0?`<path d="M197 47v22" stroke="${blue}"/>`:'')+
          label(170,106,['','还差 1 位','格式正确'][n],14)),
        ['人还在填，先不报错。','已经离开这一栏，指出还要补几位。','格式合适了，撤掉错误提示。编号能不能用还要核对。'][n]
      ])
    }
  }

  function progress(){
    const cases=[
      ['借到','拒绝','守住','满足','两张申请都有答复，只有一张有效借条。拒绝也算给出答复。'],
      ['借到','也借到','违反','满足','两人都有了答复，但同一册同时借出两次。这就是有限记录里的安全性反例。'],
      ['借到','永远等','守住','违反','假定乙从此一直等。没有重复借出，乙却永远得不到答复。'],
      ['借到','还在等','目前守住','待定','只看到乙等了 5 分钟。若没有规定答复时限，不能据此断定乙永远等不到。']
    ]
    show('一册书，两张申请','简化模型 · 只看这两张申请。安全性要求同一册不重借，活性要求每张都有答复。「永远等」是设定的结局。',[
      pick('办理结果',['一借一拒','都借到','乙永远等','只看 5 分钟'],id==='safety'?1:2)],n=>{
      const [a,b,safety,live,why]=cases[n]
      return [picture(134,[a,b].map((v,i)=>box(16+i*161,9,147,45,cream)+label(89+i*161,37,(i?'乙':'甲')+'　'+v,16)).join('')+
        box(16,74,147,45,n===1?coral:mint)+label(89,102,'安全性 · '+safety,15)+
        box(177,74,147,45,n===2?coral:n===3?sun:mint)+label(250,102,'活性 · '+live,15)),why]
    })
  }

  function queue(){
    if(id==='fairness'){
      show('小满什么时候有机会？','演示条件 · 图里这 6 格将一直重复。假定小满始终没被选中，比较两种公平约定。',[
        pick('机会分布',['一直可取','隔次可取','以后都不可取'])],n=>{
        const available=Array.from({length:6},(_,i)=>n===0||n===1&&i%2===1)
        return [picture(110,available.map((can,i)=>box(12+54*i,17,46,40,can?mint:cream)+label(35+54*i,42,can?'可取':'忙',14)).join('')+
          label(170,88,['弱公平、强公平都不允许一直跳过','只有强公平不允许一直跳过','两种公平都不能凭空创造机会'][n],14)),
          ['一直可以做，弱公平就要求最终要做。','机会会无限次出现，却每次都很短。弱公平没有给出保证。','如果永远不具备条件，先查为什么窗口总在忙。'][n]]
      })
      return
    }
    const start=({deadlock:0,livelock:1,starvation:2,'deadlock-freedom':3})[id]
    const rows=[
      ['等印章','等印章','等印章','等登记簿','等登记簿','等登记簿','死锁 · 互相等','甲拿着簿，乙拿着章。各等对方先放手，没有人能继续。'],
      ['拿簿','让开','再拿簿','拿章','让开','再拿章','活锁 · 有动作，没办成','双方总是一起让开，又同时拿回原物。动作在变，完成数一直是零。'],
      ['办好','办好','办好','未轮到','未轮到','未轮到','饥饿 · 只有甲在进展','甲每次都抢先。总有人能拿到锁，乙却永远轮不到。'],
      ['办好','等候','办好','等候','办好','等候','这次两边都有进展','甲乙都在陆续办完借单。一次顺利的记录不能证明所有调度都不会死锁。']
    ]
    show('看动作，也看办成几件','简化模型 · 从左到右读。假定前 3 种局面一直按图中规律持续。最后一例只展示这 3 轮。',[
      pick('两窗口的行为',['互相等','一起让','甲总先办','轮流办'],start)],n=>{
      const cells=rows[n]
      return [picture(153,`${label(26,38,'甲',16)}${label(26,90,'乙',16)}
        ${cells.slice(0,6).map((s,i)=>{
          const x=46+i%3*96, y=i<3?12:64
          return box(x,y,87,41,s==='办好'?mint:s==='让开'?sun:cream)+label(x+43,y+26,s,14)
        }).join('')}${label(170,137,cells[6],15)}`),cells[7]]
    })
  }

  function order(){
    const seq=id==='sequential-consistency'
    show('读到这个数，排得出顺序吗？','模拟一个寄存器 · 初值 0，甲只写一次 1，乙只读一次。每条横线从发起到返回，时间向右。换一换乙的区间和读数。',[
      pick('乙何时读取',['写之前','与写重叠','写完再读'],seq?2:1),pick('乙读到的值',['读到 0','读到 1','读到 2'])],(timing,value)=>{
      const [from,to]=[[82,136],[180,262],[243,318]][timing]
      const possible=value!==2
      const linear=possible&&(timing===1||value===(timing===2?1:0))
      const explain=!possible?'没有人写过 2，两种规则都解释不了。':
        linear?(value?'让甲的写先于乙的读生效，乙读到新值 1。':'让乙的读先于甲的写生效，乙读到初值 0。')+(timing===1?'两段有重叠，反过来排也有可能，但读数要跟着变。':''):
        timing===2?'写已经返回，读才开始。可线性化要求读到 1。顺序一致性允许把乙的读排到甲的写之前。':
        '乙读完时，甲还没有开始写。可线性化要求读到 0。顺序一致性允许把甲的写排在乙的读之前。'
      const bar=(y,x1,x2,fill,txt)=>box(x1,y,x2-x1,28,fill,6)+label((x1+x2)/2,y+19,txt,14)
      return [picture(179,`<path d="M76 17h246l-7-5m7 5-7 5M150 26v85m78-85v85" fill="none" stroke-width="1.4" stroke-dasharray="4 3"/>
        ${label(40,21,'时间')}${label(40,55,'甲写入',14)}${label(40,99,'乙读取',14)}
        ${bar(36,150,228,sun,'写 1')}${bar(80,from,to,lilac,'读 '+value)}
        ${bar(133,10,165,linear?mint:'#ffd5c8','可线性化 · '+(linear?'可以':'不行'))}
        ${bar(133,175,330,possible?mint:'#ffd5c8','顺序一致 · '+(possible?'可以':'不行'))}`),explain]
    })
  }

  function race(){
    show('两笔加一，一共加了几？','模拟两个窗口的操作次序 · 从上往下读。两笔借阅都成功，初值为 5，正确结果应为 7。',[pick('操作次序',['两边先读','甲办完乙再读'])],serial=>{
      let count=5
      const saved={}, log=[]
      for(const event of serial?['甲读','甲写','乙读','乙写']:['甲读','乙读','甲写','乙写']){
        const who=event[0]
        if(event[1]==='读')saved[who]=count
        else count=saved[who]+1
        log.push([who,event[1]==='读'?'读到 '+count:'写回 '+count,count])
      }
      return [picture(186,label(170,20,'共享计数 · 从 5 开始',15)+log.map(([who,s,value],i)=>{
        const y=30+i*38
        return box(26,y,143,30,who==='甲'?mint:lilac)+label(97,y+20,who+'　'+s,14)+label(245,y+20,'当前值　'+value,14)
      }).join('')),serial?'甲写回 6，乙再读到 6。最后写回 7，两次增加都保留了。':'两边读到的都是 5，先后写回的都是 6。少记了一次。']
    })
  }

  function truth(){
    show('没人参加，算全员通过吗？','模拟普通成绩数组 · 60 分及格。程序会实际运行 every 和 some。切换名单，比较「都」「至少一个」和「非空且都」。',[
      pick('成绩名单',['空名单','都及格','有过有没过','都没过'],id==='vacuously-true'?0:2)],n=>{
      const scores=[[],[60,80],[40,80],[40,50]][n]
      let calls=0
      const all=scores.every(x=>{calls++;return x>=60})
      const any=scores.some(x=>x>=60)
      const pass=scores.length>0&&all
      const check=(y,txt,v)=>label(122,y+20,txt,14)+box(230,y,82,28,v?mint:'#ffd5c8')+label(271,y+20,String(v),15)
      return [picture(161,label(170,23,'成绩　[ '+scores.join(', ')+' ]',17)+check(37,'每个都及格 · every',all)+
          check(77,'至少一个及格 · some',any)+check(117,'有人参加 且 每个都及格',pass)),
        n?'every 实际检查了 '+calls+' 人。'+['','人人都及格，也有人及格。','40 分是反例，80 分是有人及格的例子。','第一位就没通过，查到反例时 every 会停下。'][n]:
        'every 实际检查了 0 人。没找到反例，所以返回 true。没有人参加，另外两项都是 false。']
    })
  }

  function anticipation(){
    show('先蹲一下，还是直接跳？','同样的起跳时刻与高度 · 逐帧看两个角色。在起跳前，只有右边先改变姿态。',[slider('动作时刻',0,4,1,0,'帧')],frame=>{
      const y=[84,84,84,28,84][frame]
      const pose=(x,right)=>{const crouch=right&&frame===1;return '<g transform="translate('+x+' '+(y+(crouch?12:0))+') scale(1 '+(crouch?.67:1)+')">'+box(-19,-32,38,32,right?mint:lilac,7)+ '<g transform="translate(0 -16)">'+eyes+'</g></g>'}
      return [picture(142,label(86,18,'直接跳',14)+label(254,18,'预备动作',14)+
        '<path d="M12 86H160M180 86H328" stroke-width="2" stroke-dasharray="4 3"/>'+pose(86,false)+pose(254,true)+
        label(86,113,['准备','等待','等待','起跳','落地'][frame])+label(254,113,['准备','下蹲','蓄力结束','起跳','落地'][frame])+label(170,137,'第 '+frame+' 帧 · 同一时间轴',12)),
        ['两边都在地面，先猜谁会跳。','右边先下蹲，给出起跳线索；左边仍等待。','两边都尚未起跳。','两边在同一帧起跳，示意高度相同。','两边一同落地。'][frame]]
    })
  }
  function affordance(){
    show('把手和门锁，是同一回事吗？','左门始终能打开；右门可独立改变提示和门锁。切换「试着推门」看实际结果。',[
      pick('右门提示',['无提示','有把手和文字'],1),pick('右门门锁',['没锁','已锁']),pick('试着推门',['观察','尝试打开'])],(hint,locked,attempt)=>{
      const door=(x,handle,lock)=>{const open=attempt&&!lock;return box(x,24,86,99,cream,3)+
        (open?'<path d="M'+x+' 24l-31 15v80l31 4z" fill="'+mint+'"/>':box(x+4,29,78,90,lilac,2))+
        (handle&&!open?box(x+57,70,15,7,sun,3)+label(x+43,49,'推',13):'')+
        label(x+43,145,attempt?(lock?'不能打开':'已打开'):'还没尝试',14)}
      return [picture(161,label(84,16,'左门 · 无提示')+label(258,16,'右门')+door(42,false,false)+door(215,hint,locked)),
        attempt?(locked?'左门真的打开了；右门被锁住，即使有把手也无法打开。':'两扇门都真的能开。提示只影响你能否发现行动。'):'先观察，再尝试。右门提示与门锁可以独立改变。']
    })
  }
  function semanticZoom(){
    const records=[
      [['跨 AZ 切流','通过'],['实例重建','通过'],['配置回滚','通过'],['地域切换','未知 · 缺结果证据']],
      [['故障隔离','通过'],['读流量切换','通过'],['写恢复','失败'],['回滚','失败']]]
    show('放大一张演练看板','固定八个合成场景：五通过、二失败、一未知。切换缩放方式和尺度，数据与服务范围不变。',[
      pick('缩放方式',['普通放大','语义缩放'],1),slider('尺度',1,3,1,1,'档'),pick('聚焦服务',['A 网关','B 订单'])],(semantic,level,svc)=>{
      const card=(x,y,w,h,txt,fill=cream,size=14)=>box(x,y,w,h,fill)+label(x+w/2,y+h/2+5,txt,size)
      let diagram,conclusion
      if(!semantic||level===1){const k=semantic?1:[1,1.18,1.40][level-1];diagram=label(170,19,'全部场景 · 8 项')+'<g transform="translate(170 74) scale('+k+') translate(-170 -74)">'+card(73,47,194,53,'5 / 8 通过',mint,21)+label(170,117,'2 失败 · 1 未知',13)+'</g>';conclusion=semantic?'总览只有总体结果；继续放大可见服务明细。':'只是把同一张汇总卡放大，没有新增场景证据。'}
      else if(level===2){diagram=label(170,19,'同一批演练 · 按服务')+card(14,37,312,45,'A 网关：3 通过 · 1 未知',mint)+card(14,92,312,45,'B 订单：2 通过 · 2 失败',lilac);conclusion='总数仍是 5 通过、2 失败、1 未知；现在知道缺证据来自网关。'}
      else {diagram=label(170,18,svc?'B 订单 · 4 场景':'A 网关 · 4 场景')+records[svc].map(([n,v],i)=>card(12,29+31*i,316,28,n+'　'+v,v.includes('未知')?lilac:v==='失败'?'#ffd5c8':mint,12)).join('');conclusion=svc?'订单的写恢复和回滚失败。':'地域切换没有足够证据，不能算通过或失败。'}
      return [picture(165,diagram),conclusion]
    })
  }
  function backpressure(){
    show('队列要满了，还发八项吗？','教学模拟 · 每轮先消费，再产生需求。生产者每轮想发 8 项，队列上限 12。按额度时未发送工作暂缓产生，不是消失。',[
      pick('发送规则',['固定发送','有额度才发']),slider('消费上限',1,8,1,3,'项/轮'),slider('推进轮数',1,6,1,4,'轮')],(controlled,c,rounds)=>{
      let q=0,processed=0,rejected=0,deferred=0
      for(let i=0;i<rounds;i++){const consumed=Math.min(q,c);q-=consumed;processed+=consumed;const accepted=Math.min(8,12-q);q+=accepted;if(controlled)deferred+=8-accepted;else rejected+=8-accepted}
      const cells=Array.from({length:12},(_,i)=>box(8+i*27,65,24,28,i<q?(controlled?mint:sun):cream,3)).join('')
      return [picture(168,label(170,19,'生产者 8 /轮　→　队列　→　消费者 '+c+' /轮',12)+
        label(170,52,'队列 '+q+' / 12',16)+cells+
        label(170,119,'已消费 '+processed+'　已拒绝 '+rejected+'　暂缓 '+deferred,13)+label(170,148,'需求 '+rounds*8+' = 消费 + 队列 + 拒绝 + 暂缓',12)),
        controlled?'下游剩余额度约束上游，累计暂缓 '+deferred+' 项，队列不会无限增加。':'发送不随下游收缩，累计有 '+rejected+' 项到达后被拒绝。']
    })
  }
  function hysteresis(){
    show('同样 25℃，风扇为什么状态不同？','模拟温度顺序。A 单阈值 ≥25℃ 开；B ≥26℃ 开、≤24℃ 关。选择路径，看最后温度相同的两次结果。',[
      pick('温度轨迹',['27→25','23→25','临界点抖动']),slider('推进步数',1,6,1,6,'步')],(mode,step)=>{
      const seq=[[23,27,25,25,25,25],[27,23,25,25,25,25],[24,25.2,24.8,25.1,24.9,25]][mode].slice(0,step)
      let a=false,b=false,ca=0,cb=0
      for(const t of seq){const na=t>=25,nb=b?t>24:t>=26;ca+=Number(a!==na);cb+=Number(b!==nb);a=na;b=nb}
      const row=(y,title,state,count)=>box(12,y,316,37,state?mint:lilac)+label(170,y+23,title+'：'+(state?'运行':'关闭')+' · 切换 '+count+' 次',14)
      return [picture(148,label(170,17,'当前 '+seq.at(-1)+'℃ · 初始关闭',16)+
        label(170,41,seq.join(' → '),12)+row(51,'单阈值 A',a,ca)+row(98,'滞回 B',b,cb)),
        'A '+(a?'开':'关')+'，B '+(b?'开':'关')+'。B 在 24 至 26℃ 之间保持先前状态；切换次数分别为 '+ca+' 与 '+cb+'。']
    })
  }
  function goodput(){
    show('拒绝移到入口，有效完成增加了吗？','理想稳态 · 固定需求 1000/s，无重试和等待，准入的工作均按时正确完成。改变库存容量与拒绝位置。',[
      pick('策略',['库存拒绝','入口按反馈准入']),slider('库存上限',100,1000,100,300,'次/秒')],(early,c)=>{
      const r=1000-c,arr=early?c:1000
      const bar=(y,value,name,fill)=>label(64,y+15,name,12)+box(112,y,216,23,cream,4)+(value?box(112,y,216*value/1000,23,fill,4):'')+label(220,y+16,value,14)
      return [picture(178,bar(8,1000,'原始需求',lilac)+bar(43,arr,'到达库存',sun)+bar(78,c,'有效完成',mint)+
        label(170,134,'入口拒绝 '+(early?r:0)+'　库存拒绝 '+(early?0:r),13)+label(170,161,'用户有效完成 '+c/10+'%',14)),
        early?'少了 '+r+' 次/秒下游调用；有效吞吐仍是 '+c+' 次/秒。':'一千次/秒都抵达库存，拒绝 '+r+' 次；有效吞吐 '+c+' 次/秒。']
    })
  }

  function squashStretch(){
    show('同一条弹跳路线，两种形状','教学示意 · 两版球的下缘沿相同路径移动，右球在下落、碰地、反弹时改变形状。拖动帧和变形强度；宽高乘积保持不变。',[
      slider('弹跳帧',0,4,1,0,'帧'),slider('变形强度',0,100,20,80,'%')],(frame,intensity)=>{
      const bottom=[70,103,129,97,63][frame],radius=17,stretch=1+([0,.42,-.42,.32,0][frame])*intensity/100
      const ry=radius*stretch,rx=radius/stretch
      const ball=(x,rx,ry,fill)=>`<ellipse cx="${x}" cy="${bottom-ry}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="2"/>`
      return [picture(176,label(83,16,'固定圆形',14)+label(255,16,'挤压与拉伸',14)+
        '<path d="M12 129H159M181 129H328" stroke-dasharray="4 3" stroke-width="2"/>'+ball(83,17,17,lilac)+ball(255,rx,ry,mint)+
        label(170,148,['准备','下落','碰地','反弹','最高点'][frame],14)+label(170,169,'右球宽 '+(2*rx).toFixed(1)+' · 高 '+(2*ry).toFixed(1)+'（示意单位）',12)),
        frame===2&&intensity?'右球碰地时变宽、变矮，宽高乘积不变，容易表现柔软。':frame===1||frame===3? '同样的下缘位置，右球可沿运动方向拉长。':'球复原成圆形；把帧拖到 2 看碰地变形。']
    })
  }
  function staleRevalidate(){
    show('过期的公告，先展示还是等待？','模拟缓存 max-age=10 秒，可额外陈旧 5 秒（10 ≤ age < 15）。假定后台验证成功且花 3 秒，新版本可供后续请求；当前返回的旧响应不会自己更新。',[
      pick('策略',['过期就等','SWR 先旧后验'],1),slider('请求时缓存年龄',0,20,1,12,'秒'),slider('请求后经过',0,3,1,0,'秒')],(swr,age,time)=>{
      const fresh=age<10,stale=!fresh&&swr&&age<15,done=time>=3
      const now=fresh?'旧版 · 仍新鲜':stale?'旧版 · 已过期':done?'新版公告':'等待验证'
      const next=fresh?'无需再验证':done?'新版可用':'验证中…'
      return [picture(159,label(170,20,'缓存年龄 '+age+' 秒 · 请求后 '+time+' 秒',13)+
        box(10,36,156,75,fresh||stale||done?mint:cream)+box(174,36,156,75,!fresh&&done?mint:lilac)+
        label(88,59,'本次请求',14)+label(88,87,now,13)+label(252,59,'后台 / 缓存',14)+label(252,87,next,13)+
        label(170,132,'本次首响应：'+(fresh||stale?'立即（模拟 0 秒）':'3 秒'),14)+label(170,153,stale?'返回的旧响应已结束，不保证自刷新':fresh?'缓存仍在新鲜期':'本次请求等待再验证',11)),
        fresh?'缓存仍新鲜，两个策略都可以立即返回。':stale?(done?'后台验证已完成；后续请求可以获取新版，本次返回仍是旧版。':'SWR 先返回可容忍的旧版，验证在后台进行。'):(done?'验证完成，本次请求现在拿到新版。':'不允许返回旧内容，本次请求等待 3 秒的验证。')]
    })
  }
  function coordinatedOmission(){
    show('服务暂停，哪些本该发出的请求消失了？','教学模拟 · 10 个原计划到达点（0–900 ms，每 100 ms 一项）。暂停结束后能并行完成，每次额外耗时 10 ms。等待型发压器跳过之前请求未返回的计划点；不是实际压测。',[
      pick('发压方式',['等前一项返回','按计划独立到达']),slider('暂停结束时刻',100,700,100,500,'毫秒')],(open,pause)=>{
      let lastEnd=-1,rows=[]
      for(let t=0;t<1000;t+=100){if(!open&&t<lastEnd){rows.push(null);continue}const end=Math.max(pause,t)+10;rows.push(end-t);lastEnd=end}
      const observed=rows.filter(v=>v!==null),slow=observed.filter(v=>v>100).length
      const bars=rows.map((v,i)=>{const x=15+32*i;if(v===null)return box(x,77,24,57,cream,3)+label(x+12,108,'—',14)
        const h=v*.115;return box(x,134-h,24,h,v>100?sun:mint,2)+label(x+12,Math.max(46,130-h),String(v),11)})
      return [picture(200,label(170,18,'计划到达 10 · 已记录 '+observed.length,15)+label(170,39,'延迟 ms · 超 100 ms：'+slow+' / '+observed.length,13)+
        bars.join('')+'<path d="M12 134H329" stroke-width="1"/>'+rows.map((_,i)=>label(27+32*i,152,String(i*100),10)).join('')+
        label(170,175,'计划到达时刻 ms · — 表示未发送',12)+label(170,192,'缺少的样本 '+(10-observed.length),12)),
        open?'保留了全部 10 个计划到达；'+slow+' 个等待超过 100 ms。':'等待上一请求返回导致少发 '+(10-observed.length)+' 个计划请求。观测到 '+observed.length+' 个，其中 '+slow+' 个超过 100 ms。']
    })
  }

  const labs={squashStretch,staleRevalidate,coordinatedOmission,anticipation,affordance,semanticZoom,backpressure,hysteresis,goodput,jump,height,impact,boxes,dodge,frames,results,dates,disclose,find,latency,fallback,save,panels,fields,progress,queue,order,race,truth}
  labs[entry.lab]()
}
})()
