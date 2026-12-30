// 实战篇 · 从游园会的星星邮筒，到周五的午间广播。每一幕都能单独试。
(() => {
const {lab,pick,many,moves,slip,duo,quiz,refs,plate,svg,box,txt,arrow,
  cover,eyes,star,ink,blue,mint,gold,pink,paper,lilac}=window.agentLab
const art=cover('星星邮筒举起一支蓝色话筒，顶上露出一封信',`
  <g transform="rotate(-8 74 81)">
    <rect x="27" y="40" width="92" height="99" rx="17" fill="#ff8773"/>
    <path d="M39 48V35a34 24 0 0 1 68 0v13" fill="#ff8773"/>
    <rect x="19" y="38" width="108" height="24" rx="9" fill="#ffb399"/>
    <path d="M34 51h78" stroke-width="7"/>
    <path d="M45 50V14h58v36" fill="${paper}"/>
    <path d="m46 15 28 21 28-21" fill="${gold}"/>
    ${eyes(60,88)}
    <path d="M35 76v30" stroke="#ffb899" stroke-width="5"/>
    <circle cx="47" cy="102" r="4" fill="${pink}" stroke="none"/>
    <circle cx="95" cy="102" r="4" fill="${pink}" stroke="none"/>
    <rect x="22" y="130" width="102" height="15" rx="6" fill="${gold}"/>
    <path d="M28 86Q2 101 13 115" fill="none"/>
    <circle cx="15" cy="116" r="7"/>
  </g>
  <g transform="rotate(24 127 94)">
    <path d="M117 88h21l-4 48h-13Z" fill="#4270ef"/>
    <circle cx="127" cy="77" r="19" fill="${blue}"/>
    <path d="M109 74h36m-33 11h30M125 63v9m9-8v7"/>
    <rect x="109" y="109" width="24" height="17" rx="8"/>
  </g>
  ${star(20,29,.87)}${star(133,25)}
  <path d="m136 45 3-8m4 14 7-6m-2 13 7-1"/> `)

const reporting=['美联社 · Telling the Story（消息出处与引语）','https://www.ap.org/about/news-values-and-principles/telling-the-story/']
const assurance=['英国政府 · The AQuA Book（分工、版本与独立复核）','https://www.gov.uk/guidance/the-aqua-book']
const children=['联合国儿童基金会 · Guidelines for journalists reporting on children（采访与保护）','https://www.unicef.org/eca/media/ethical-guidelines']
const places=['小桥北头','图书馆门厅']
const notice=i=>'周五下午四点一刻，请到'+places[i]+'补盖星星章。'

// 三枚邮票只填入老师已经答复的部分。计数器的读数另走一条线。
function stamps(asked){
  const icons=[
    `<path d="M-12 2h24l5 6v5h-34V8Z" fill="${blue}"/><path d="M-6 2c0-6-6-7-6-13a12 10 0 0 1 24 0c0 6-6 7-6 13Z" fill="${gold}"/><path d="M-19 18h38"/>`,
    `<circle r="20" fill="${gold}"/><circle r="16" fill="${paper}"/><path d="M0-13v3M-13 0h3M0 13v-3M8 5 0 0h13" stroke-width="2.6"/>`,
    `<path d="M-31 10v-16q31-25 62 0v16H20a20 13 0 0 0-40 0Z" fill="${pink}"/><path d="M-24-7v6m12-12v6M0-15v6m12-4v6m12 0v6M-28 17q7 4 14 0t14 0t14 0t14 0" />`
  ]
  const labels=['周五补盖','16:15','小桥北头'].map((s,i)=>asked.includes(i)?s:['能补吗？','几点？','哪里？'][i])
  return svg(labels.join('，'),labels.map((s,i)=>{
    const x=54+i*106
    return box(x-46,5,92,89,asked.includes(i)?mint:paper)+
      `<g transform="translate(${x} 34)">${icons[i]}</g><path d="M${x-45} 63h90" stroke-dasharray="3 4"/>`+txt(x,84,s,15)
  }).join(''),100)
}
const interview={
  title:'这段口述，哪句能播？',
  intro:'昨天的游园会上，有人找到了星星邮筒，排到收摊却没盖上章。周五一早，阿禾带着任务卡跑进广播站，一口气说了好几件事。午间节目只留了一句话的空当。你会挑哪件事，先问清什么？',
  ...lab('阿禾的口信','“昨天好像盖了三十多次。今天放学还能在桥边补盖吧？”',[
    many('请助手替你追问，再点一次撤回',['还能补盖吗？','放学是几点？','桥的哪一头？','三十多次？'])
  ],asked=>{
    const done=[0,1,2].every(i=>asked.includes(i))
    const replies=['值班老师翻开邮筒通知 A。周五能补盖星星章。','老师指着 A 单的时间栏。下午四点一刻。','老师指着 A 单的地点栏。在小桥北头。','记录员只记得收摊时表上的数是 3 开头的，还得找原表。']
    const last=asked.at(-1)
    return [stamps(asked)+slip('最近一条答复',replies[last]||'还没问过。先挑出口信里拿不准的词。')+
      slip('助手的短稿 · '+(done?'据通知 A':'等答复'),
        done?notice(0):['周五能否补盖','具体时间','集合地点'].filter((_,i)=>!asked.includes(i)).join('、')+'还没问清。',
        asked.includes(3)?'另留给编辑　昨天盖了几次？等计数表。':'“三十多次”没有凭据，先留在口信里。'),
      done?'通知已经能读了。问过次数，也要等原表才能把数字加进稿子。':
        last===3?'看过表尾的人也可能记错。先把补盖通知问全。':'邮票上的问号还在。让助手一次问一处，再看短稿能不能写。']
  }),
  caption:'点开前三问，读一遍短稿。再问次数，看数字落在了哪一栏。口信、答复和下文的单据都是虚构的，本页用文字模拟口述，不录音、不发消息。',
  sections:[
    ['把卡片翻到背面','还记得<a href="#14-6">游园会的任务卡</a>吗？这次在背面写上“帮没盖到章的同学找到补盖点。只交一句广播草稿，把待查的事另写一行”。这样，即使昨天的数还在查，今天的通知也能先写。'],
    ['找出三个会让人白跑的词','“还能”要问活动办不办。“放学”在不同年级可能是两个钟点。“桥边”隔着一条河。请助手圈出这些词，拿着问题去找管这件事的人。把每个说法和能证明它的记录对上，叫<strong>事实核查</strong>。'],
    ['换一种问法试试','小满先问“还是四点吧？”阿禾点点头，又摇摇头。小满改问“请指给我看，通知上写的是几点几分？”老师在纸上圈出 16:15。把自己的猜测藏起来，回答里就有地方放进那多出来的一刻钟。'],
    ['把疑问留给编辑','“'+notice(0)+'”阿禾把这句写在纸的上半张，交给播音员念。下半张留给编辑，写上“邮筒通知 A，老师早上确认”。昨天的次数另开一行，注明找谁拿表。假如连能否补盖都没问清，先停下这条通知，别让一句“也许”把人带去排队。']
  ],
  plate:plate('一张纸上，哪些字要念出来',svg('上半张给主持人，念出时间地点和活动。下半张给编辑，写明通知来源和还缺的计数表。',
    box(6,6,308,117,paper)+box(17,16,76,39,gold)+txt(55,41,'念给大家')+
    txt(106,31,'周五下午四点一刻，',14,'start')+txt(106,50,'去小桥北头补盖星星章。',14,'start')+
    '<path d="M7 65h306" stroke-dasharray="4 5"/>'+box(17,75,76,38,lilac)+txt(55,99,'留给编辑')+
    txt(106,90,'时间、地点 → 通知 A',13,'start')+txt(106,108,'昨天的次数 → 待找原表',13,'start'),130),
    '沿虚线折起来。只看上半张，朋友能说出何时去哪里吗？翻开下半张，换人还能找到待查的事吗？'),
  task:'替“明天好像还在楼下换书”写两句追问。请朋友编一张答复单，自己只用能在单上圈出来的事实写一句短讯，把剩下的疑问放到下一行。',
  quiz:quiz('画展负责人确认周二开放，没说能否拍照。要先写一条开馆简讯，怎样落笔？',['写“周二开放，欢迎拍照”','只写周二开放，把拍照一事留给编辑追问','把“欢迎拍照”换成“大概可以拍照”'],1,'开馆日期有答复，拍照的约定还没问到。加上“大概”，听众仍可能照做。若专门通知摄影组，就得先问清这一点。'),
  sources:[reporting,...refs('agent')],
  terms:[['事实核查','Fact-checking','把可查的说法逐项带回可靠材料核对，标明哪些有依据，哪些仍待查。']]
}

const materials={
  title:'哪几张纸该给助手看？',
  intro:'小满把“下午四点一刻”读给助手，转写稿上却冒出 16:50。桌上还有昨天的海报、风车组刚送来的新单。换班的同学没听过那段口信，能从你选的材料里找回丢掉的三十五分钟吗？',
  ...lab('周五的资料夹','要核对星星邮筒的补盖时间。挑出要看的纸，再试着收窄助手能打开的范围。',[
    many('挑给助手的材料',['通知 A 原件','口述转写','周四海报','风车组新单'],[1,3]),
    pick('助手能打开哪里',['两个项目','只开邮筒夹'])
  ],(chosen,limited)=>{
    const visible=chosen.filter(i=>!limited||i!==3)
    const has=i=>visible.includes(i)
    const labels=['邮筒 · 周五 · 通知 A 原件　16:15','邮筒 · 周五 · 口述转写　16:50','邮筒 · 周四 · 游园海报　15:00','风车 · 周五 · 做风车　16:30']
    const blocked=limited&&chosen.includes(3)
    const clock=has(0)?'16:15':has(1)?'16:50':'？'
    return [svg('挑出 '+chosen.length+' 份，助手能读 '+visible.length+' 份。'+(has(0)?'通知 A 写着 16:15':'还没看到原件'),
      [0,1,2,3].map(i=>{
        const x=5+i*50
        return box(x,7,43,57,has(i)?[mint,gold,lilac,pink][i]:paper,4)+txt(x+21,28,['原件','转写','海报','风车'][i])+
          txt(x+21,52,has(i)?'✓':i===3&&blocked?'隔开':'—',has(i)?18:13)
      }).join('')+arrow(203,36,16)+box(223,7,93,57,has(0)?mint:paper)+txt(269,28,has(0)?'据原件':'待核实')+txt(269,53,clock,19),72)+
      slip('助手能读到的纸 · '+visible.length+' 份',...(visible.length?visible.map(i=>labels[i]):['桌面是空的。']))+
      slip('核对结果',has(0)?(has(1)?'两份相差 35 分钟。按通知 A 把摘录改为 16:15。':'周五 16:15，依据是邮筒通知 A。'):'缺通知 A。'+(has(1)?'16:50 只在转写里，先不采用。':'先找本次活动的原件。')),
      has(3)?'做风车也在周五。只开邮筒夹，看看哪张纸会被挡住。':
        has(2)?'周四海报和补盖在同一夹里，日期却不同。把旧海报放回去。':
        !has(0)?'要核准时间，选上通知 A 原件。':!has(1)?'只写通知，这一张就够了。要找出抄错的地方，再加上转写。':
        (blocked?'风车单已隔开。':'')+'原件和转写可以逐字比了。保留原件，给订正的摘录标上 A。']
  }),
  caption:'先只开邮筒夹，再加入通知 A，比较 16:15 和 16:50。试着把周四海报也放进去。按钮上的勾表示你挑了它，图中纸上的勾才表示助手能读到它。这里不会读取电脑里的文件。',
  sections:[
    ['同一天也会串门','风车组刚写完的 16:30，确实是最新消息。可那是做风车的时间。小满给两项活动各备一个夹子，请助手只看邮筒夹。试着把风车单也选上，它还进得来吗？'],
    ['同一夹里也有旧消息','周四的海报当时写得很准。到了周五，单看“星星邮筒”几个字就会用错时间。检查资料对眼下这件事是否仍然有效，叫检查<strong>时效性</strong>。先对项目，再对日期和用途，最后看有没有更新的通知。'],
    ['让一处改动能被找回来','阿禾在转写的副本旁写下“16:50 改为 16:15，见周五通知 A 的时间栏”。下一位同学既能看出错了几个字，也能翻回去查。若原件被水洇花了，别凭哪个钟点更像放学时间来猜，先问发通知的老师。'],
    ['把夹子换成真正的工具','图中“只开邮筒夹”会挡住另一个项目。现实里，仅把文件分开放，助手仍可能有权打开两边。请老师帮忙看清工具实际能读哪些资料。能用几行摘录核时间，就不用交出整段采访，更用不着联络簿。']
  ],
  plate:plate('同一张通知，两个钟点',svg('通知 A 是 16:15，转写是 16:50。小时相同，差别在分钟，晚了三十五分钟。',
    ['通知 A','转写'].map((s,i)=>{
      const y=5+i*52
      return box(7,y,196,44,paper)+txt(51,y+27,s,14)+txt(112,y+29,'16',20)+txt(133,y+28,'∶',17)+
        box(145,y+5,48,34,i?pink:mint,6)+txt(169,y+29,i?'50':'15',20)
    }).join('')+'<path d="M205 27h15v52h-15m15-26h17"/>'+txt(274,45,'晚了')+txt(274,68,'35 分钟',15),106),
    '先遮住标色的两格，剩下的钟点都对。再露出分钟，读成“四点一刻”和“四点五十”，哪一行能对回老师的原单？'),
  task:'画三张活动条，分别写同项目旧日期、别的项目同日期和本次通知。请同伴选出能回答“今天几点”的一张，再遮住时间，看看他会向谁求证。',
  quiz:quiz('合唱排练换了教室。要改今天的集合卡，哪张纸最有用？',['上周合唱组的场地照片','刚发出的舞蹈组教室单','负责老师确认的本次合唱改址单'],2,'旧照片能说明过去，舞蹈组的单子能说明另一项活动。改址单同时对得上本次、合唱和变动的地点。'),
  sources:refs('context','words'),
  terms:[['时效性','Timeliness · Currency','一份材料能否及时反映这次要查的情况。核对日期、适用范围和后来的变更。']]
}

// 改址单只改变依据。作者重写、校对退回、校对通过是三种不同的动作。
const firstDraft={source:0,draft:0,stage:'待校',message:'第 1 稿已交来。请校对助手先按 A 单核一遍。'}
function passSheet(v,j){
  if(j===1){
    if(v.source)return {...v,message:'这还是同一张 B 单，无须再换一次版本。'}
    return {...v,source:1,stage:'待校',message:'改址单 B 来了。旧稿留在桌上，按新单重新校对。'}
  }
  if(j===0){
    if(v.draft!==v.source)return {...v,stage:'退回',message:'退回写稿桌。第 1 稿还写着小桥北头，B 单已改到图书馆门厅。'}
    return {...v,stage:'通过',message:v.source?'第 2 稿与 B 单相符。补盖这句核好了，昨天的次数还没查。':'按 A 单核对通过。现在让改址单 B 到达。'}
  }
  if(v.stage!=='退回')return {...v,message:v.source!==v.draft?'先请校对助手指出哪一处要改。':'没有退回意见，先别多写一版。'}
  return {...v,draft:v.source,stage:'待校',message:'写稿助手只改了地点，交回第 2 稿。请重新校对，别沿用旧勾。'}
}
function handoff(v){
  const back=v.stage==='退回', ok=v.stage==='通过'
  const target=back?'写稿助手':ok?'编辑':'校对助手'
  const ticket='第 '+(v.draft+1)+' 稿'
  return svg(ticket+'，'+v.stage+'，交给'+target,
    box(6,6,80,62,back?gold:paper)+txt(46,29,'写稿助手')+txt(46,53,ticket,15)+
    box(120,6,80,62,back?pink:ok?mint:gold)+txt(160,29,'校对助手')+txt(160,53,v.stage,15)+
    box(234,6,80,62,ok?mint:paper)+txt(274,29,'编辑')+txt(274,53,ok?'收下这句':'等校稿')+
    (back?'<path d="M117 37H89l6-5m-6 5 6 5" stroke-width="2.5"/>':arrow(89,37,28))+
    (ok?arrow(203,37,28):'<path d="M203 37h28" stroke-dasharray="3 4"/>'),74)+
    slip('交接单 · 星星邮筒 · '+ticket,
      '现行通知　'+(v.source?'B 代替 A　周五 16:15，改到图书馆门厅。':'A　周五 16:15，小桥北头。'),
      '据 '+(v.draft?'B':'A')+' 写　<strong>'+notice(v.draft)+'</strong>',
      '下一手　'+target+' · '+(back?'按 B 改地点，保留时间':ok?'只收补盖通知，另查次数':'逐项核对活动、时间和地点'))
}
const desk={
  title:'改址单到了，谁来重写？',
  intro:'广播站收到第一稿。小满刚从小桥那边回来，鞋上全是泥。值班老师追来一张改址单。写稿的助手在一张桌，校对的助手在另一张桌。你能让它们只改该改的那几个字吗？',
  ...lab('两张桌，一张交接单','你来安排顺序。写稿助手能改稿，校对助手能退回，编辑负责收稿。',[
    moves('传一回单子',['校对这稿','收到改址单 B','重写再交'],firstDraft,passSheet)
  ],v=>[handoff(v),v.message]),
  caption:'先校对，再让 B 单到达。盯着桌上的稿号，试一次直接重写，再照退回意见办。这里的两位助手按写好的规则传纸，没有连接真实账号。',
  sections:[
    ['写稿人先填左半张','第 1 稿写“小桥北头”。写稿助手还要填上题目、稿号和依据“邮筒通知 A”。校对助手接过同一张<strong>交接单</strong>，就知道要查哪张纸、手上是哪一稿。只传一句“写好了”，下一位还得在一堆纸里找。'],
    ['校对人填右半张','老师送来的 B 单明确写着“代替 A，补盖点改到图书馆门厅，时间不变”。校对助手对着第 1 稿，在右半张写“地点和 B 不合，退回写稿助手，只改地点”。把这句换成“有问题”，写稿的人可能连四点一刻也改了。'],
    ['新通知到了，稿号变了吗','新通知刚到，桌上仍是第 1 稿。等写稿助手动笔，才有第 2 稿。保留每次改动的依据和前后内容，叫<strong>版本控制</strong>。试着再收一次同样的 B 单，没发生新变化，就不用多写一稿。'],
    ['哪一项可以往下走','第 2 稿再核一遍。时间没变，地点和 B 相符，编辑收下补盖这一句。若 B 只写“移到室内”，校对人就要把问题交还老师。等候期间，另一位同学仍可以去找昨天的计数表。']
  ],
  plate:plate('收到新单和改好稿，差了一步',svg('A 单对应第一稿小桥北头。B 单到达时第一稿未变，应退回。改为第二稿图书馆门厅后重新校对。',
    ['现行单','手上这稿','校对意见'].map((s,i)=>txt([39,148,270][i],17,s)).join('')+
    [['A','1 · 小桥北头','相符'],['B','1 · 小桥北头','退回'],['B','2 · 图书馆门厅','再核对']].map(([id,line,state],i)=>{
      const y=25+i*40
      return box(6,y,66,33,id==='A'?blue:gold)+txt(39,y+22,id,15)+box(79,y,138,33,i===1?pink:paper)+
        txt(148,y+22,line,14)+box(224,y,90,33,[mint,pink,lilac][i])+txt(269,y+22,state,14)
    }).join(''),147),
    '从第一行走到第二行，只有左边换了单。再往下一行，才轮到中间换稿。用手指在原图上指出退回的原因。'),
  task:'和朋友用纸传一张校车集合单。让他临时改站点，自己写出“哪一稿、哪行、按哪张单、谁来改”。交换角色，看对方能否只改站点，留下发车时间。',
  quiz:quiz('节目单第 3 稿已核过，负责人来信说两场顺序对调。哪张回条最能让人接着做？',['第 3 稿两场顺序与新来信不符，请编排员调换后交第 4 稿复查','第 3 稿核过，顺序以后再说','已收到来信，文件名改成第 4 稿'],0,'回条要指出冲突、依据和下一位接手的人。改文件名不会调换顺序，先前的检查也管不到这次变更。'),
  sources:[assurance,...refs('agent')],
  terms:[['交接单','Handoff · Handover sheet','交给下一位的简短记录，说明任务、依据、当前结果、还差什么和谁来接。'],
    ['版本控制','Version control','保存各版的变化和来由，让人能找回旧稿、比较差异并认出当前版本。']]
}

// 同一只计数器，试盖留在开场读数里。下面两种算法只读表，不读稿。
const counts=[6,18,32]
const [start,noon,end]=counts
const total=end-start
function counters(values){
  const times=['09:00 开场','12:00 午间','16:00 收摊']
  return svg(times.map((t,i)=>t+'，'+(values[i]??'读数缺失')).join('。'),values.map((n,i)=>{
    const x=6+i*106
    return box(x+31,4,35,12,ink,4)+box(x,12,96,84,[gold,blue,mint][i],13)+
      box(x+9,21,78,46,ink,6)+[...String(n??'??').padStart(2,'0')].map((digit,j)=>
        box(x+13+j*36,25,34,38,paper,4)+txt(x+30+j*36,53,digit,26)).join('')+txt(x+48,86,times[i],13)
  }).join(''),102)
}
const records=[
  {label:'收摊照片',values:[null,null,end],note:'只有收摊时拍的一张照片。'},
  {label:'原表 C',values:counts,note:'表 C · 开场前试盖过，全天没清零。'},
  {label:'缺开场数',values:[null,noon,end],note:'假如首栏被遮住了，全天没清零。'},
  {label:'中途清零',values:counts,reset:true,note:'假如 14:00 清零，漏记了清零前的数。'}
]
function recount({values,reset},method){
  const [first,mid,last]=values
  if(mid===null)return {line:'照片上只有 '+last+'，缺起点。',why:'再看一次收摊照片，还是不知道开场的数。换成原表试试。'}
  if(first===null)return {line:'开场栏被遮住了，全天次数待查。',why:'只能算出下午的 '+(last-mid)+' 次。找回开场读数，别把问号当零。'}
  if(reset)return {line:'清零前的读数没记，不能直接相减。',why:'午间到清零前缺了一段。去找清零记录，找不到就不报总数。'}
  if(!method)return {line:'收摊的表面读数是 '+last+'。',why:'读到的是表上的总数。开场前表上已经有几次了？'}
  const am=mid-first, pm=last-mid
  const result=method===1?last-first:am+pm
  const line=method===1?last+' − '+first+' ＝ '+result+' 次':
    '上午 '+mid+' − '+first+' ＝ '+am+'，下午 '+last+' − '+mid+' ＝ '+pm+'。合计 '+am+' ＋ '+pm+' ＝ '+result+' 次。'
  return {line,result}
}
function compare(report,action){
  // 只有编辑拿到两稿。两位作者都抄了收摊照片，改稿要等能复算的结果。
  const original=end
  const {result,why}=report
  const edit=action===2&&result!==undefined
  const number=edit?'<s>'+original+'</s> → <strong>'+result+'</strong>':original
  const drafts=duo(slip('甲的短讯',action?'昨天一共盖了 '+number+' 次。':'已盖住'),slip('乙的海报',action?'游园会盖章 '+number+' 次！':'已盖住'))
  const feedback=why?(action===2?'暂不能改。':'')+why:
    !action?'丙已经交了算式。揭开两稿，找出它们和算式相差几次。':
    '两稿都多算了 '+(original-result)+' 次试盖。'+(edit?'两处已订正，附上表 C 和算式再交编辑。':'试着一起订正，别漏掉海报。')
  return [drafts,feedback]
}
const audit={
  title:'两份稿子，错在同一行？',
  intro:'补盖通知核好了，老师又给了几秒钟讲昨天的故事。甲给短讯添了一句，乙给海报写了一行，报的次数一模一样。可两人抄的是同一张收摊照片。阿禾扣住两份稿，请没参与起草的助手丙先交一张算式。',
  ...lab('第三张桌 · 独立复核','每盖一下，计数器就跳一格。要查从开场到收摊盖了多少次。',[
    pick('丙这一轮只看',records.map(r=>r.label),1),
    pick('请丙试一试',['读末数','首尾相减','分段重算']),
    pick('你当编辑',['盖住两稿','揭开比对','订正两稿'])
  ],(source,method,action)=>{
    const record=records[source]
    const report=recount(record,method)
    const [drafts,feedback]=compare(report,action)
    return [counters(record.values)+'<div class="ag-tag">'+record.note+'</div>'+
      slip('丙先交的记录',report.line)+drafts,feedback]
  }),
  caption:'先盖住两稿，让丙从表 C 首尾相减，再分段重算。你来揭开比对，订正两稿。每次切换都会从同一对错稿重新试。换成收摊照片或后两种假设，试试还能不能改。',
  sections:[
    ['把目标画出来','小满在空纸上画三个框，分别写“开场是多少”“收摊是多少”“这段多了多少”。丙拿到表 C 和这张空纸，看不到两份稿的答案。从原始记录另做一遍，再把结果摆在一起，这叫<strong>独立复核</strong>。只换个助手，仍让它照读同一张照片，缺的那一格就永远空着。'],
    ['六声咔嗒藏在哪儿','计数器把以前按过的也留在表上，这样的数叫<strong>累计数</strong>。早上调印泥试了 6 次，收摊时的 32 已经把它们算进去了。昨天游园会里盖了 32 − 6 ＝ 26 次。试着把 6 写回开场栏，沿着图数到 32。'],
    ['用中间的一行挑错','上午从 6 走到 18，多了 12 次。下午从 18 走到 32，多了 14 次。12 加 14 也得 26。两种算法都依赖表 C，能帮你查算术，却查不出记录员有没有抄错。若开场数还有争议，再找开场照片或问值班员。'],
    ['把错处还给两位作者','阿禾分别给短讯和海报夹上纸条。“32 是收摊读数，含开场前的 6 次试盖。按表 C 改成 26 次。”她又把两份改稿并排放好，确认都写了“次”。同一个人能盖两回，没法从这张表推出有多少人。'],
    ['哪天要收起减法','按下清零键，前面攒下的数就不在表上了。要分别算清零前后各多了多少，再相加。缺少清零前的记录，先撤下数字。用<a href="#14-4">游园会的票根</a>也补不上这一格，入场和盖章是两件事。']
  ],
  plate:plate('把收摊的 32 格拆开看',svg('从零数到三十二。开场前试盖六次，上午新增十二次，下午新增十四次。游园会共二十六次。',
    [0,start,noon,end].map(n=>txt(16+n*9,18,n,13)).join('')+
    counts.map((n,i)=>{
      const prev=i?counts[i-1]:0
      return box(16+prev*9,28,(n-prev)*9,33,[pink,gold,mint][i],2)+txt(16+(n+prev)*4.5,83,['试盖 6','上午 12','下午 14'][i])
    }).join('')+
    Array.from({length:end-1},(_,i)=>`<path d="M${25+i*9} 29v31" opacity=".55"/>`).join('')+
    '<path d="M70 94v9h234v-9"/>'+txt(187,124,'开场后共 26 次',14),132),
    '数字从 0 起，每格代表一次。用手挡住开场前的 6 格，剩下两段合起来，才是短讯要报的次数。'),
  task:'假想复印机早上显示 8，中午 21，放学 35。请同伴不看你的结果，独立算出当天复印张数并写出算式。再告诉他午后清过零，圈出必须补问的那一次读数。',
  quiz:quiz('一册贴纸周一早上已有 9 张，周五放学共 24 张，中间只添没撕。两篇周记都说“这周新贴 24 张”。哪条改稿意见最有用？',['两篇一样，保留 24','改成 15 张，附上周一和周五的记录及减法','改成 33 张，把两次记录相加'],1,'24 已含原来的 9 张。只添没撕时，24 减 9 得到这周增加的 15 张。两篇相同的周记不能代替起点记录。'),
  sources:[assurance,...refs('eval')],
  terms:[['独立复核','Independent review · Independent verification','让没参与起草的一方按同一问题从原始材料另做一遍，再比较结果和依据。'],
    ['累计数','Cumulative total','从某个起点一直加到当前的总数。求一段的新增量，要查清起点和中途有没有清零。']]
}

const wish='我希望它会唱歌。'
const quote='谈到星星邮筒，一位同学说，“'+wish+'”'
const clips=[
  {time:3,topic:'布置',sub:'把邮筒搬到桥北。',before:'邮筒放哪儿？',line:'把邮筒搬到桥北。',after:'小心别压着花。'},
  {time:12,topic:'愿望',sub:'它会唱歌。',before:'想给邮筒添个什么本领？',line:wish,after:'现在只会咔嗒响。'},
  {time:16,topic:'收摊',sub:'还差一块印泥。',before:'都收齐了吗？',line:'还差一块印泥。',after:'找到了，在盒底。'}
]
const stampTime=minute=>String(minute).padStart(2,'0')+':00'
function recording(i){
  const x=t=>16+t*16
  return svg('十八分钟采访，三处书签。现在选中 '+clips[i].time+' 分整的'+clips[i].topic,
    box(16,36,288,22,paper,4)+
    Array.from({length:19},(_,m)=>`<path d="M${x(m)} 57v-${m%3?6:11}"/>`).join('')+
    clips.map(({time,topic},j)=>box(x(time)-25,3,50,25,i===j?gold:paper,6)+txt(x(time),21,topic,14)+
      `<path d="M${x(time)} 28v17"/><circle cx="${x(time)}" cy="47" r="${i===j?8:4}" fill="${i===j?gold:blue}"/>`).join('')+
    [0,3,6,9,12,15,18].map(m=>txt(x(m),77,m)).join('')+txt(160,98,'分钟 · 每小格 1 分钟'),104)
}
function audition(i,context,use){
  const {time,sub,before,line,after}=clips[i], at=stampTime(time)
  const available=i===1&&context&&use===1
  const reason=!use?'还没选用引语。只读补盖通知也可以。':
    use===2?'原声留在采访组。即使不报姓名，声音也可能让同学认出说话的人。':
    i!==1?'这段不在代读约定里。回到标着“愿望”的那枚书签。':
    !context?'字幕把愿望写成了事实。回听原话和前后两句，再选要读的字。':
    '保留“我希望”，由主持人代读。把 R 和起止时间留在编辑纸上。'
  return [recording(i)+slip('采访 R · '+at+' 自动字幕','“'+sub+'”',
    ...(context?['前一句　'+before,'原话　<strong>'+line+'</strong>','后一句　'+after]:[]))+
    slip('主持人的手卡',available?quote:'只留通知，暂不放入采访。'),reason]
}
const clip={
  title:'它真的会唱歌吗？',
  intro:'“它会唱歌。”助手从十八分钟的游园会采访里挑出这句字幕。小满凑到星星邮筒旁边，左听右听，只听见盖章时的咔嗒声。是哪几个字跑丢了？',
  ...lab('找回一句愿望','约定只许主持人匿名代读 12:00 到 12:04 的那一句。原声和其他片段只供组内核对。',[
    pick('跳到一枚书签',clips.map(c=>stampTime(c.time))),
    pick('核到哪里',['只看字幕','回听原话和前后句']),
    pick('这次怎么用',['先不用','匿名代读','放原声'])
  ],audition),
  caption:'找到“愿望”，对照字幕和原话，再比较代读与放原声。这段虚构采访只用文字模拟回听，时间按分、秒标记。没有声音文件，也不会打开话筒。',
  sections:[
    ['先给十八分钟开个目录','请助手找和“愿望”有关的段落，交回录音编号、时间和一小句线索。顺着<a href="#14-2">时间书签</a>回到采访 R 的 12:00。转写稿只剩“它会唱歌”，耳朵听到的开头却多了“我希望”。'],
    ['给这句话找两个邻居','前面问的是“想给邮筒添个什么本领”，后面还说“现在只会咔嗒响”。把这三句挨在一起，读者就能听出那是个愿望。若原话有一截被铃声盖住，拿不准时找本人核对，或者把这一段留在剪辑桌上。'],
    ['引号里装原话','“'+wish+'”把同学确实说过的话放进引号，叫<strong>直接引语</strong>。主持人在引号外先介绍说的是星星邮筒，听众才知道“它”指谁。若自己概括成“有同学盼着邮筒会唱歌”，就收起引号，也要核对约定是否允许这样用。'],
    ['多听两句，少播两句','在这个故事里，老师已和受访同学及监护人核过用途。大家只同意在本期校内广播里，由主持人不报姓名地读那一句。编辑可以在组内多听前后文，却不能把整段端上节目。删去姓名后仍能认出人，或对方改变主意，就先不用。'],
    ['让下一班也能找回来','阿禾在编辑纸上写“采访 R 原版，12:00 至 12:04，愿望，限本期匿名代读”。若换成剪掉片头的版本，同一个时间点可能已经在说别的事。请接手人从编号和时间找回原话，读给你听一遍。']
  ],
  plate:plate('放大书签两边的十二秒',svg('11 分 56 秒问愿望，12 分整到 12 分 04 秒回答我希望它会唱歌。随后说现在只会咔嗒响。只有中间一句获准匿名代读。',
    ['11:56','12:00','12:04','12:08'].map((t,i)=>txt(22+92*i,17,t,12)+`<path d="M${22+i*92} 22v7"/>`).join('')+
    [['问本领','想添什么'],['许个愿','我希望…'],['讲现在','咔嗒响']].map(([title,detail],i)=>{
      const x=22+i*92
      return box(x,29,92,58,i===1?gold:paper,3)+txt(x+46,51,title,14)+txt(x+46,73,detail,13)
    }).join('')+
    '<path d="M114 92v8h92v-8"/>'+txt(160,119,'只代读中间的完整一句',13),128),
    '每格四秒，格里写的是提示。左右两格帮助听懂原意。请回到原话，补全中间省略的字，再对照主持人的手卡。'),
  task:'编一段三句对话，让第二句含“我盼着”。给三句标上时间，做一条故意漏掉这三个字的字幕。交给朋友核对，让他说明少了哪几个字、意思变在哪里。只用纸笔。',
  quiz:quiz('同学只同意在班内匿名代读一句感想。校外展览想放这段原声，怎么办？',['只去掉名字就放','把声音调低再放','暂停使用，另问本人、监护人和老师，未获同意就不用'],2,'听众从班内换到校外，用法从代读变成原声。两件事都超出了原约定，音量也无法替人作决定。'),
  sources:[...refs('audio','words'),reporting,children],
  terms:[['直接引语','Direct quotation','照原话引用的文字。把说话的情境讲清楚，核实原句和允许的用途。']]
}

const tests=[
  {first:start,last:end,expected:26},
  {first:3,last:20,expected:17},
  {first:null,last:20,expected:null}
]
const sample=[
  '【午间广播任务卡 · 星星邮筒】',
  '写什么　给错过游园会的同学写两句午间广播。先报昨天盖了几次星星章，再说今天几点到哪儿补盖。另给编辑一张带依据的交接单。',
  '用什么　今天是周五。通知 B 代替 A，下午四点一刻在图书馆门厅补盖星星章。昨天表 C 的开场、午间、收摊读数依次为 6、18、32，每盖一次加一，期间没清零。只用这两份材料，不加采访。',
  '怎样查　写稿人标稿号和单号。校对人对时间、地点和活动，写明退回理由，改稿再查。另请没看稿的人只拿表 C 重算次数，留下算式，再对照草稿。',
  '下次再试　开场前可能试盖。用收摊数减开场数，先确认没清零。换成 3 到 20 应得 17 次，缺开场数应停下追问。',
  '在哪里停　有新通知、读数不全或两边对不上，先暂停，列出要问谁、问什么。只交草稿，交由值班老师决定，不录音、不发送。'
].join('\n')

function trial(useStart){
  const show=n=>n===null?'暂停':n+' 次'
  const rows=tests.map(({first,last,expected})=>{
    const actual=useStart?(first===null?null:last-first):last-6
    const ok=actual===expected
    return {ok,line:`<tr><th scope="row">${first??'？'} → ${last}</th><td>${show(actual)}</td><td>${show(expected)}</td>
      <td><b class="${ok?'radio-pass':'radio-fail'}">${ok?'通过':'改改'}</b></td></tr>`}
  })
  const pass=rows.filter(row=>row.ok).length
  return {ok:pass===rows.length,art:`<table class="radio-tests">
    <caption>给下一班的规则 · 通过 ${pass} / ${rows.length}</caption>
    <thead><tr><th scope="col">开场 → 收摊</th><th scope="col">照做</th><th scope="col">应得</th><th scope="col">核对</th></tr></thead>
    <tbody>${rows.map(row=>row.line).join('')}</tbody></table>`}
}
function shortNews({uncertain,withdrawn,omit}){
  const lines=['昨天游园会，星星章一共盖了 '+total+' 次。']
  if(!omit)lines.push(withdrawn?'〔引语已撤回，请删去这一行〕':quote)
  lines.push(uncertain?'〔补盖点待核，先别念〕':notice(1))
  const evidence='表 C · '+end+' − '+start+' ＝ '+total+' 次　'+(uncertain?'B 待核':'通知 B')+
    (omit?'':withdrawn?'　采访已撤回':'　R 12:00–12:04 · 匿名代读')
  return slip('主持人的短稿',lines.join('<br>'),'<span class="ag-tag">编辑留底　'+evidence+'</span>')
}
// 规则的试题紧跟规则，短稿紧挨决定。窄屏不用来回滚动找变化。
const choice=(field,label,active=true)=>`<button type="button" data-radio="${field}" value="${active}">${label}</button>`
const finale={
  title:'交稿，还是再等一等？',
  intro:'“下回记住，减六！”小满把这句话写在值班本上。阿禾拿来一张只试盖过三次的新表。你能帮忙改好这条规则，再坐到值班老师的位置，决定手里的稿子能不能交吗？',
  figure:`<div class="ag-lab radio-desk"><div class="ag-board">
    <div class="ag-head"><strong>交给下一班</strong><small>离线模拟</small></div>
    <p>先交一条经得起换题的规则，再审短稿。三张试表都没清零，问号表示漏记。</p>
    <div class="ag-controls">
      <fieldset><legend>这回多算了试盖，下次怎么办</legend>
        ${choice('useStart','每回都减 6',false)}${choice('useStart','按开场数扣，缺数就停')}
      </fieldset>
      <div class="radio-results"></div>
      <div>起初，改址单 B 已核实，同学也同意匿名代读。临交稿又有变化，怎么办？</div>
      <fieldset><legend>临时变化 · 可多选，再点一次撤回</legend>
        ${choice('uncertain','改址单待核')}${choice('withdrawn','同学撤回同意')}
      </fieldset>
      <fieldset><legend>采访这句</legend>
        ${choice('omit','保留代读',false)}${choice('omit','去掉引语')}
      </fieldset>
      <div class="ag-display"></div>
      <fieldset><legend>你来当值班老师 · 仅模拟</legend>
        <button type="button" class="radio-pause">暂停</button>
        <button type="button" class="radio-accept">同意交这版</button>
      </fieldset>
    </div>
    <div class="ag-foot"><p role="status"></p><button type="button" class="ag-reset">重来</button></div>
  </div></div>
    <details class="radio-card ag-lab ag-maker">
      <summary>带走一张广播任务卡</summary>
      <div class="ag-slip"><b>只用通知和计数表的示例</b><div>${sample}</div></div>
      <button type="button" class="ag-keep">把示例追加到本节笔记</button>
      <p role="status">可在下方笔记里改成自己的任务。请用虚构材料。</p>
    </details>`,
  mount(root){
    const initial={useStart:false,uncertain:false,withdrawn:false,omit:false}
    const buttons=root.querySelectorAll('[data-radio]')
    const status=root.querySelector('.ag-foot [role="status"]')
    let current=initial
    function render(decision){
      const {useStart,uncertain,withdrawn,omit}=current
      const result=trial(useStart)
      const stop=uncertain?'地点还没核实。请值班老师确认 B 单，别退回旧地点。':
        withdrawn&&!omit?'同学已撤回同意。去掉引语再通读，或先暂停。':
        !result.ok?'规则没过新题。下次试盖的次数可能变，请再选一条。':''
      buttons.forEach(b=>b.setAttribute('aria-pressed',current[b.dataset.radio]===(b.value==='true')))
      root.querySelector('.radio-results').innerHTML=result.art
      root.querySelector('.ag-display').innerHTML=shortNews(current)
      status.textContent=decision==='pause'?'老师决定暂停。'+(stop||'还可以找搭档试读。'):
        decision==='accept'?(stop?'退回修改。'+stop:'老师同意交这版。只做了标记，没有发送。换个条件要重新决定。'):
        stop||'材料和规则已核。读一遍短稿，再替值班老师做决定。'
    }
    buttons.forEach(b=>{b.onclick=()=>{
      const field=b.dataset.radio
      const value=field==='uncertain'||field==='withdrawn'?!current[field]:b.value==='true'
      if(value===current[field])return
      current={...current,[field]:value}
      render()
    }})
    root.querySelector('.radio-pause').onclick=()=>render('pause')
    root.querySelector('.radio-accept').onclick=()=>render('accept')
    root.querySelector('.ag-reset').onclick=()=>{current=initial;render()}
    render()
    const note=root.closest('article').querySelector('#note')
    const message=root.querySelector('.radio-card [role="status"]')
    root.querySelector('.ag-keep').onclick=()=>{
      if(('\n\n'+note.value+'\n\n').includes('\n\n'+sample+'\n\n')){
        message.textContent='这张示例已在笔记里，没有重复添加。'
        return
      }
      note.value+=(note.value?'\n\n':'')+sample
      note.dispatchEvent(new Event('input',{bubbles:true}))
      message.textContent='已追加示例。'+root.closest('article').querySelector('#hint').textContent+'。'
    }
  },
  caption:'换规则看第二、三行。试着同意交稿，再让受访者撤回同意，看看还能不能交。每次改选都要重新决定。模拟不会录音或发送。只有主动追加才写入固定样卡，重来不会清掉笔记。',
  sections:[
    ['把退回理由读给下一班','小满把“减六”划掉，补写“开场时试盖的数还在表上”。阿禾照着这句话改了做法。先看有没有清零，没清零就拿收摊数减开场数。起点没记或中途清零，先停下找记录。下回试盖三次或一次也没试，照样知道从哪儿查。'],
    ['让规则碰上一道新题','一张纸上写“开场 3，收摊 20，没有清零”，背面先写好“应得 17 次”。这就是一条<strong>测试用例</strong>。再拿一张遮住开场数字，背面写“应暂停追问”。一条规则能算出数，还要看它能不能在该留白时留白。'],
    ['能删的和不能缺的','采访让人记住那声咔嗒。受访者不愿用了，就把引语拿掉，再读一遍，补盖通知仍然完整。要是待查的是集合地点，拿掉它，听众会去哪里？这次值班老师宁可晚交，也要先问到确切地点。'],
    ['把最后一遍读给听众','阿禾背过身去，扮演昨天没盖到章的同学。小满只念短稿，把单号和算式压在手心里。阿禾听完复述“周五下午四点一刻，图书馆门厅”。老师再对着 B 单检查。就算三张试表全过了，也替不了这一次试读。'],
    ['交出一张下回能用的卡','展开上方的广播任务卡，追加到笔记。这份示例省去了采访，保留两张能独立核对的材料。把星星章换成图书角的借书次数试试。若你拿到的是每天各借几次的记录，应该把各天相加。看一眼表头，再决定要不要沿用今天的减法。']
  ],
  plate:plate('删去这一句，听众还找得到吗？',svg('采访撤回可以删去引语，重新读稿。补盖点未核就要暂停，问清地点。两条路最终都要老师决定。',
    [['引语撤回','删去引语','重读通知'],['地点待核','暂停交稿','问值班老师']].map(([what,doIt,next],i)=>{
      const y=7+55*i
      return box(4,y,87,41,i?pink:lilac)+txt(47,y+26,what,14)+arrow(94,y+21,14)+
        box(111,y,87,41,gold)+txt(154,y+26,doIt,14)+arrow(201,y+21,14)+
        box(218,y,98,41,i?paper:mint)+txt(267,y+26,next,14)
    }).join('')+txt(160,130,'修改后，老师再看眼前这一版。'),140),
    '用手挡住引语，再挡住地点。两次都少一句，影响却不同。换成专门报道同学心愿的节目，删去引语后还剩下什么？'),
  task:'把样卡追加到笔记，改成一条图书角短讯。写清表上的数表示“累计”还是“当天”，给下一班出一道有答案的题和一道该停的题。到“我的笔记”导出，再请同伴照卡试一遍。',
  quiz:quiz('上次点数多算了两辆展示车。下次有人建议“总数都减二”。哪条检查最能发现问题？',['拿上次的表原样算两遍','换成含一辆展示车的记录，先写好应扣一辆，另试展示数缺失时能否暂停','只确认总数比二大'],1,'同一份旧表上，两种办法都能答对。改变展示车数量，再拿掉这一栏，才能分别检验规则会不会照搬旧数、会不会在缺证据时停下。'),
  sources:[assurance,children,...refs('eval','agent')],
  terms:[['测试用例','Test case','用来检验做法的一组具体条件、操作和预期结果。结果也可以是停下来追问。']]
}

window.addChapter({
  key:'radio',topic:'agents',part:'实战篇',title:'星星邮筒上广播',desc:'把一段口述编成午间短讯',
  color:'#bcece9',art,lessons:[interview,materials,desk,audit,clip,finale]
})
})()
