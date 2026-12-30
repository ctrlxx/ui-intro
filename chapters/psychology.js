// 第七章 · 星光天文馆。所有示例在本页运行，不发送表单或保存演示输入。
(() => {
const cover = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="带行星光环的粉色大脑，正在眨眼思考"
       fill="none" stroke="#18181a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <g transform="rotate(-19 80 85)">
      <ellipse cx="80" cy="85" rx="76" ry="18" fill="#ffdf49"/>
      <ellipse cx="80" cy="85" rx="64" ry="10" fill="#dff3b1"/>
    </g>
    <path d="M39 112Q20 108 25 87Q12 74 28 60Q25 41 44 38Q49 20 69 27Q84 12 101 30Q119 25 124 47Q141 51 135 71Q150 86 133 101Q134 121 112 123Q104 139 86 130Q71 143 55 125Q39 127 39 112Z" fill="#ff98b1"/>
    <path d="M27 61q10-8 18-1m-1-22q11-2 15 9m11-20q10 4 8 15m23-12q-7 5-6 14m29 3q-10 0-12 10m22 14q-9-6-15 1M25 87q3-6 11-6m3 31q7 1 10-6m6 19q11-3 10-12m21 17q7-5 4-13m22 6q-8-2-7-11"/>
    <path d="M36 53q-1-7 8-8m11-9q5-5 12-2m13-5q5-4 12 1m17 8q5 1 6 6" stroke="#ffdbe3" stroke-width="4.2"/>
    <g transform="rotate(-9 80 76)">
      <ellipse cx="66" cy="67" rx="12.5" ry="17" fill="#fffdf1"/>
      <ellipse cx="94" cy="67" rx="12.5" ry="17" fill="#fffdf1"/>
      <path d="M60 44q7-5 13-1m15-1q7-3 11 2M73 87q8 10 16-1"/>
      <g fill="#18181a"><ellipse cx="70" cy="68" rx="5" ry="9"/><ellipse cx="98" cy="68" rx="5" ry="9"/></g>
      <path d="M50 82h4m55 0h4" stroke="#df405e" stroke-width="5"/>
    </g>
    <g transform="rotate(-19 80 85)">
      <path d="M4 85a76 18 0 0 0 152 0h-12a64 10 0 0 1-128 0z" fill="#ffdf49"/>
      <circle cx="39" cy="101" r="10" fill="#6da0ff"/><path d="M34 100q0-4 4-4" stroke="white" stroke-width="2"/>
    </g>
    <path d="M21 13q1 13 13 14-12 2-13 14-2-12-13-14 11-2 13-14zm116 96q2 11 12 12-10 2-12 12-2-10-11-12 10-1 11-12z" fill="#ffdf49"/>
    <path d="M116 18l1-10m8 15 7-10m0 17 12-4"/>
  </svg>`

// 先做一次找变化，再对照把修改处留在原位置的版本。
const attention = {
  title:'刚刚变了什么？',
  intro:'周六要去星光天文馆，小满在手机上帮大家查开场时间。看完下面的活动卡，打开同学发来的消息，再回到卡片。天文馆刚悄悄改了一处安排，你能找出来吗？',
  figure:`
    <div class="ps-notice">
      <style>
        .ps-notice{color:#1d2122;background-color:#dff3c8;background-image:radial-gradient(#2920481b 1px,transparent 1.2px);background-size:13px 13px;padding:clamp(13px,4%,30px);border-radius:18px;font-size:15px;line-height:1.55}
        .ps-notice [hidden]{display:none!important}
        .ps-notice button{border:1.6px solid #1d2122;font-size:14px;font-weight:650;min-height:44px;padding:8px 14px;border-radius:24px;background:#fff;color:#1d2122;line-height:1.45}
        .ps-notice button:focus-visible{outline:3px solid #2450d2;outline-offset:3px;box-shadow:0 0 0 3px white}
        .ps-notice .ps-main{background:#20201e;color:#fff}
        .ps-notice .ps-ticket{background:#fff;padding:clamp(12px,3%,20px);max-width:422px;margin:auto;border:2px solid;border-radius:18px;box-shadow:3px 4px #1d2122}
        .ps-ticket svg{width:100%;display:block;border-radius:11px}
        .ps-ticket .ps-sub{font-size:13px;color:#5e5d62;display:flex;align-items:center;justify-content:space-between;margin:13px 0 3px}
        .ps-ticket .ps-head{font-size:21px;letter-spacing:-.03em;font-weight:800}
        .ps-ticket .ps-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:12px 0 0;border-top:1px dashed #b0b3ad;padding-top:12px}
        .ps-facts>div{display:grid;text-align:center;border-radius:9px;padding:4px 1px}
        .ps-facts small{color:#535353;font-size:13px}
        .ps-facts b{font-size:18px;line-height:1.65;font-variant-numeric:tabular-nums}
        .ps-facts .ps-touched{background:#ffe599;outline:1.5px solid #1d2122}
        .ps-notice .ps-chat{padding:14px 10px;min-height:205px;display:grid;align-content:center;gap:13px}
        .ps-notice .ps-chat p{padding:10px 14px;border-radius:3px 17px 17px 17px;background:#ebe9fc}
        .ps-notice .ps-chat p:last-child{margin-left:auto;background:#c5f0de;border-radius:17px 3px 17px 17px}
        .ps-notice [role=status]{font-size:14px;margin:15px 0 10px;line-height:1.6}
        .ps-notice .ps-report{padding:11px;background:#fff1cd;border-radius:9px}
        .ps-notice .ps-controls{display:flex;gap:7px;flex-wrap:wrap}
        .ps-notice .ps-controls button{flex:1;padding-inline:5px;min-width:58px}
        .ps-notice .ps-controls button[aria-pressed=true]{background:#ffe0d1}
        .ps-notice .ps-return{border:0;background:transparent;text-decoration:underline;text-underline-offset:4px;padding:5px 3px;margin-top:5px}
      </style>
      <div class="ps-ticket">
        <div class="ps-card">
          <svg viewBox="0 0 360 129" aria-label="夜空中有流星飞过，星光天文馆的穹顶伸出一架蓝色望远镜" role="img">
            <rect width="360" height="129" fill="#25284d"/>
            <path fill="#3c4279" d="M0 42Q33 77 105 61T230 37Q297 53 360 10V129H0Z"/>
            <g fill="#fff3bc">
              <path d="M43 18l4 11 11 4-11 3-4 12-4-12-11-3 11-4zm262 33 3 8 8 3-8 3-3 9-3-9-9-3 9-3z"/>
              <circle cx="20" cy="67" r="2"/><circle cx="113" cy="22" r="2.5"/><circle cx="192" cy="12" r="1.8"/><circle cx="277" cy="34" r="2.4"/><circle cx="341" cy="19" r="1.9"/><circle cx="87" cy="52" r="2"/>
              <path d="M87 15A20 20 0 1 0 104 43Q80 46 87 15Z"/>
            </g>
            <path d="M152 23l-36 22m42-14-29 18m170-37-38 22" stroke="#fff9e3" stroke-width="2.6" stroke-linecap="round"/>
            <path fill="#969ce6" d="M0 98l41-34 35 23 26-18 40 35 91-9 33-22 32 17 37-33 25 18v54H0Z"/>
            <g stroke="#171921" stroke-width="2.6" stroke-linejoin="round">
              <path fill="#fff4d7" d="M110 97a65 65 0 0 1 130 0Z"/>
              <path d="M145 97q0-61 30-65 30 4 30 65" fill="#bdb7fd"/>
              <path fill="#25284d" d="M167 96V53q0-15 10-21 14 5 14 24v40"/>
              <g transform="rotate(-32 182 67)">
                <path d="M174 60h31v14h-31Z" fill="#ffb489"/>
                <path d="M196 55h47v24h-47Z" fill="#75b1fc"/>
                <rect x="234" y="51" width="10" height="32" rx="2" fill="#ffde77"/>
              </g>
              <path d="M109 96h132v36H109z" fill="#ffbe87"/>
              <path d="M151 130v-15a13 13 0 0 1 26 0v15m1 0v-15a13 13 0 0 1 26 0v15" fill="#f9f1ce"/>
              <rect x="103" y="91" width="144" height="11" rx="3" fill="#d7d9ff"/>
              <path d="M0 104q21-14 40 1 14-29 42-3 27-1 42 31H0Zm360-7q-21-8-33 6-15-26-37-6-37 4-51 37h121" fill="#7ec7b1"/>
            </g>
          </svg>
          <div class="ps-sub"><span>星光天文馆 · 周六</span><span class="ps-round"></span></div>
          <div class="ps-head">星空漫游日</div>
          <div class="ps-facts"></div>
        </div>
        <div class="ps-chat" hidden><b>观星小队 · 同学消息</b><p>小林　记得带记录本，咱们来画土星环！</p><p>小雨　我带了三支彩笔。</p></div>
        <div role="status"></div>
        <div class="ps-controls"></div>
        <button type="button" class="ps-return" hidden>看原卡</button>
      </div>
    </div>`,
  mount(root){
    const find=name=>root.querySelector('.ps-'+name)
    const status=root.querySelector('[role=status]'), actions=find('controls'), previous=find('return')
    const labels=['开场','入口','放映厅']
    const rounds=[
      {before:['14:30','南门','2 号厅'],key:1,now:'东门'},
      {before:['15:00','北门','1 号厅'],key:2,now:'3 号厅'},
      {before:['13:20','西门','3 号厅'],key:0,now:'13:40'}
    ]
    let round=0, tries=0, compared=false
    function card(changed,mark=false){
      const {before,key,now}=rounds[round]
      find('facts').innerHTML=labels.map((label,i)=>`<div class="${mark && i===key?'ps-touched':''}"><small>${label}</small><b>${i===key && changed?now:before[i]}</b></div>`).join('')
      find('round').textContent='练习 '+(round+1)+' / '+rounds.length
    }
    function controls(options,focus=true){
      actions.replaceChildren()
      for(const [label,fn] of options){
        const b=document.createElement('button')
        b.type='button'
        b.textContent=label
        if(options.length===1)b.className='ps-main'
        b.onclick=()=>fn(b)
        actions.appendChild(b)
      }
      if(focus) actions.firstElementChild.focus({preventScroll:true})
    }
    function start(focus){
      tries=0
      compared=false
      previous.hidden=true
      card(false)
      status.className=''
      status.textContent='先读一遍活动卡。找到开场时间了吗？'
      controls([['查看同学消息',message]],focus)
    }
    function message(){
      find('card').hidden=true
      find('chat').hidden=false
      status.textContent='消息看完了，回到天文馆。'
      controls([['返回活动卡',guess]])
    }
    function guess(){
      find('chat').hidden=true
      find('card').hidden=false
      card(true)
      status.textContent='哪一栏变了？选一项，或先看原卡。'
      controls(labels.map((label,i)=>[label,b=>{
        const {key,now,before}=rounds[round]
        if(b.hasAttribute('aria-pressed'))return
        tries++
        if(i!==key){
          b.setAttribute('aria-pressed','true')
          b.textContent=label+' ×'
          status.textContent=label+'没变。试着比较另一栏，也可以看原卡。'
          return
        }
        card(true,true)
        previous.hidden=true
        status.className='ps-report'
        status.textContent=(compared?'对照后找到了。':tries===1?'一次找对！':'找到了！')+' 更新提示示范 · '+label+'已从 '+before[key]+' 改为 '+now+'。'
        controls([[round===rounds.length-1?'从第一张再试':'换一张卡',()=>{round=(round+1)%rounds.length;start(true)}]])
      }]))
      previous.hidden=false
      previous.textContent='看原卡'
      previous.onclick=()=>{
        const old=previous.textContent==='看原卡'
        compared=true
        card(!old)
        previous.textContent=old?'看新卡':'看原卡'
        status.textContent=old?'正在看原卡。记下三栏的内容，再看新卡。':'这是新卡。再找找变动的那一栏。'
        actions.hidden=old
      }
    }
    start(false)
  },
  caption:'在同一部模拟手机上查看消息再返回。点一下你觉得有变化的栏目。可以反复对照两版，也可以换一道题。三张活动卡各自独立。',
  sections:[
    ['眼睛看过，为什么还会漏掉','第一张卡片把入口从南门改成了东门。小满要帮同学查时间，嘴里念的是“两点半”，眼睛也许扫过了入口，却没特意记住它。我们会把注意力分给眼前要办的事，其他细节得到的关注就少些。这种挑着处理信息的本领叫<strong>选择性注意</strong>。换成要给司机指路的小满，他又会先看哪一栏呢？'],
    ['翻页藏起了变化的那一刻','如果“南门”当着你的面跳成“东门”，变动的位置本身就在招手。若中间隔着一条消息，再回来看时，整张卡都重新出现了。你需要记得原来写了什么，还要把它和现在的字对上。有时两张图明明不同，人却看不出哪里变了，这叫<strong>变化盲视</strong>。这次答对或答错，都不能给你的记性打分。'],
    ['研究者怎样把变化藏起来','伦辛克等人准备了 48 张照片，每张都做一个改动。每个实验请 10 人找不同，发现变化就按键，再说出哪里变了。原图和改图交替出现，中间闪过短短的空白。即使知道要找变化，观察者也可能要看好几轮。给一个提示，告诉人留意什么东西，往往就容易得多。上面的小练习把空白换成了同学的消息，读消息还会占用精力。要单独研究空白的影响，得让两版做同样的任务，只改变中间有没有空白。'],
    ['设计心理学在研究什么','同一张卡，查时间和找入口的人可能会看到不同的重点。<strong>设计心理学</strong>研究的就是人们用东西时怎么注意、怎么理解、怎么决定和行动，以及设计会怎样影响这一切。比如有人走错了门，先问他当时在找什么、看见了什么。若他已经看见“东门”，却不知道东门在哪儿，再把字放大也帮不上忙。'],
    ['把重要提醒留在要用的地方','手机上可以在入口旁保留“南门已改为东门”，等人回来还能查。网页上改了配送地区，如果运费也变了，就在结算金额附近写出新旧费用。让读屏软件也能听见更新。若每条小改动都跳出弹窗，查时间的人又会被打断。先问漏掉这条消息会付出什么代价。'],
    ['从找到不同，到走对门','请没看过这张卡的同学查时间，再让他读一条消息。有的同学回来看到普通新卡，有的看到标出新旧入口的卡。先别提醒门换了，问“现在你带队，去哪里集合？”记录第一次说对入口的人数，也看看大家还能不能说对时间。两件事都要办好。']
  ],
  task:'找一处会在你离开页面时更新的信息。画出更新前、更新后和带提醒的版本。请朋友按新页面办事，记下他会不会照旧信息行动。',
  quiz:{
    q:'选完座位回到车票页，发车站改了。哪条提醒最能帮助乘客走对地方？',
    options:['在车站栏保留“西站已改为北站”，提供核对入口','整张车票重新闪一下','在页面底部短暂显示“已更新”'],
    answer:0,
    why:'乘客要知道哪项安排变了、现在该去哪儿。原位置的新旧对照能保留线索，稍后回来仍可核对。'
  },
  sources:[
    ['Rensink、O’Regan 与 Clark（1997）· 场景变化与注意实验','https://cim.mcgill.ca/~clark/vmrl/web-content/papers/jjclark_psych_sci_1997.pdf'],
    ['不列颠哥伦比亚大学 · 交替图片实验图解','https://www.cs.ubc.ca/~rensink/flicker/'],
    ['NN/g · 界面中的变化盲视','https://www.nngroup.com/articles/change-blindness-definition/'],
    ['W3C · 如何让辅助技术获知状态消息','https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html']
  ],
  terms:[
    ['选择性注意','Selective Attention','专心找一样东西时，人会优先处理与它有关的信息。比如先看时间表上的数字。'],
    ['变化盲视','Change Blindness · 变化盲','眼前的场景变了，却没发现前后差异。切换页面后尤其容易漏掉没有提示的更新。']
  ]
}

const framing = {
  title: '换个说法，会改主意吗？',
  intro: '小满约了同学，周六一起去星光天文馆。馆里有一场土星短片。看完这张海报，你有多期待看到土星环？先选一次，再换张海报试试。',
  figure: `
    <div class="ps-choice-film">
      <style>
        .ps-choice-film{color:#1d2122;background:#e1dbff radial-gradient(#29204819 1px,transparent 1.1px) 0 0/13px 13px;padding:clamp(12px,4%,26px);border-radius:18px;font-size:15px;line-height:1.6;text-align:left}
        .ps-choice-film [hidden]{display:none!important}
        .ps-choice-film button{font-size:14px;font-weight:650;line-height:1.45;min-height:44px;padding:8px 10px;border:1.5px solid #1d2122;background:#fff;color:inherit;border-radius:24px}
        .ps-choice-film button[aria-pressed=true]{background:#1d2122;color:white}
        .ps-choice-film button:focus-visible{outline:3px solid #2450d2;outline-offset:3px;box-shadow:0 0 0 3px white}
        .ps-choice-film .ps-choice-modes,.ps-choice-film .ps-choice-rating{display:flex;justify-content:center;flex-wrap:wrap;gap:7px}
        .ps-choice-film .ps-choice-modes{margin-bottom:16px}
        .ps-choice-film .ps-choice-poster{max-width:416px;margin:auto;background:#fff;border:2px solid #1d2122;border-radius:16px;box-shadow:3px 4px #1d2122;padding:clamp(10px,3%,18px)}
        .ps-choice-film svg{display:block;width:100%;height:auto;border-radius:10px}
        .ps-choice-film .ps-choice-small{font-size:13px;color:#575359;margin:12px 0 5px}
        .ps-choice-film .ps-choice-heading{text-wrap:balance;font-size:clamp(17px,4vw,21px);font-weight:800;line-height:1.5}
        .ps-choice-film .ps-choice-answer{margin:14px 0 9px;padding-top:12px;border-top:1px dashed #bfbdc9}
        .ps-choice-film .ps-choice-rating button{flex:1;padding-inline:5px;min-width:62px}
        .ps-choice-film .ps-choice-rating button[aria-pressed=true]{background:#ffdf80;color:#1d2122;box-shadow:inset 0 0 0 1px #1d2122}
        .ps-choice-film .ps-choice-rating button[aria-pressed=true]::before{content:"✓ "}
        .ps-choice-film .ps-choice-dots{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px;margin-top:14px}
        .ps-choice-film .ps-choice-dots span{display:grid;place-items:center;aspect-ratio:1;line-height:1;font-weight:750;border:1.5px solid #1d2122;border-radius:50%;background:#b5ebd6}
        .ps-choice-film .ps-choice-dots span:nth-last-child(-n+2){background:#ffc9b5}
        .ps-choice-film .ps-choice-report{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
        .ps-choice-film .ps-choice-report span{flex:1;min-width:98px;border-radius:8px;background:#f0eef8;text-align:center;font-size:14px;padding:8px 3px}
        .ps-choice-film .ps-choice-foot{max-width:416px;margin:15px auto 0;font-size:14px}
        .ps-choice-film .ps-choice-reset{padding:5px 2px;text-decoration:underline;text-underline-offset:4px;border:0;background:transparent}
      </style>
      <div class="ps-choice-modes" role="group" aria-label="海报上的说法">
        <button type="button" aria-pressed="true">说法 A</button>
        <button type="button" aria-pressed="false">说法 B</button>
        <button type="button" aria-pressed="false">完整记录</button>
      </div>
      <div class="ps-choice-poster">
        <svg viewBox="0 0 340 136" role="img" aria-label="星光天文馆银幕上，一圈金色光环围着土星">
          <rect width="340" height="136" fill="#27284e"/>
          <path d="M0 61Q55 0 135 0H0M340 91Q324 36 221 0H340" fill="#454478"/>
          <g fill="#fff6cc">
            <path d="m38 30 3 9 10 3-10 3-3 10-3-10-10-3 10-3Zm240 36 4 12 12 4-12 4-4 12-4-12-12-4 12-4ZM84 76l2 6 7 2-7 2-2 6-2-6-6-2 6-2Z"/>
            <circle cx="79" cy="19" r="2"/><circle cx="29" cy="86" r="2"/><circle cx="232" cy="16" r="1.8"/>
            <circle cx="315" cy="56" r="2.5"/><circle cx="212" cy="102" r="2"/><circle cx="113" cy="44" r="2"/>
          </g>
          <g transform="rotate(-19 169 61)" stroke="#1d2122" stroke-width="2.2" stroke-linejoin="round">
            <ellipse cx="169" cy="61" rx="81" ry="15" fill="#ffdf80"/>
            <ellipse cx="169" cy="61" rx="66" ry="9" fill="#27284e"/>
            <circle cx="169" cy="61" r="43" fill="#ffcb9c"/>
            <path d="M130 45q36-12 79 3l3 13q-42-11-86-2Z" fill="#f89b79" stroke="none"/>
            <path d="M139 31q19-17 46-9m-48 9 8 2M135 83q33 9 69 1" fill="none" stroke="#fff3d4" stroke-width="5" stroke-linecap="round"/>
            <path d="M88 61a81 15 0 0 0 162 0h-15a66 9 0 0 1-132 0Z" fill="#ffdf80"/>
          </g>
          <g fill="#9694d5" stroke="#1d2122" stroke-width="2">
            <path d="M0 117q18-14 48-4t37 5q16-12 41 1t49 2q20-12 44-3t45-2q16-12 37-4t39-3v27H0Z"/>
            <path d="M0 136v-9q22-11 43 2 22-13 43 0 22-13 43 0 22-13 43 0 22-13 43 0 22-13 43 0 22-13 43 0 22-13 39-2v9Z" fill="#595d95"/>
          </g>
        </svg>
        <div class="ps-choice-small">土星短片 · 同一批试映 · 模拟数据</div>
        <div class="ps-choice-heading" aria-live="polite">10 次试映里，8 次看清土星环</div>
        <div class="ps-choice-vote">
          <div class="ps-choice-answer">你有多期待这场短片？</div>
          <div class="ps-choice-rating" role="group" aria-label="对这张海报的第一印象">
            <button type="button" aria-pressed="false">很期待</button>
            <button type="button" aria-pressed="false">说不准</button>
            <button type="button" aria-pressed="false">不太期待</button>
          </div>
        </div>
        <div class="ps-choice-full" hidden>
          <div class="ps-choice-dots" aria-hidden="true"><span>✓</span><span>✓</span><span>✓</span><span>✓</span><span>✓</span><span>✓</span><span>✓</span><span>✓</span><span>×</span><span>×</span></div>
          <div class="ps-choice-small">每格 1 次 · ✓ 看清　× 没看清</div>
          <div class="ps-choice-report"><span></span><span></span></div>
        </div>
      </div>
      <div class="ps-choice-foot">
        <div role="status"></div>
        <button type="button" class="ps-choice-reset">清空选择</button>
      </div>
    </div>`,
  caption: '给 A 和 B 各选一次期待程度，再看“完整记录”。两张海报引用同一组虚构数据，每次试映只记一个结果，图中按结果分组。',
  sections: [
    ['海报没说的是哪一面', '读到“8 次看清”，小满想起了土星漂亮的光环。读到“2 次没看清”，他有点担心白跑一趟。你也有这样的感觉吗？把十枚纽扣放在桌上，八枚正面朝上，两枚背面朝上。数正面和数背面，手指指向的地方变了，桌上那堆纽扣可没变。'],
    ['说法给事实加了一个框', '我们只换了“能不能看清”这一个特点的说法。用好的一面或不理想的一面描述同一个特点，人的评价有时会跟着变，这叫<strong>属性框架效应</strong>。你两次选得一样也很正常。你已经知道另一面，或者你最在乎的是能不能和朋友坐一起。'],
    ['换成牛肉，结果怎样', '1988 年，莱文和盖思让 88 名大学生品尝牛肉末，给味道、质量等打分。有人看到“75% 是瘦肉”，有人看到“25% 是脂肪”。前一种说法得到的评价总体更好。研究者也比较了先品尝和先看标签，没找到足够证据说明先后顺序会改变这种差距。那是这次品尝实验的结果，不能直接拿来预测小满会不会买票。'],
    ['把分母放回来', '分母告诉你一共算了多少。比较海报时，先检查是否同一批试映、同一种判断标准。两次没看清，占十次的五分之一，却只占一百次的五十分之一。预约页可以把两面并排写清楚，再注明这是以往试映记录。<strong>过去十次的结果，不能保证周六那一场会怎样。</strong>'],
    ['想知道哪一版更容易读懂', '请同学抽签，每人只先看一版。先记下大家有多期待，再请他们说出总共试映几次、有几次没看清。把期待程度和答对人数分开记。有人很想看却答错了，说明吸引力和理解程度是两件事。人少时把发现当作下次要检查的问题。']
  ],
  task: '把“试借的 20 本书有 17 本按时归还”改写成另一面的说法。再写一版两面都有的借阅报告，请朋友读完说出一共几本、几本没按时归还。',
  quiz: {
    q: '快递页写“10 件中有 9 件按时送到”。哪句话保留了同一批记录的全部意思？',
    options: ['它每天都能按时送到 9 件','这 10 件里有 1 件没按时送到','下一件一定能按时到'],
    answer: 1,
    why: '总数仍是这 10 件，按时和没按时加起来正好是 10。每天会怎样、下一件会怎样，还需要别的信息。'
  },
  sources: [
    ['Levin 与 Gaeth（1988）· 标签和品尝顺序怎样影响评价', 'https://academic.oup.com/jcr/article-abstract/15/3/374/1793963'],
    ['Levin、Schneider 与 Gaeth（1998）· 三类框架效应的区别', 'https://www.sciencedirect.com/science/article/pii/S0749597898928047']
  ],
  terms: [
    ['属性框架效应','Attribute Framing Effect','同一个特点从好坏两面来描述，可能让人给出不同评价，尽管事实相同。'],
    ['分母','Denominator','计算一部分占多少时，用来比较的总量。“10 次里看清 8 次”的分母是 10 次。']
  ],
  mount(root) {
    const modes = [...root.querySelectorAll('.ps-choice-modes button')]
    const ratings = [...root.querySelectorAll('.ps-choice-rating button')]
    const report = [...root.querySelectorAll('.ps-choice-report span')]
    const note = root.querySelector('[role="status"]')
    const copy = ['10 次试映里，8 次看清土星环','10 次试映里，2 次没看清土星环','10 次试映里，8 次看清土星环，2 次没看清']
    const answers = [null, null]
    let mode = 0

    function render() {
      modes.forEach((button,i) => button.setAttribute('aria-pressed', String(i===mode)))
      ratings.forEach((button,i) => button.setAttribute('aria-pressed', String(i===answers[mode])))
      root.querySelector('.ps-choice-heading').textContent = copy[mode]
      root.querySelector('.ps-choice-vote').hidden = mode===2
      root.querySelector('.ps-choice-full').hidden = mode!==2
      report.forEach((cell,i) => {
        const answer = answers[i]
        cell.textContent = (i===0 ? 'A · ' : 'B · ') + (answer===null ? '未选择' : ratings[answer].textContent)
      })
      const both = !answers.includes(null)
      if (mode===2) {
        note.textContent = !both ? '还可以回到 A 和 B，补上你的选择。'
          : answers[0]===answers[1] ? '两次的期待程度相同。两种说法都指向同一批记录。'
          : '你的两次选择不同。第二次已读过第一张，单凭这次体验还分不清措辞和先后顺序的影响。'
      } else if (both) note.textContent = '两次都选好了，点“完整记录”比较。'
      else if (answers[mode]===null) note.textContent = '读读这句话，选出你的第一印象。'
      else note.textContent = '已记下这一版的选择。换到说法 ' + (mode===0 ? 'B' : 'A') + ' 再试。'
    }

    modes.forEach((button,i) => button.onclick = () => { mode = i; render() })
    ratings.forEach((button,i) => button.onclick = () => { answers[mode] = i; render() })
    root.querySelector('.ps-choice-reset').onclick = () => {
      answers.fill(null)
      mode = 0
      render()
      modes[0].focus()
    }
    render()
  }
}

const defaults = {
  title: '谁替你打了勾？',
  intro: '小满刚约好周六的观星活动，页面又问“要收一条观星提醒吗？”他还没碰选项，圆圈里已经有了一个点。猜猜看，直接保存会怎样？',
  figure: `
    <div class="ps-choice-reminder">
      <style>
        .ps-choice-reminder{background:#d9efff radial-gradient(#23415a18 1px,transparent 1.1px) 0 0/12px 12px;color:#1d2122;border-radius:18px;padding:clamp(12px,4%,26px);font-size:15px;line-height:1.6;text-align:left}
        .ps-choice-reminder button{font-size:14px;font-weight:650;line-height:1.4;min-height:44px;padding:8px 10px;border-radius:24px;border:1.5px solid #1d2122;background:#fff;color:inherit}
        .ps-choice-reminder button[aria-pressed=true]{background:#1d2122;color:#fff}
        .ps-choice-reminder :is(button,input):focus-visible{outline:3px solid #2450d2;outline-offset:3px;box-shadow:0 0 0 3px white}
        .ps-choice-reminder .ps-choice-presets,.ps-choice-reminder .ps-choice-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:7px}
        .ps-choice-reminder .ps-choice-presets{margin-bottom:16px}
        .ps-choice-reminder .ps-choice-card{max-width:416px;border:2px solid #1d2122;background:#fff;border-radius:18px;padding:clamp(12px,3%,18px);box-shadow:3px 4px #1d2122;margin:auto}
        .ps-choice-reminder .ps-choice-top{display:flex;align-items:center;gap:12px}
        .ps-choice-reminder .ps-choice-top svg{width:24%;max-width:86px;flex-shrink:0;height:auto}
        .ps-choice-reminder .ps-choice-top b{font-size:18px}
        .ps-choice-reminder .ps-choice-small{font-size:13px;color:#515359}
        .ps-choice-reminder fieldset{min-width:0;margin:14px 0 10px;padding:0;border:0}
        .ps-choice-reminder legend{padding:0;margin-bottom:7px;font-weight:700}
        .ps-choice-reminder .ps-choice-options{display:flex;flex-wrap:wrap;gap:8px}
        .ps-choice-reminder label{flex:1;display:flex;justify-content:center;align-items:center;min-width:85px;cursor:pointer;min-height:48px;padding:6px;border-radius:10px;border:1.5px solid #1d2122;gap:6px}
        .ps-choice-reminder input{width:19px;height:19px;margin:0;accent-color:#1d2122}
        .ps-choice-reminder label:has(input:checked){background:#ffefc4}
        .ps-choice-reminder .ps-choice-actions{margin:12px 0 10px}
        .ps-choice-reminder .ps-choice-actions button{flex:1;min-width:92px}
        .ps-choice-reminder [role="status"]{border-radius:9px;background:#eeeff7;padding:10px;font-size:14px}
        .ps-choice-reminder .ps-choice-again{min-height:46px;display:block;margin:11px auto 0;background:transparent;border:none;text-decoration:underline;text-underline-offset:4px}
        .ps-choice-reminder .ps-choice-foot{max-width:416px;margin:14px auto 0;font-size:14px}
      </style>
      <div class="ps-choice-presets" role="group" aria-label="切换观星提醒的初始设置">
        <button type="button" aria-pressed="true">预选收</button>
        <button type="button" aria-pressed="false">预选不收</button>
        <button type="button" aria-pressed="false">自己选</button>
      </div>
      <div class="ps-choice-card">
        <div class="ps-choice-top">
          <svg viewBox="0 0 94 90" aria-hidden="true" stroke="#1d2122" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="45" cy="46" r="39" fill="#e2daff" stroke="none"/>
            <g transform="rotate(-15 45 46)">
              <circle cx="45" cy="22" r="6" fill="#fff"/>
              <circle cx="45" cy="69" r="8" fill="#ff9367"/>
              <path d="M19 61q7-5 7-16a19 19 0 0 1 38 0q0 11 7 16v6H19Z" fill="#ffdf80"/>
              <path d="M32 43q0-7 8-10" fill="none" stroke="#fff7de" stroke-width="4"/>
              <path d="M20 60h50M39 46v3m11-3v3m-9 3q4 5 8 0" fill="none"/>
            </g>
            <path d="m74 6 3 11 11 3-11 4-3 10-3-10-11-4 11-3Z" fill="#b5ebd6"/>
            <path d="M6 29q3-9 13-14M9 39q0-6 5-11m61 37 8 3m-11 3 4 7" fill="none"/>
          </svg>
          <div><b>周六观星提醒</b><div class="ps-choice-small">开场前 30 分钟发 1 条站内消息。收不收都保留预约。</div></div>
        </div>
        <fieldset>
          <legend>要收这条提醒吗？</legend>
          <div class="ps-choice-options">
            <label><input type="radio" name="ps-choice-notify" value="yes" checked>收</label>
            <label><input type="radio" name="ps-choice-notify" value="no">不收</label>
          </div>
        </fieldset>
        <div class="ps-choice-small ps-choice-hint"></div>
        <div class="ps-choice-actions">
          <button type="button" class="ps-choice-save">模拟保存</button>
          <button type="button" class="ps-choice-stop">关闭提醒</button>
        </div>
        <div role="status"></div>
      </div>
      <div class="ps-choice-foot">三版各自保留选择。这里只做练习，不会发送消息或修改预约。</div>
      <button type="button" class="ps-choice-again">三版重新开始</button>
    </div>`,
  caption: '依次试三版，每次先不改选项，直接点“模拟保存”。再试着改变主意或关闭提醒。留意圆圈里的点和下方已生效的结果。',
  sections: [
    ['没有动过，也算选了吗', '在第一版，直接保存会打开提醒。第二版做完全相同的动作，提醒却是关的。你没改动时，界面替你留好的答案叫<strong>默认选项</strong>。只改变这个起点，就可能改变一群人最后选择各个选项的比例。这种现象叫默认效应。只看最后留下的那个点，你猜不出小满有没有读过问题。'],
    ['为什么会留着原来的答案', '也许小满真的怕迟到，也许他赶着出门，顺手就按了保存。还有一种可能，他把馆方打好的勾当成了老师的建议。几个不同的理由，都能留下同样的记录。想弄清楚，可以在他操作完后问“刚才你以为保存后会发生什么”，听听他自己的解释。'],
    ['换一个起点，选择就会变吗', '皮歇特和卡齐科普洛斯在柏林请 225 人设想搬进新家，随机分成三组选择供电方案。原来用绿色电力的一组，77 人中有 52 人选绿色电力。原来用普通电力的一组，75 人中有 31 人选绿色电力。还有一组没有预设。这个实验比较的是假想的供电选择，提醒页的效果要另测。'],
    ['什么时候值得多问一句', '读书时沿用上次的字号，可以省去重复设置。可给同学发消息会打断他们。试试“自己选”，两边都留空，让人明确回答，这叫<strong>主动选择</strong>。多问一步也有代价。若提醒完全可选，可以允许跳过，跳过时保持关闭，不要挡住取票。'],
    ['别只数有多少人开了提醒', '先写清发几次、何时发、在哪里收到，让“收”和“不收”一样好找。保存后告诉人实际状态，旁边留一个关闭入口。请朋友在几个版本中随机试一版，核对他说的意愿和保存结果是否相同，再请他找关闭按钮。要是开启的人多了，误开的也多了，就该重新检查预选。']
  ],
  task: '给校刊更新设计一个可跳过的提醒选项。写明频率和接收位置，画出跳过后的状态。请同学先选收，再找出怎样关掉，记录他在哪一步犹豫。',
  quiz: {
    q: '班级相册想问大家是否每周收一封新照片邮件。哪种设计最能看出同学主动选择了接收？',
    options: ['先勾好接收，没取消就算同意','只给一个醒目的“接收”，把拒绝藏到更多设置里','开始时两项都不选，写清频率，只有亲自选收并保存才开启'],
    answer: 2,
    why: '想确认接收意愿，就要给两种答案同样清楚的入口。没有改动预选，也可能是没看见。'
  },
  sources: [
    ['Pichert 与 Katsikopoulos（2008）· 绿色电力与默认选项，实验一', 'https://doi.org/10.1016/j.jenvp.2007.09.004'],
    ['GOV.UK 设计系统 · 为什么不预选单选项', 'https://design-system.service.gov.uk/components/radios/']
  ],
  terms: [
    ['默认效应','Default Effect','先替人选好一个答案，可能改变最后选它的人数比例。'],
    ['主动选择','Active Choice','不预先替人选答案，由本人明确表示自己的偏好。']
  ],
  mount(root) {
    const presets = [...root.querySelectorAll('.ps-choice-presets button')]
    const options = [...root.querySelectorAll('input[name="ps-choice-notify"]')]
    const note = root.querySelector('[role="status"]')
    const hint = root.querySelector('.ps-choice-hint')
    const initial = ['yes','no',null]
    const picked = initial.slice()
    const saved = [null,null,null]
    let mode = 0

    function render(message = '') {
      presets.forEach((button,i) => button.setAttribute('aria-pressed', String(i===mode)))
      options.forEach(radio => { radio.checked = radio.value===picked[mode] })
      hint.textContent = picked[mode]===null ? '还没选。保存前需要自己选一项。'
        : picked[mode]==='yes' ? '现在保存会开启这一次提醒。' : '保存后不发提醒。'
      const current = saved[mode]===null ? '本版尚未保存，提醒关闭。'
        : saved[mode]==='yes' ? '本版已开启，模拟接收 1 条站内消息。' : '本版提醒已关闭，预约保留。'
      note.textContent = message + current
    }

    presets.forEach((button,i) => button.onclick = () => { mode = i; render() })
    options.forEach(radio => radio.onchange = () => {
      picked[mode] = radio.value
      render(picked[mode]===saved[mode] ? '' : '选择未保存。')
    })
    root.querySelector('.ps-choice-save').onclick = () => {
      if (picked[mode]===null) {
        render('请先选择收或不收。')
        options[0].focus()
        return
      }
      saved[mode] = picked[mode]
      render('模拟保存成功。')
    }
    root.querySelector('.ps-choice-stop').onclick = () => {
      saved[mode] = picked[mode] = 'no'
      render()
    }
    root.querySelector('.ps-choice-again').onclick = () => {
      initial.forEach((value,i) => { picked[i] = value })
      saved.fill(null)
      mode = 0
      render('已重新开始。')
      presets[0].focus()
    }
    render()
  }
}

const memory = {
  title: '入馆码怎么又忘了？',
  intro: '周六，小满和同学来到星光天文馆。手机上刚看完入馆码，同学一问“我们坐第几排”，他转向自助机，末尾两位就想不起来了。试试替他验一张票。',
  figure: `
    <div class="ps-memory-lab">
      <style>
        .ps-memory-lab{color:#1d2122;background:#e6e1ff radial-gradient(#40376b20 .85px,transparent .95px) 0 0/13px 13px;padding:clamp(12px,4%,28px);font-size:14px;line-height:1.55;border-radius:18px}
        .ps-memory-lab [hidden]{display:none}
        .ps-memory-inner{margin:auto;max-width:395px}
        .ps-memory-top,.ps-memory-actions,.ps-memory-shop{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap}
        .ps-memory-lab button,.ps-memory-check{display:inline-flex;justify-content:center;align-items:center;min-height:44px;gap:7px;font-weight:660;cursor:pointer}
        .ps-memory-check input{margin:0;width:19px;height:19px;accent-color:#262349}
        .ps-memory-top{margin-bottom:9px}
        .ps-memory-top button{text-decoration:underline;text-underline-offset:4px}
        .ps-memory-device{border:2px solid;border-radius:22px;background:#fffdf8;box-shadow:3px 4px #1d2122;padding:clamp(11px,4%,18px)}
        .ps-memory-scene{position:relative;background:#27284f;color:white;border-radius:13px;overflow:hidden;display:flex;align-items:center}
        .ps-memory-scene svg{display:block;width:100%;height:auto;min-height:95px}
        .ps-memory-title{position:absolute;left:5%;width:42%;font-size:13px;line-height:1.7}
        .ps-memory-title b{display:block;color:#ffdf80;font-size:clamp(17px,2.6vw,22px);line-height:1.35;letter-spacing:.04em}
        .ps-memory-ticket{padding:13px 0 11px;border-bottom:2px dashed #bcb9ae;text-align:center;font-weight:650}
        .ps-memory-ticket b{display:block;font:750 clamp(25px,5vw,32px)/1.38 ui-monospace,Menlo,monospace;letter-spacing:.08em}
        .ps-memory-shop{padding-top:13px;font-weight:700}
        .ps-memory-shop label{width:100%}
        .ps-memory-field{padding:8px 10px;min-width:108px;width:0;flex:1;font:650 18px/1.4 ui-monospace,monospace;letter-spacing:.05em;min-height:46px;border:1.5px solid #1d2122;border-radius:10px;background:#fff}
        .ps-memory-field[aria-invalid=true]{border-color:#ac3518;box-shadow:0 0 0 1px #ac3518}
        .ps-memory-shop button,.ps-memory-actions button{padding:7px 15px;border:1.5px solid #1d2122;border-radius:11px;font-size:15px;background:#ffdf80}
        .ps-memory-actions button{width:100%;margin-top:12px}
        .ps-memory-device[data-screen=kiosk] .ps-memory-actions button{background:#fff}
        .ps-memory-feedback{border-radius:10px;background:#f0ecff;margin-top:12px;padding:9px 11px;overflow-wrap:anywhere}
        .ps-memory-feedback[data-kind=ok]{background:#b5ebd6}
        .ps-memory-feedback[data-kind=error]{background:#ffdfd1}
        .ps-memory-count{margin-top:9px;text-align:center;font-size:13px;color:#504d52;font-variant-numeric:tabular-nums}
        .ps-memory-tip{margin-top:15px;text-align:center;font-size:13px}
        .ps-memory-lab :focus-visible{outline:3px solid #2253d3;outline-offset:3px}
      </style>
      <div class="ps-memory-inner">
        <div class="ps-memory-top">
          <label class="ps-memory-check"><input type="checkbox">填码时保留票面</label>
          <button type="button" class="ps-memory-new">换张票</button>
        </div>
        <div class="ps-memory-device">
          <div class="ps-memory-scene">
            <div class="ps-memory-title"><b>星光天文馆</b>星空漫游日</div>
            <svg viewBox="0 0 320 95" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <g stroke-linejoin="round" stroke-linecap="round">
                <path fill="#524d86" d="M0 87q40-9 77 0l84-32 29 18 75-28 55 24v26H0z"/>
                <path fill="#b5ebd6" d="M91 95q49-29 83-13 77-19 146-16v29z"/>
                <path fill="#ffdf80" d="M149 10l3 8 7 3-7 2-3 9-2-9-8-2 8-3zm149 24 2 5 5 2-5 1-2 6-1-6-5-1 5-2zM278 4q-24 16-3 25 13 4 19-8-21 3-16-17Z"/>
                <path stroke="#dde3ff" stroke-width="1.6" d="M170 40l22-19m-20 23 13-10M16 13h2m65 4h1m13 54h1m74-62h1m77 6h1m55 4h1m-150 44h1"/>
                <circle cx="169" cy="41" r="3.8" fill="#ffdf80"/>
                <g stroke="#1d2122" stroke-width="1.8">
                  <path fill="#fff3cc" d="M197 57h71v35h-71z"/>
                  <path fill="#a3c8ff" d="M222 92V76a8 8 0 0116 0v16z"/>
                  <path fill="#ffc9b5" d="M194 56a38 38 0 0176 0z"/>
                  <path fill="#ff9572" d="M222 20q-14 13-15 36h12q0-23 10-37z"/>
                  <g transform="rotate(34 210 39)">
                    <rect x="175" y="34" width="43" height="13" rx="2" fill="#e2daff"/>
                    <rect x="172" y="31" width="8" height="19" rx="2" fill="#ffdf80"/>
                  </g>
                  <rect x="190" y="55" width="84" height="7" rx="3" fill="#aaa3ea"/>
                  <path d="M205 74h8m34 0h10m-52 7h8m34 0h10m-63 11h78" fill="none"/>
                </g>
              </g>
            </svg>
          </div>
          <div class="ps-memory-ticket">手机票面 · 练习入馆码<b></b></div>
          <div class="ps-memory-shop" hidden>
            <label for="ps-memory-entry">自助机 · 填六位练习码</label>
            <input id="ps-memory-entry" class="ps-memory-field" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" aria-describedby="ps-memory-warning" maxlength="12">
            <button type="button" class="ps-memory-submit">核对</button>
          </div>
          <div class="ps-memory-actions"><button type="button" class="ps-memory-flip">去自助机</button></div>
          <div class="ps-memory-feedback" role="status"></div>
          <div class="ps-memory-count"></div>
        </div>
        <div class="ps-memory-tip" id="ps-memory-warning">只用图里的虚构数字，别填真实验证码。输入不保存、不发送。</div>
      </div>
    </div>`,
  mount(root) {
    const el = name => root.querySelector('.ps-memory-' + name)
    const codes = ['736482','519307','048693','852641','926057','470836']
    const keep = el('check').querySelector('input'), field = el('field'), flip = el('flip')
    let index = 0, kiosk = false, looks = 0, checks = 0
    function note(text, kind = '') {
      const status = el('feedback')
      status.dataset.kind = kind
      status.textContent = text
      field.setAttribute('aria-invalid', String(kind === 'error'))
      el('count').textContent = '回看手机 ' + looks + ' 次　·　核对 ' + checks + ' 次'
    }
    function show(text) {
      const code = codes[index]
      const display = !kiosk || keep.checked
      el('device').dataset.screen = kiosk ? 'kiosk' : 'phone'
      el('ticket').hidden = !display
      el('ticket').querySelector('b').textContent = display ? code.slice(0,3) + ' ' + code.slice(3) : ''
      el('shop').hidden = !kiosk
      flip.textContent = kiosk ? '回看手机票' : '去自助机'
      note(text || (kiosk ? keep.checked ? '边看边填。留意你一次会看几个数字。' : '票面收起来了。忘了哪位？可以回看，已填的会保留。'
        : keep.checked ? '去自助机时，手机票面会留在旁边。' : '准备好就去自助机，看看能记住几位。'))
    }
    function submit() {
      if (!kiosk) return
      if (field.value.length !== 6) {
        note('还差 ' + (6-field.value.length) + ' 位。可以回看手机票，再接着填。','error')
        field.focus()
        return
      }
      checks++
      if (field.value === codes[index]) {
        note('✓ 核对成功！试着换张票，再把“保留票面”调到另一种状态。','ok')
      } else {
        note('数字或顺序有出入。可以回看手机票，再把不同的地方改过来。','error')
        field.focus()
      }
    }
    flip.onclick = () => {
      kiosk = !kiosk
      if (!kiosk) looks++
      show(!kiosk ? '票面又出现了。回自助机可以接着填。' : '')
      if (kiosk) field.focus()
    }
    keep.onchange = () => show()
    el('new').onclick = () => {
      index = (index+1) % codes.length
      kiosk = false
      looks = checks = 0
      field.value = ''
      show('换了一张新票。上一张的输入和次数已清空。')
    }
    el('submit').onclick = submit
    field.oninput = () => {
      const original = field.value
      const clean = s => s.replace(/[０-９]/g, d => String.fromCharCode(d.charCodeAt(0)-65248)).replace(/[^0-9]/g,'').slice(0,6)
      const caret = clean(original.slice(0,field.selectionStart)).length
      field.value = clean(original)
      field.setSelectionRange(caret,caret)
      note(field.value.length === 6 ? '六位已填好。按“核对”或回车试试。' : '只填票上的六位数字。回看票面时，已填的内容会保留。')
    }
    field.onkeydown = event => {
      if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); submit() }
    }
    show()
  },
  caption: '先不勾选，读完票码就去自助机。填到一半回看手机，再回来接着填。换张票，勾选“填码时保留票面”，看两次各要回看几趟。图中用一块屏幕模拟两台设备。',
  sections: [
    ['脑袋里有张小书桌','试着默念前三位，眼睛同时找键盘上的数字。你得留住整串号码，还得知道自己按到了哪一位。帮我们暂时存放信息、又能拿来做事的本领，叫<strong>工作记忆</strong>。它像一张不大的书桌。同学突然问座位，你把排号、座号也摊开来，刚才默念到哪里就容易乱。每个人、每次任务能放下的东西都可能不同。'],
    ['让眼睛帮忙记一半','把手机留在手边，填前三位，再低头找后三位。数字还在票上，你只需记着眼前这一小段。能随时回头查的票、清单和纸条，都能当<strong>外部记忆</strong>。如果每次回看都得从头填，光标又跳回第一格，桌上就多了一项麻烦。试试填到一半回看，回来时检查之前的数字还在不在。'],
    ['进馆和背星图，目标不一样','一项拼图研究的第一个实验请 172 名学生照着样图摆放图片，分成两组，每组 86 人。有的人点开样图就能看，有的人得等一会儿。查看方便的一组更常借助样图，当场做得更好。后来突然要凭记忆还原时，他们反而记得差些。这项研究测的是拼图。用在天文馆，我们要先问，眼下是帮大家顺利进门，还是练习离开星图也能认星座？'],
    ['方便核对，也要照顾隐私','让小满自己拿着手机看票，比把整串号码挂在大厅大屏上妥当。自助机可以提供扫票入口，照顾手抄困难的人，结束后清空上一位的内容。回到网页，选择场次后，把日期留在确认按钮旁。要检验这条建议，可以看新读者第一次选对的比例、回头找日期的次数，并留意会不会把上次的选择看成本次。']
  ],
  task: '在纸上画“选场次”和“确认入馆”两页。一版只在第一页写日期，另一版在确认页也写。让不同同学各试一版，中间都问同一个无关问题，再请他们说出入馆日期。记下答对和需要翻回去的人数。',
  quiz: {
    q: '公共取件柜前，怎样既减轻记忆负担，又照顾下一位排队的人看得到什么？',
    options: ['把前一位的取件码留在柜机上，方便找回','允许拿自己的手机扫码，办完就清空柜机上的记录画面','把取件码藏好，忘了一位就全部重填'],
    answer: 1,
    why: '手机替使用者保留信息，扫码减少来回抄写。结束后及时清屏，可以避免把上一位的内容留给下一位看。'
  },
  sources: [
    ['Baddeley · 工作记忆的定义与模型（1992）','https://pubmed.ncbi.nlm.nih.gov/1736359/'],
    ['Grinschgl 等 · 借助外部信息完成拼图与事后记忆（2021）','https://journals.sagepub.com/doi/10.1177/17470218211008060'],
    ['W3C · 降低对记忆的依赖，认知无障碍设计指南','https://www.w3.org/TR/coga-usable/design_guide.html']
  ],
  terms: [
    ['工作记忆','Working Memory','一边临时记着信息，一边用它做事。比如按入馆码时，既要留住数字，也要跟上自己填到了哪里。'],
    ['外部记忆','External Memory','把信息放在自己能回头查看的地方。查一眼票面再填下一段，就能少在脑中默念几位。']
  ]
}

const mapping = {
  title: '哪个按钮点亮哪盏灯？',
  intro: '验完票，小满来到星空展台。四盏图案灯排成一个方阵，开关却挤在一条长凳上。同学想先点亮右上角的土星。只许按一次，你会选几号？',
  figure: `
    <div class="ps-memory-map">
      <style>
        .ps-memory-map{padding:clamp(12px,4%,28px);background:#d4eeff radial-gradient(#253c6820 .8px,transparent 1px) 0 0/13px 13px;color:#1d2122;font-size:14px;line-height:1.55;border-radius:18px}
        .ps-memory-cabinet{max-width:408px;margin:auto;background:#fffdf7;padding:clamp(10px,3%,16px);border:2px solid;border-radius:22px;box-shadow:3px 4px #1d2122}
        .ps-memory-map button{min-height:44px;font-weight:670;padding:7px 12px;border-radius:24px;border:1.5px solid #1d2122;background:#fff}
        .ps-memory-map button:focus-visible{outline:3px solid #2353c0;outline-offset:3px}
        .ps-memory-modes,.ps-memory-row,.ps-memory-commands{display:flex;flex-wrap:wrap;align-items:center;gap:9px;justify-content:center}
        .ps-memory-modes{margin:0 auto 14px}
        .ps-memory-modes button[aria-pressed=true]{background:#1d2122;color:#fff}
        .ps-memory-row{justify-content:space-between;padding:0 4px 9px;gap:5px}
        .ps-memory-row b{font-size:16px}
        .ps-memory-row span{font-size:13px;font-variant-numeric:tabular-nums}
        .ps-memory-sky{display:block;width:100%;height:auto;border:1.5px solid #1d2122;border-radius:12px;background:#242449}
        .ps-memory-ring,.ps-memory-lit{display:none}
        .ps-memory-bulb[data-target=yes] .ps-memory-ring,.ps-memory-bulb[data-light=on] .ps-memory-lit{display:block}
        .ps-memory-bulb[data-light=on] .ps-memory-glass{fill:#ffdf80}
        .ps-memory-bulb[data-light=on] .ps-memory-emblem{color:#1d2122}
        .ps-memory-emblem{color:#d5dcff}
        .ps-memory-panel{display:grid;width:100%;max-width:300px;grid-template-columns:repeat(4,1fr);gap:11px;margin:15px auto 16px}
        .ps-memory-panel[data-mode=grid]{grid-template-columns:1fr 1fr;width:calc(50% - 5.5px);max-width:144.5px}
        .ps-memory-panel button{background:#e3dcff;border-radius:12px;font:700 17px/1.3 ui-monospace,monospace;box-shadow:0 3px 0 #1d2122}
        .ps-memory-panel button[aria-pressed=true]{background:#ffdf80;transform:translateY(2px);box-shadow:0 1px 0 #1d2122}
        .ps-memory-message{background:#e3dcff;padding:10px 12px;border-radius:10px}
        .ps-memory-message[data-result=hit]{background:#b5ebd6}
        .ps-memory-message[data-result=miss]{background:#ffdfd1}
        .ps-memory-commands{margin-top:12px}
        .ps-memory-commands button:first-child{background:#ffdf80}
      </style>
      <div class="ps-memory-modes" role="group" aria-label="开关布局">
        <button type="button" aria-pressed="true">横排开关</button>
        <button type="button" aria-pressed="false">方阵 2 × 2</button>
      </div>
      <div class="ps-memory-cabinet">
        <div class="ps-memory-row"><b></b><span></span></div>
        <svg xmlns="http://www.w3.org/2000/svg" class="ps-memory-sky" viewBox="0 0 308 174" role="img" aria-label="星空展台，左上月牙，右上土星，左下彗星，右下星星。虚线圈出目标。">
          <defs>
            <radialGradient id="ps-memory-shine">
              <stop stop-color="#ffdf80" stop-opacity=".9"/>
              <stop offset="1" stop-color="#ffdf80" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <path d="M0 95Q90-37 250 96q38 30 58 23v41Q188 61 143 77 56 36 0 135Z" fill="#313263"/>
          <g stroke="#8c93c8" fill="none" stroke-width="1.1" stroke-linejoin="round">
            <path d="M0 119Q105 11 308 99M0 73q155 96 308-14" stroke-dasharray="2 4"/>
            <path d="M9 28l21-13 6 26-16 17m264 56 15 14-14 17 13 17M122 10l15 14 15-6 15 16 14-16"/>
          </g>
          <g fill="#dfdcff">
            ${[[9,28],[30,15],[36,41],[20,58],[284,114],[299,128],[285,145],[298,162],[122,10],[137,24],[152,18],[167,34],[181,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.5"/>`).join('')}
            ${Array.from({length:44},(_,i)=>`<circle cx="${(i*43+11)%304}" cy="${(i*99+13)%171}" r="${i%3===0?1.25:.75}"/>`).join('')}
          </g>
          <path d="M28 119l3 9 9 3-9 3-3 9-3-9-9-3 9-3zM283 29l2 6 7 2-7 2-2 7-2-7-6-2 6-2zM148 126l2 5 6 3-6 2-2 5-2-5-5-2 5-3z" fill="#ffdf80"/>
          <g transform="translate(154 87)" fill="none" stroke="#a5a9de" stroke-width="1">
            <circle r="19"/><circle r="12"/><path d="M0-27v54M-27 0h54"/>
            <path d="M-9 8l6-10 12-6L3 3Z" fill="#b5ebd6" stroke="#1d2122"/>
          </g>
          ${[
            '<path d="M4-16A17 17 0 1 0 16 7Q-5 15 4-16Z"/><path d="M12-12v9M7.5-7.5h9"/>',
            '<g transform="rotate(-25)"><circle r="14"/><path d="M-14-5q-19 3-3 9 15 4 34 0 16-6-3-9M-9-8H9"/></g>',
            '<circle cx="-7" cy="7" r="9"/><path d="M-14 1L7-18M0 13L20-7M-2-4l10-9M7-3l7-7"/>',
            '<path d="M0-18l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z"/>'
          ].map((art,i)=>`
            <g class="ps-memory-bulb" transform="translate(${i%2?223:85} ${i>1?130:44})">
              <g class="ps-memory-lit">
                <circle r="48" fill="url(#ps-memory-shine)"/>
                <path d="M-40 0h8M32 0h8M0 32v8M0-32v-8" stroke="#ffdf80" stroke-linecap="round" stroke-width="3"/>
              </g>
              <circle class="ps-memory-ring" r="36" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 5" fill="none"/>
              <circle r="28" fill="#13152e" stroke="#969bc9" stroke-width="1.4"/>
              <circle class="ps-memory-glass" r="25" fill="#373970"/>
              <g class="ps-memory-emblem" stroke="currentColor" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round">${art}</g>
            </g>`).join('')}
        </svg>
        <div class="ps-memory-panel" role="group" aria-label="一次点亮一盏灯">
          ${[1,2,3,4].map(n=>`<button type="button" aria-label="${n} 号开关" aria-pressed="false">${n}</button>`).join('')}
        </div>
        <div class="ps-memory-message" role="status"></div>
        <div class="ps-memory-commands">
          <button type="button" class="ps-memory-next">换个目标</button>
          <button type="button" class="ps-memory-replay">再试一次</button>
        </div>
      </div>
    </div>`,
  mount(root) {
    const find = name => root.querySelector('.ps-memory-'+name)
    const bulbs = [...root.querySelectorAll('.ps-memory-bulb')]
    const keys = [...find('panel').querySelectorAll('button')]
    const choices = [...find('modes').querySelectorAll('button')]
    const positions = ['左上','右上','左下','右下']
    const lamps = ['月牙','土星','彗星','星星']
    const order = [1,2,0,3]
    let round = 0, grid = false, light = -1, attempts = 0
    function draw() {
      const target = order[round], goal = positions[target]+'的'+lamps[target]
      const name = grid ? '方阵' : '横排'
      find('row').querySelector('b').textContent = '点亮'+goal
      find('row').querySelector('span').textContent = '已按 '+attempts+' 次'
      find('panel').dataset.mode = grid?'grid':'line'
      find('panel').setAttribute('aria-label',name+'开关，每次点亮一盏灯')
      choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===Number(grid))))
      keys.forEach((el,i)=>{
        el.setAttribute('aria-pressed',String(i===light))
        el.setAttribute('aria-label',(i+1)+' 号开关，'+(grid?positions[i]:'从左数第'+(i+1)+'个'))
        bulbs[i].dataset.target = i===target?'yes':'no'
        bulbs[i].dataset.light = i===light?'on':'off'
      })
      const message = find('message')
      message.dataset.result = light<0 ? 'idle' : light===target?'hit':'miss'
      message.textContent = name + ' · ' + (light<0
        ? '虚线圈出'+goal+'。猜一猜，它接的是几号开关？'
        : (light+1)+' 号点亮了'+positions[light]+'的'+lamps[light]+'。'+(light===target
          ? (attempts===1?'一次就猜对了！':'找到了！')+'换个目标再试试。'
          : '目标是'+goal+'，再按一个开关。'))
    }
    function reset() { light = -1; attempts = 0; draw() }
    choices.forEach((el,i)=>el.onclick = () => { grid = !!i; draw() })
    keys.forEach((el,i)=>el.onclick = () => { light = i; attempts++; draw() })
    find('next').onclick = () => { round = (round+1)%order.length; reset() }
    find('replay').onclick = reset
    draw()
  },
  caption: '先猜横排开关，再切到方阵看刚按过的键搬到了哪儿。两版接线相同，虚线圈是目标，亮灯上的四道光芒表示实际结果。切换布局会保留本轮次数，“再试一次”会熄灯并清零。',
  sections: [
    ['一排开关藏着两种猜法','把四盏灯画在纸上，试着给它们编号。小满先从左到右读完上排，把右上角编成 2 号。同学先从上到下读完左边，把右上角编成了 3 号。他们都从左上开始，结果却不同。哪个开关管哪盏灯，这种对应关系叫映射。开关和灯的位置怎样对应，叫<strong>空间映射</strong>。横排只告诉你左右，灯还有上下之分，少掉的那条线索要靠人去猜。'],
    ['手能照着眼睛走','切换到方阵，原来的 2 号搬到了右上角。目光落在右上，手也去右上，省去“先横着数还是先竖着数”这一步。看到的位置和需要做的动作有多合拍，可以用<strong>空间相容性</strong>来描述。展台上那几道光芒还有另一份工作。按之前，位置帮你预测。按之后，亮起的图案帮你检查猜得对不对。'],
    ['厨房里也有一道配对题','研究人员曾让 15 人在四种木制炉灶模型上，为指定的炉头找开关。他们既记反应时间，也记选错的次数。练习会改变成绩，熟练后不同排列的表现仍有差别。设计师唐·诺曼也在家里和实验室里按平面图摆放灯的开关。本节的展台借用了这条思路，实际效果还得请第一次来的人试。'],
    ['谁眼里的左边','绕到桌子对面，你的左边就变成同学的右边。展台能从两侧操作时，可以在每边标出“你在这里”，把控制图转到面前人的方向。手机上的座位图也能用舞台标记来定方向。若开关只能排成一行，试试给每个键配上对应图案和名称，让人还有别的办法找灯。']
  ],
  task: '把展台和两种开关分别画在纸上，盖住接线。请没玩过的同学各试一种布局，指一指怎样点亮右上角。记下第一次就选对的人数和总人数。再把展台转过来，听听他们怎样判断方向。',
  quiz: {
    q: '教室四角各有一组灯，门边面板只能装一排键。哪种做法更能帮助新同学选对？',
    options: ['在每个键旁画同方向的教室小图，标出门和它控制的角落','沿用四个数字，让大家先背一次顺序','只把最常用的开关涂成红色'],
    answer: 0,
    why: '门帮大家对准方向，标记告诉人每个开关管哪片区域。数字可以帮助熟练的人记住顺序，却没有解释第一次该往哪儿找。'
  },
  sources: [
    ['Chapanis 与 Lindenbaum · 炉头和开关的配对实验（1959）','https://journals.sagepub.com/doi/10.1177/001872085900100401'],
    ['Wu · 四种控制布局的空间相容性研究（1997）','https://www.sciencedirect.com/science/article/pii/S0169814196000145'],
    ['Don Norman · 按房间平面图摆放灯的开关','https://jnd.org/floorplan-light-switches/']
  ],
  terms: [
    ['空间映射','Spatial Mapping','控件的位置和它所控制的对象位置之间的对应关系。把右上角的开关接到右上角的灯，位置就能帮人带路。'],
    ['空间相容性','Spatial Compatibility','看到的位置与所需动作的位置有多合拍。看到左边的灯就按左边的键，通常比还要想一次左右对调更容易。']
  ]
}

const trip = {
  title:'离馆后，你记住了什么？',
  intro:'小满看土星环时兴奋得跳了起来。可到家想给奶奶看纪念照，怎么也找不到下载入口。假如明天问他“这次参观怎么样”，他会先讲哪一件事？',
  figure:`
    <div class="ps-trip">
      <style>
        .ps-trip{background:#e0e5ff radial-gradient(#2920481b 1px,transparent 1.2px) 0 0/13px 13px;color:#1d2122;padding:clamp(12px,4%,28px);border-radius:18px;font-size:15px;line-height:1.6}
        .ps-trip-tabs{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin-bottom:16px}
        .ps-trip-tabs button{padding:7px 12px;min-height:44px;font-size:14px;font-weight:650;border:1.5px solid #1d2122;border-radius:24px;background:white}
        .ps-trip-tabs button[aria-pressed=true]{background:#1d2122;color:#fff}
        .ps-trip-tabs button:focus-visible{outline:3px solid #2450d2;outline-offset:3px;box-shadow:0 0 0 3px white}
        .ps-trip-card{max-width:488px;margin:auto;background:#fff;padding:clamp(10px,3%,19px);border:2px solid #1d2122;border-radius:16px;box-shadow:3px 4px #1d2122}
        .ps-trip-top{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:4px;margin-bottom:12px}
        .ps-trip-top b{font-size:18px}
        .ps-trip-top span{font-size:13px;color:#55555b}
        .ps-trip-card svg{width:100%;height:auto;display:block}
        .ps-trip-stats{display:flex;gap:6px;margin:12px 0}
        .ps-trip-stats span{display:block;flex:1;border-radius:10px;font-size:13px;text-align:center;background:#f1effd;padding:8px 0}
        .ps-trip-stats b{display:block;font-size:20px;font-variant-numeric:tabular-nums}
        .ps-trip-stats span:last-child{background:#fff0be}
        .ps-trip-card [role=status]{font-size:14px}
      </style>
      <div class="ps-trip-tabs" role="group" aria-label="切换体验方案">
        <button type="button" aria-pressed="true">原方案</button>
        <button type="button" aria-pressed="false">只改结尾</button>
        <button type="button" aria-pressed="false">改进过程</button>
      </div>
      <div class="ps-trip-card">
        <div class="ps-trip-top"><b>小满的心情曲线</b><span>1 很不开心　5 很开心</span></div>
        <div class="ps-trip-chart"></div>
        <div class="ps-trip-stats"></div>
        <div role="status"></div>
      </div>
    </div>`,
  mount(root){
    const tabs=[...root.querySelectorAll('.ps-trip-tabs button')]
    const steps=['预约','入馆','观星','找图','离馆']
    const series=[
      [[2,3,5,2,2],'预约要来回找场次。看清土星环的那一刻最开心。后来找不到照片，离馆时也没拿到。'],
      [[2,3,5,2,4],'离馆时，工作人员送来打印照。最后一步加了 2 分。下次自己想下载，入口仍然难找。'],
      [[3,3,5,3,2],'预约时把场次摆在一起，观星后给出照片入口，各加 1 分。离馆时却发现照片还没保存到手机。']
    ]
    function draw(i){
      tabs.forEach((tab,n)=>tab.setAttribute('aria-pressed',String(i===n)))
      const [scores,note]=series[i]
      const average=scores.reduce((a,b)=>a+b,0)/scores.length
      const points=values=>values.map((v,n)=>(44+60*n)+','+(160-v*25)).join(' ')
      root.querySelector('.ps-trip-chart').innerHTML=`
        <svg viewBox="0 0 320 177" role="img" aria-label="${steps.map((s,j)=>s+scores[j]+' 分').join('，')}">
          <rect width="320" height="177" rx="12" fill="#27284e"/>
          <path d="M16 19l2 6 6 2-6 2-2 6-2-6-6-2 6-2zm262 4 3 8 9 3-9 3-3 8-3-8-8-3 8-3ZM97 13l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff5bd"/>
          ${[1,2,3,4,5].map(n=>`<path d="M21 ${160-25*n}h280" stroke="#696c93" stroke-dasharray="3 4"/>`).join('')}
          ${i?`<polyline points="${points(series[0][0])}" stroke="#bfbfe0" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`:''}
          <polyline points="${points(scores)}" stroke="#fff3cb" stroke-width="3.5" stroke-linejoin="round" fill="none"/>
          ${scores.map((v,n)=>`<g text-anchor="middle" font-size="14" font-weight="700">
            <circle cx="${44+60*n}" cy="${160-25*v}" r="12" stroke="#111932" stroke-width="1.5" fill="${v===5?'#ffdf80':n===4?'#ffb793':'#b5ebd6'}"/>
            <text x="${44+60*n}" y="${165-25*v}" fill="#1d2122">${v}</text>
            <text x="${44+60*n}" y="163" fill="#fff">${steps[n]}</text></g>`).join('')}
        </svg>`
      root.querySelector('.ps-trip-stats').innerHTML=`<span>最开心<b>${Math.max(...scores)}</b></span><span>最后一步<b>${scores.at(-1)}</b></span><span>五步平均<b>${average.toFixed(1)}</b></span>`
      root.querySelector('[role=status]').textContent=note
    }
    tabs.forEach((button,i)=>button.onclick=()=>draw(i))
    draw(0)
  },
  caption:'每个点是虚构的当时评分，五步权重相同。切换两种改法，实线是新方案，虚线保留原方案的位置。找到两种平均分相同的改法了吗？',
  sections:[
    ['明天的答案会和今天一样吗','短片里土星的光环第一次变清楚时，小满给这一刻打了 5 分。那叫<strong>即时评价</strong>。第二天老师问“整趟参观怎么样”，他得从许多片段里挑出一些，拼成一个总印象。这叫<strong>回顾性评价</strong>。如果老师只记下其中一个答案，就很难知道小满究竟在哪一步需要帮助。'],
    ['记忆有时会偏爱两张照片','想象你只能往相册里放两张照片。一张拍下感受特别强烈的时刻，一张拍下结束的时刻。回想一段经历时，这两个片段有时对总体印象格外有影响，心理学家把这个现象叫<strong>峰终定律</strong>。特别强烈的感受也可能是一次大挫折。图里只标出了最开心的一步，没法替小满挑出真实记忆中最深的一刻。'],
    ['把平均分算一遍','只改结尾，离馆从 2 分升到 4 分。改进过程，把同样的两分分给预约和找图。两张表的总和都是 16，除以 5 都是 3.2 分。可第一种仍让小满自己找不到照片，第二种让他找到入口，却没能顺利保存。若你负责设计照片页，想问他的下一个问题会是什么？'],
    ['什么时候不能只看峰和尾','一项汇集了 174 个效应量的研究发现，峰值和结尾与回顾评价密切相关，整段的平均感受也有相近的解释力。效应量是描述研究结果有多强的数字，别把它当成参加实验的人数。另一项研究请 40 名大学生戴上头显看虚拟现实影片。影片里情绪起起落落，整段体验的一些平均指标比峰和尾更能预测回忆。拿这条规律来提问很有用，单靠它算不出明天的评分。'],
    ['把最后一步做完整','试着给照片页加一张可以找回的凭证，上面写清“已保存到哪里”和“怎样再打开”。请同学当场找图、保存，记下能否独立完成。隔一天，先问他最记得哪一刻，再请他把照片找回来。把回忆、当时的感受、真正做成的事分开看。回到本章的第一张活动卡，入口改了，一个好看的告别画面也补不回走错的路。'],
    ['带走六个问题','下次画页面，想象你正陪小满走一遍。<strong>他会看漏什么？换个说法，他还能看懂吗？没动过的选项合他的心意吗？哪串数字可以不用背？手指按下去，变的是他猜的地方吗？明天他还记得哪一步？</strong>挑一个你最没把握的问题，画两种只差一处的方案，请第一次见到它的人试试。先看他怎么做，再听他怎么说。']
  ],
  task:'画出最近一次线上办事的五个时刻，区分当时记下的感受和事后回想的部分。挑一个容易漏看的变化、一个费脑的步骤和一个结尾，给每处画一笔改动，再选一个能观察的结果去验证。',
  quiz:{
    q:'小满喜欢离馆时的纪念照，却仍找不到下载入口。下一轮最值得做什么？',
    options:['只保留离馆满意度，用它代表所有步骤','把峰值和最后一步取平均，当作明天的真实回答','改进入口，分别记录下载是否成功和隔天能否找回'],
    answer:2,
    why:'回忆、即时感受和任务完成情况各回答一个问题。分开记录才知道哪里该改，也能保留离馆时让人开心的细节。'
  },
  sources:[
    ['2022 年峰终定律研究综述 · 174 个效应量的比较','https://www.sciencedirect.com/science/article/pii/S0749597822000334'],
    ['Frontiers in Psychology · 复杂的虚拟现实体验与事后回忆','https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.01705/full'],
    ['NN/g · 峰终定律与界面体验','https://www.nngroup.com/articles/peak-end-rule/']
  ],
  terms:[
    ['峰终定律','Peak–End Rule · 峰终效应','回想一段经历时，感受最强烈的片段和结束时刻有时会格外影响评价。复杂经历还要看整个过程。'],
    ['回顾性评价','Retrospective Evaluation','事情结束后回头给出的整体判断。它可以和当时每一步的即时评价放在一起比较。']
  ]
}


// 图版采用和原书一致的墨线和浅色。文字不随页面缩放被栅格化。
const ink='#1d2122', mint='#b5ebd6', gold='#ffdf80', blue='#a3c8ff', lilac='#e2daff', coral='#ffc9b5'
const plate=(item,title,alt,content,caption)=>{
  item.plate={title,caption,art:`<svg viewBox="0 0 320 118" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${alt}" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`}
}
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const box=(x,y,w,h,fill='#fff',r=7)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const label=(x,y,copy,size=13,weight=620)=>`<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="${ink}" font-size="${size}" font-weight="${weight}">${copy}</text>`
const path=(d,fill='none')=>`<path d="${d}" fill="${fill}"/>`
const circle=(cx,cy,r,fill)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`
const split='<path d="M160 6v106" stroke="#aaa9b3" stroke-dasharray="3 5"/>'

plate(attention,'提示离变化有多远？','左图只有页首写着已更新。右图把南门改东门写在入口旁。两版现在的入口都是东门。',
  split+repeat(2,i=>{
    const x=10+160*i
    return box(x,6,140,82)+box(x+9,14,122,19,i?lilac:gold,5)+
      label(x+70,28,i?'活动安排':'活动安排 · 已更新',12)+
      label(x+34,53,'开场',12)+label(x+88,53,'14:30')+
      (i?box(x+9,60,122,22,gold,4):'')+
      label(x+34,75,'入口',12)+label(x+88,75,i?'南门 → 东门':'东门',12)+
      label(x+70,110,i?'指出变了什么':'只说有变化')
  }),
  '用手遮住上半张卡，只看入口。哪一张还会告诉你要改走另一扇门？把这个办法用在购物车上，试试只看总价能否发现运费变化。')

plate(framing,'同样两次，放进不同的总数','左图十格中标出两格，占百分之二十。右图一百格中标出两格，占百分之二。',
  split+repeat(2,i=>{
    const count=i?100:10
    return repeat(count,j=>`<rect x="${23+i*160+(j%10)*11.5}" y="${(i?6:40)+Math.floor(j/10)*7.6}" width="9" height="6" rx="1.5" fill="${j<2?'#ff845b':'#ecebf5'}" stroke-width="${j<2?1.4:.6}"/>`)+
      label(80+i*160,104,i?'2 / 100 = 2%':'2 / 10 = 20%',15,750)
  }),
  '每格代表一次试映，左上两格是没看清的次数。这两张是假想的不同记录。主图只换了说法，这里连总次数也换了。比较时先看分母。')

plate(defaults,'有多少人最后选了绿色电力？','绿色电力为默认时，77 人中有 52 人选绿色。普通电力为默认时，75 人中有 31 人选绿色。',
  repeat(2,i=>{
    const y=9+i*45, ratio=i?31/75:52/77
    return label(55,y+22,i?'预设普通电力':'预设绿色电力',13)+
      box(104,y+6,151,22,'#efeff4',4)+box(104,y+6,151*ratio,22,i?lilac:mint,4)+
      label(132,y+22,i?'41%':'68%',12,760)+label(286,y+22,i?'31 / 75':'52 / 77')
  })+path('M104 91h151M104 88v6m151-6v6')+label(104,110,'0%')+label(255,110,'100%'),
  '只展示研究中的两个预设组。彩色条表示各组最终选择绿色电力的人数比例，标签取整。两组总人数不同，所以条长按比例画。')

plate(memory,'谁能看见屏幕上的数字？','手机票面显示完整号码，自助机办完后只保留完成提示，不把上一位的号码留在公共屏幕上。',
  box(28,6,67,89,blue,10)+box(33,14,57,68,'#fff',5)+path('M53 88h17')+
  label(61,33,'我的票',12)+label(61,53,'736',16,750)+label(61,72,'482',16,750)+
  path('M107 49h50l-8-7m8 7-8 7')+label(133,38,'核对',12)+
  box(175,12,124,67,lilac)+box(181,18,112,54,'#fff',4)+
  circle(237,34,11,mint)+path('m232 34 4 4 7-8')+label(237,61,'核对完成')+
  path('M225 79v9h-16v6h56v-6h-16v-9Z',lilac)+label(62,112,'手中的手机')+label(237,112,'公共自助机'),
  '票面帮本人记住号码。核对结束，公共屏幕要及时收起号码。把同样的做法搬到学校借书机上，还要收起哪些内容？')

function lampMap(x,reverse){
  const icons=[
    path('M-2-8A8 8 0 1 0 8 2Q-3 4-2-8Z',gold),
    circle(0,0,7,coral)+path('M-10 4 10-4'),
    circle(-2,3,5,blue)+path('m-5-2 6-7m0 8 7-8M3 3l7-6'),
    path('M0-9 3-3 9-2 5 3 6 9 0 6-6 9-5 3-9-2-3-3Z',mint)
  ]
  return box(x-53,13,106,74,'#f5f4fc',9)+box(x-23,reverse?83:9,46,8,gold,4)+
    repeat(4,i=>`<g transform="translate(${x+(i%2?24:-24)} ${i>1?66:34})">${icons[reverse?3-i:i]}</g>`)
}
plate(mapping,'走到桌子另一面，土星去哪儿了？','以黄色桌边为参照，换到桌子对面时，原先右上角的土星在左下角，四盏灯的实际位置都没动。',
  lampMap(77,false)+lampMap(243,true)+path('M135 51a24 24 0 0 1 49 0l-6-6m6 6 6-6')+label(160,70,'绕行',12)+
  label(77,108,'黄边在远处')+label(243,108,'黄边在身边'),
  '黄条钉在同一条桌边。绕到对面，原来的右上角变成左下角。给座位图标出舞台，就像给这张桌子装一条黄边。')

plate(trip,'同一座山峰，两条不同的路','两条曲线最高都是 5，最后都是 3。上排依次是 4、4、5、4、3，下排是 1、1、5、1、3，平均分不同。',
  repeat(2,i=>{
    const values=i?[1,1,5,1,3]:[4,4,5,4,3]
    const y=v=>48+57*i-(v-1)*8
    return label(15,36+57*i,i?'B':'A',15,750)+
      `<polyline points="${values.map((v,j)=>[42+j*40,y(v)].join(',')).join(' ')}" stroke-width="2"/>`+
      values.map((v,j)=>circle(42+j*40,y(v),10,j===2?gold:j===4?coral:mint)+label(42+j*40,y(v)+4,v,12)).join('')+
      box(225,16+i*57,87,33,'#f4f1ff')+label(268,37+i*57,i?'平均 2.2':'平均 4.0')
  }),
  '两组模拟记录最高都得了 5 分，结尾都是 3 分。只看这两个点，会漏掉 B 途中三次不开心。找出最费劲的一步，问问当时发生了什么。')

window.addChapter({
  key:'psychology',
  title:'设计心理学',
  desc:'看懂注意、选择与记忆',
  color:'#dff3b1',
  art:cover,
  lessons:[attention,framing,defaults,memory,mapping,trip]
})
})()

