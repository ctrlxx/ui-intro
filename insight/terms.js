// 每个概念只登记一次。词条地址与课文章号分开，别名、情境词和用例都可检索。
(() => {
const fields = {
  game: {name:'游戏设计', color:'#ffeda6'},
  ux: {name:'用户体验', color:'#bcf0db'},
  interaction: {name:'交互设计', color:'#d9d4ff'},
  logic: {name:'计算机科学与逻辑', color:'#ffcdb7'}
}
const fighting = term => ['Infil · The Fighting Game Glossary / '+term, 'https://glossary.infil.net/?t='+term.replaceAll(' ','+')]
const nng = (title,path) => ['NN/g · '+title, 'https://www.nngroup.com/articles/'+path+'/']
const apg = (title,path) => ['W3C · '+title+' Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/'+path+'/']
const java = (title,path) => ['Java Tutorials · '+title, 'https://docs.oracle.com/javase/tutorial/essential/concurrency/'+path+'.html']
const array = method => ['MDN · Array.prototype.'+method+'()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/'+method]
const refs = {
  swr:['RFC 5861 · HTTP Cache-Control Extensions for Stale Content','https://www.rfc-editor.org/rfc/rfc5861.html#section-3'],
  omission:['HdrHistogram · Correcting for Coordinated Omission','https://github.com/HdrHistogram/HdrHistogram/blob/master/README.md'],
  anticipation:["Adobe · 12 Principles of Animation", "https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html"],
  zoom:["Bederson & Hollan · Pad++ (CHI 1995)", "https://chi1995.acm.org/proceedings/shortppr/bbb_bdy.htm"],
  pressure:["Reactive Streams · JVM Specification", "https://github.com/reactive-streams/reactive-streams-jvm#specification"],
  goodput:["Amazon Builders’ Library · Using load shedding to avoid overload", "https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/"],
  hysteresis:["Texas Instruments · Schmitt Trigger Hysteresis", "https://www.ti.com/document-viewer/lit/html/SCEA046B/GUID-0E90A9D8-1C65-464E-B995-05F8EA13EC9F"],
  affordance:["Don Norman · Affordances and Design", "https://jnd.org/affordances-and-design/"],

  jump:["Game Maker’s Toolkit · Platformer Toolkit / Behind the Code", 'https://gmtk.itch.io/platformer-toolkit/devlog/395523/behind-the-code'],
  stop:fighting('Hitstop'), stun:fighting('Hit Stun'), attack:fighting('Hitbox'), target:fighting('Hurtbox'),
  start:fighting('Startup'), active:fighting('Active'), recovery:fighting('Recovery'), invincible:fighting('Strike Invincible'),
  iframe:['Aleksandr Hovhannisyan · How to Create Invulnerability Frames in Unity','https://dev.to/aleksandrhovhannisyan/invincibility-frames-in-unity-how-to-make-a-player-flash-when-taking-damage-4nkm'],
  impact:['80 Level · Learn How to Add Accents to Your Animations with Impact Frames','https://80.lv/articles/learn-how-to-add-accents-to-your-animations-with-impact-frames'],
  speed:['MDN · Perceived performance','https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/Perceived_performance'],
  latency:['Huang 等 · ShuffleDog: Characterizing and Adapting User-Perceived Latency of Android Apps','https://xumengwei.github.io/files/TMC-ShuffleDog.pdf'],
  response:nng('Response Times: The 3 Important Limits','response-times-3-important-limits'),
  react:['React · useOptimistic','https://react.dev/reference/react/useOptimistic'],
  updates:['Redux Toolkit · Manual Cache Updates','https://redux-toolkit.js.org/rtk-query/usage/manual-cache-updates'],
  degrade:['MDN · Graceful degradation','https://developer.mozilla.org/en-US/docs/Glossary/Graceful_degradation'],
  enhance:['MDN · Progressive enhancement','https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement'],
  skeleton:nng('Skeleton Screens 101','skeleton-screens'),
  shift:['web.dev · Cumulative Layout Shift (CLS)','https://web.dev/articles/cls'],
  empty:['Carbon Design System · Empty states','https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states'],
  heuristics:nng('10 Usability Heuristics for User Interface Design','ten-usability-heuristics'),
  status:['W3C · Understanding Status Messages','https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'],
  errors:nng('10 Design Guidelines for Reporting Errors in Forms','errors-forms-design-guidelines'),
  disclosure:nng('Progressive Disclosure','progressive-disclosure'),
  scent:nng('Information Scent: How Users Decide Where to Go Next','information-scent'),
  forage:['IxDF · Information Foraging Theory','https://ixdf.org/literature/book/the-glossary-of-human-computer-interaction/information-foraging-theory'],
  sign:['Don Norman · Signifiers, not affordances','https://jnd.org/signifiers-not-affordances/'],
  crumbs:nng('Breadcrumbs: 11 Design Guidelines for Desktop and Mobile','breadcrumbs'),
  facets:nng('Filters vs. Facets: Definitions','filters-vs-facets'),
  tabs:apg('Tabs','tabs'), accordion:apg('Accordion','accordion'), dialog:apg('Dialog (Modal)','dialog-modal'),
  focus:['W3C · Understanding Focus Order','https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html'],
  combo:apg('Combobox','combobox'),
  validation:['Baymard Institute · Usability Testing of Inline Form Validation','https://baymard.com/research-articles/inline-form-validation'],
  temporal:['Learn TLA+ · Temporal Properties','https://learntla.com/core/temporal-logic.html'],
  live:['Owicki & Lamport · Proving Liveness Properties of Concurrent Programs','https://lamport.azurewebsites.net/pubs/liveness.pdf'],
  locks:['James Aspnes · Notes on Theory of Distributed Systems / Mutual exclusion','https://www.cs.yale.edu/homes/aspnes/classes/4650/notes.pdf#page=185'],
  deadlock:java('Deadlock','deadlock'), starvation:java('Starvation and Livelock','starvelive'),
  race:['Cornell University · Race condition','https://www.cs.cornell.edu/courses/JavaAndDS/files/raceCondition.pdf'],
  interference:java('Thread Interference','interfere'),
  linear:['Herlihy & Wing · Linearizability: A Correctness Condition for Concurrent Objects','https://cs.brown.edu/people/mph/HerlihyW90/p463-herlihy.pdf'],
  realTime:['Jepsen · Linearizability','https://jepsen.io/consistency/models/linearizable'],
  order:['Lamport · How to Make a Multiprocessor Computer That Correctly Executes Multiprocess Programs','https://lamport.azurewebsites.net/pubs/multi.pdf'],
  sequential:['Jepsen · Sequential Consistency','https://jepsen.io/consistency/models/sequential'],
  emptySet:['SUNY Geneseo · Math 239 / Quantifiers, Part 2 · Vacuous Truth','https://tildesites.geneseo.edu/~baldwin/math239/spring2018/02-slash-09-more-quantifiers.php'],
  every:array('every'), some:array('some')
}

const groups = {
game: [
  {
    id:'coyote-time', zh:'土狼时间', en:'Coyote Time', aliases:['离地宽容时间','郊狼时间'],
    question:'跑出了平台，按晚了还能跳吗？',
    meaning:'刚跑出平台边缘，游戏把起跳资格再留一小会儿。只要这次机会还没用掉，晚按也能跳。',
    example:'小蓝书跑过断桥，离地 60 毫秒才按跳。若留了 100 毫秒的宽限，它就能蹬出去。主动起跳后再按一次，已经没有这次机会了。',
    note:'晚按时保留的是起跳资格。快落地时跳早了，要暂存那次按键，去看「输入缓冲」。',
    request:'走出平台后不超过 100 毫秒仍可跳。起跳即消耗资格，落地才恢复。',
    connect:'用「边界测试」检查第 100 毫秒能否跳', lesson:'14-1',
    keys:'跳晚 跳晚了 离地后起跳 悬崖 容错 平台跳跃 跳跃太难', lab:'jump', see:['input-buffering','variable-jump-height'], refs:['jump']
  },
  {
    id:'input-buffering', zh:'输入缓冲', en:'Input Buffering', aliases:['预输入','Input Buffer'],
    question:'还差一点落地，跳键按早了怎么办？',
    meaning:'暂时保存一个现在还不能执行的指令。如果角色在有效期内恢复了行动条件，就执行一次，过期就丢掉。',
    example:'小蓝书还在下落，小满提前 60 毫秒按了跳。游戏把这次输入记了 100 毫秒，所以它一碰到地面就又跳了起来。',
    note:'这次保留的是按键。窗口太长，玩家早已改了主意，角色却可能自己跳起来。连按时还得约定保留哪一次。',
    request:'只记录最近一次按下跳键的时刻，落地时距按下不超过 100 毫秒就跳一次。用过或超时立即清除。Add a 100 ms input buffer so early jump presses are not lost.',
    connect:'用「边界测试」找出按键刚好失效的那一刻', lesson:'14-1',
    keys:'跳早 跳早了 落地前起跳 连跳 跳跃缓冲 Jump Buffer', lab:'jump', see:['coyote-time','recovery-frames'], refs:['jump']
  },
  {
    id:'variable-jump-height', zh:'可变跳跃高度', en:'Variable Jump Height', aliases:['长短跳'],
    question:'同一个按键，怎么跳过小坑和高墙？',
    meaning:'一次起跳能有不同的高度。常见做法是上升时松开按键就削弱上冲的速度，让玩家用按住的时长控制跳多高。',
    example:'小蓝书从同一块砖起跳。轻点一下，它从低矮的雨棚下穿过。一直按住，它升得更高，能碰到上面的星星。',
    note:'到了最高点才松手，已经无法降低这次跳跃的最高点。要单独检查开始跳的时机和跳起来以后的高度。',
    request:'起跳速度保持相同。上升时第一次松开跳键，把剩余向上速度减半。再次按下不补高度，下落速度也不受松键影响。',
    connect:'试试「控制变量」，只改变松手时刻', lesson:'6-4',
    keys:'轻点 长按 按住跳 小跳 大跳 松手', lab:'height', see:['input-buffering','coyote-time'], refs:['jump']
  },
  {
    id:'hitstop', zh:'顿帧', en:'Hitstop', aliases:['打击停顿','Hit Stop'],
    question:'明明打中了，为什么要停一下？',
    meaning:'命中那一瞬，让有关角色的动作短暂停在接触姿势。眼睛有时间看清打在哪里，接下来的弹开也更有分量。',
    example:'拳套碰到铃铛。原本下一格铃就会摆开，现在拳套和铃多停两格，背景里的云照走。挥空时没有这一下停顿。',
    note:'顿帧改的是时间。画面照常前进也能插入一张夸张的冲击帧。挨打后暂时不能行动还要看受击硬直。',
    request:'只在拳套首次命中铃铛时，暂停双方动作 2 个逻辑帧。期间继续采集按键，不重复计分，挥空不暂停。',
    connect:'看看「动效」怎样用节奏告诉人发生了什么', lesson:'2-6',
    keys:'打击感 卡一下 打中 暂停 命中停顿 定格 轻飘飘', lab:'impact', see:['impact-frame','hitstun'], refs:['stop','impact']
  },
  {
    id:'impact-frame', zh:'冲击帧', en:'Impact Frame', aliases:['爆发帧','Impact Frames'],
    question:'只换一张画，碰撞就更醒目了？',
    meaning:'在撞击等关键瞬间，用一帧或少数几帧特别画法强调力量和方向。可以简化轮廓，或让线条汇到碰撞点。',
    example:'小满给拳套碰铃的那格添了星形折线，其他格子保持原画。把画排成一行，光看那一格就能找到碰撞点。',
    note:'这里用的是动画里的说法。它描述这格怎么画。只画重音也可以不加时长，不需要让整屏明暗交替。',
    request:'在碰铃的第一格，用局部星芒和轮廓强调接触点，下一格恢复原画。保持总格数，禁用全屏闪白和反复明暗切换。',
    connect:'从「选择性注意」看星芒把目光引向哪里', lesson:'7-1',
    keys:'打击感 命中特效 关键画面 闪白 碰撞 动画 暴击 不够震撼', lab:'impact', see:['hitstop','active-frames'], refs:['impact','stop']
  },
  {
    id:'hitstun', zh:'受击硬直', en:'Hitstun', aliases:['受创硬直','Hit Stun'],
    question:'画面已经动了，挨打的一方怎么还躲不开？',
    meaning:'受到攻击后，角色要花一段时间从受击反应中恢复。在这期间，可做的动作受到限制。',
    example:'铃铛机器人挨了一拳。停顿结束后它还向后晃了几格，小满按移动键也没法让它走开。等它重新站稳，移动才生效。',
    note:'看谁在等。受击硬直限制挨打的一方，收招限制出手的一方。还要确认游戏有没有允许提前脱身的特殊动作。',
    request:'双方顿帧结束后，铃铛机器人进入 4 帧受击硬直，期间不能移动或出拳。第 5 帧恢复操作。',
    connect:'把能动和不能动分成两种「状态」', lesson:'3-4',
    keys:'被打 僵直 无法行动 连击', lab:'impact', see:['hitstop','recovery-frames'], refs:['stun','stop']
  },
  {
    id:'hitbox', zh:'攻击判定框', en:'Hitbox', aliases:['攻击框','Hit Box'],
    question:'拳套的光效扫过铃铛，也算打中吗？',
    meaning:'在这里，攻击判定框指招式能打到对方的区域。它可以跟着拳套移动，也可以由几个形状拼成。',
    example:'拳套前端有一枚小框。光效碰到铃，两个判定框还隔着一道缝。再往前一步，攻击框才碰到铃身的受击框。',
    note:'不同团队也会把各类碰撞范围统称为 hitbox。讨论命中前，先约定哪块能打人、哪块会挨打，以及何时生效。',
    request:'只在出拳的有效帧给拳套前端开启攻击框，光效不参与判定。调试视图标出攻击框和受击框的重叠处。',
    connect:'对照「点击热区」，比较看得见和能碰到的范围', lesson:'4-1',
    keys:'判定范围 碰撞框 攻击范围 打不中', lab:'boxes', see:['hurtbox','active-frames'], refs:['attack','target']
  },
  {
    id:'hurtbox', zh:'受击判定框', en:'Hurtbox', aliases:['受击框','Hurt Box'],
    question:'擦到了铃顶的小环，为什么没掉分？',
    meaning:'角色身上可以被攻击碰到的区域叫受击判定框。站立、蹲下、伸手时，这片区域可以随姿势变化。',
    example:'铃铛机器人蹲下后，受击框随铃身降低。拳套只擦过铃顶装饰用的小环，铃身没有受击。',
    note:'攻击框和受击框有重叠，说明位置对上了。还要查无敌状态、招式种类等规则，才能决定是否结算。',
    request:'受击框包住铃身，不含铃顶小环。蹲下的同一帧降低上边界，单独擦过小环不扣分。',
    connect:'看看「点击热区」为什么可以比图标大', lesson:'4-1',
    keys:'碰撞 受伤范围 擦边 蹲下', lab:'boxes', see:['hitbox','invincibility-frames'], refs:['target','attack']
  },
  {
    id:'invincibility-frames', zh:'无敌帧', en:'Invincibility Frames', aliases:['i-frames','Invulnerability Frames'],
    question:'明明碰到了，翻滚时怎么没受伤？',
    meaning:'角色在指定的几帧里免受某些攻击。判断时要对照动作进度和攻击类别。',
    example:'翻滚刚开始还会挨打。到中间那几格，即使拳套和铃身的框重叠，普通拳也不扣分。结束后，保护随之消失。',
    note:'有的保护只挡打击，仍可能被抓住。受击后短暂无敌也能防止同一处障碍立刻重复扣分。',
    request:'翻滚从第 1 帧起算，只在第 3 到第 5 帧免疫普通拳，抓取仍生效。分别检查第 2、3、5、6 帧。',
    connect:'做一次「边界测试」，看翻滚哪一帧会受伤', lesson:'14-1',
    keys:'闪避 翻滚 免伤 无敌时间', lab:'dodge', see:['hurtbox','hitstun'], refs:['iframe','invincible']
  },
  {
    id:'startup-frames', zh:'启动帧', en:'Startup Frames', aliases:['前摇','发生帧'],
    question:'按下出拳到第一次能打中，隔了几格？',
    meaning:'从招式开始到首次有攻击判定之前，有一段准备动作。讨论出手快慢时，常按游戏推进的一格一格来数。',
    example:'小蓝书先把拳套往回拉两格，第 3 格才够得着铃铛。若两边同时按键，先出现有效判定的一招可能先碰到对方。',
    note:'有的帧表把第一个有效帧也计入启动帧。写清「第 3 帧首次能打中」，比单说「启动 2 帧」容易核对。',
    request:'把接受出拳指令的那格记为第 1 帧。第 1、2 帧只蓄力，第 3 帧首次开启攻击判定。',
    connect:'用「时间戳」标出开始出拳和第一次碰铃的时刻', lesson:'9-1',
    keys:'起手 出手速度 蓄力 帧表', lab:'frames', see:['active-frames','response-time'], refs:['start','active']
  },
  {
    id:'active-frames', zh:'有效帧', en:'Active Frames', aliases:['生效帧','持续帧'],
    question:'同一拳，早走进来和晚走进来都能被打中吗？',
    meaning:'招式具备攻击判定的那些格子叫有效帧。在这段时间里，目标进入攻击范围就有可能被击中。',
    example:'第 3、4 帧拳套能碰响铃铛。铃铛到第 4 帧才靠近，也有机会响。第 5 帧虽然还看得到拳套，判定已经关了。',
    note:'有两格机会不等于要结算两次伤害。多段攻击还要标出每一段的起止，以及同一目标能被击中几次。',
    request:'第 3、4 帧开启攻击框。任一帧首次碰到同一个铃铛就计 1 分，两帧都重叠也只计 1 分。',
    connect:'同一个目标只计一次，试试按标记「去重」', lesson:'14-4',
    keys:'出拳 第几帧 有效时间 命中判定', lab:'frames', see:['startup-frames','hitbox'], refs:['active','attack']
  },
  {
    id:'recovery-frames', zh:'收招帧', en:'Recovery Frames', aliases:['后摇','收招硬直'],
    question:'一拳打空，为什么不能马上转身？',
    meaning:'攻击判定结束后，出招者还要把动作收完，才能恢复通常的操作。这一段占用的时间按帧计数。',
    example:'第 4 帧刚打完，第 5 到第 7 帧小蓝书在收拳。铃铛机器人趁机绕到身后，第 8 帧小蓝书才转得过来。',
    note:'某些招式允许用特定动作取消后摇。比较风险时，先说清是挥空、命中还是被挡住，以及能不能取消。',
    request:'普通拳挥空后，第 5 到第 7 帧不能转身、走动或再次出拳，第 8 帧起恢复这三种操作。',
    connect:'对照「动效」，看收尾动作怎样交代结果', lesson:'2-6',
    keys:'打空 挥空 取消 后摇时间', lab:'frames', see:['active-frames','hitstun'], refs:['recovery','stun']
  },
  {
    "id": "anticipation",
    "zh": "预备动作",
    "en": "Anticipation",
    "aliases": [
      "预期动作",
      "蓄力姿态"
    ],
    "question": "为什么小蓝书跳之前先蹲一下？",
    "meaning": "主动作之前的姿态变化，让人提前看出下一步要发生什么。起跳前短暂下蹲，便是一个预备动作。",
    "example": "两只小蓝书在同一时刻跳向同样高度，左边跳前没变化，右边先压低身体。逐帧对比，右边的主动作更容易预判。",
    "note": "预备动作不是命中后停顿的顿帧。游戏里还要区分动作的可读性与操作延迟，不能为了一段动效任意延迟输入响应。",
    "request": "增加简短的起跳预备姿态，保持两版起跳时机与高度一致。Add a short anticipation pose before the jump without delaying input response.",
    "connect": "用「动效」看姿态怎样预告下一步",
    "lesson": "2-6",
    "keys": "起跳前 下蹲 蓄力 动画预告 跳跃力量感",
    "lab": "anticipation",
    "see": [
      "startup-frames",
      "hitstop"
    ],
    "refs": [
      "anticipation"
    ]
  },
  {
    "id": "squash-and-stretch",
    "zh": "挤压与拉伸",
    "en": "Squash and Stretch",
    "aliases": [
      "压扁拉伸"
    ],
    "question": "同一个球落地，为什么右边看起来更有弹性？",
    "meaning": "用形状的收扁与拉长表现重量、速度或弹性。球接触地面时变扁，快速移动时沿运动方向拉长，使动作更容易读懂。",
    "example": "两只球的下缘走同一条路线、落地时刻也相同；左边始终是圆，右边下落时拉长、接触地面时变扁，再回到原状。试逐帧看差别。",
    "note": "变形不是让球忽大忽小。常保持体积大致不变；本图是二维面积等比示意，不是物理软体仿真。刚硬物体不宜过度变形。",
    "request": "球落地时压扁、反弹时拉长，保留大致体积，不改轨迹或时间。Add squash and stretch to the bounce while preserving the ball’s volume.",
    "connect": "用「动效」观察形状变化如何讲述动作",
    "lesson": "2-6",
    "keys": "弹跳 软弹性 挤压 变形 动画重量感 果冻",
    "lab": "squashStretch",
    "see": [
      "anticipation",
      "impact-frame"
    ],
    "refs": [
      "anticipation"
    ]
  }
],
ux: [
  {
    id:'perceived-latency', zh:'感知延迟', en:'Perceived Latency', aliases:['主观延迟'],
    question:'同样等两秒，为什么有一次像卡住了？',
    meaning:'点下按钮后，你觉得自己等了多久？这段主观感受到的等待就是感知延迟。先说清等的是第一声回音，还是整件事办完。',
    example:'小满按「查书」。一版两秒后才有变化，另一版先显示「正在查找《星图》」，两秒后同时出结果。她在第一版又按了一次，怕刚才没按上。',
    note:'先给回音可能减轻不确定感。要知道读者觉得哪版更快，得问他们。用秒表只能量出实际经过的时间。',
    request:'查书后立即标明正在查哪本书。两版都用同样的等候时间，分别询问读者何时觉得按键生效，并记录重复点击次数。',
    connect:'体验一下，按下后立刻给「反馈」有什么差别', lesson:'3-3',
    keys:'加载慢 等待 卡住了 体感 首次反馈 觉得慢 感觉很慢 感觉慢', lab:'latency', see:['response-time','skeleton-screen'], refs:['speed','latency','response']
  },
  {
    id:'optimistic-ui', zh:'乐观式界面', en:'Optimistic UI', aliases:['乐观更新','Optimistic Update'],
    question:'点了收藏，星星先亮，保存失败怎么办？',
    meaning:'结果还没回来，界面先按可能成功的样子变化。收到回执后再核对，若明确失败，就撤回这次临时变化并告诉读者。',
    example:'《星图》旁的空星变成实星，旁边写着「同步中」。书站拒绝了这次收藏，星星恢复空心，原来收藏的其他书都还在。',
    note:'适合容易撤回、代价低的操作。连续修改要认清每次请求，旧失败不能覆盖新成功。只遇到超时，先查实际结果。',
    request:'点收藏立即点亮星标并标记待同步。明确失败时只回滚这次改动，说明原因并提供重试。若有新操作，先核对最新状态。',
    connect:'分清还在提交、已经成功和明确失败三种「状态」', lesson:'3-4',
    keys:'收藏回滚 收藏失败 收藏撤回 点赞 回滚 先显示 后同步 点赞要等', lab:'save', see:['pessimistic-update','error-recovery'], refs:['react','updates']
  },
  {
    id:'graceful-degradation', zh:'优雅降级', en:'Graceful Degradation',
    question:'地图打不开，还能找到取书柜吗？',
    meaning:'从完整体验出发，想清某项能力不可用时要保住什么。少了增强功能，读者仍有办法完成核心任务。',
    example:'图书馆平常在互动地图上标出柜号。旧浏览器画不了这张图，页面改用楼层、房间号和文字路线，取书码也留在原处。',
    note:'只弹出「地图加载失败」还没给人路走。取书码和地址要能独立取得，否则地图和文字可能一起失效。',
    request:'互动地图不受支持或加载失败时，保留取书码、柜号和文字路线，提供单独的「重试地图」按钮。',
    connect:'断网后，哪些「状态」还得告诉读者？', lesson:'3-4',
    keys:'降级 地图加载失败 弱网 断网 兜底 回退 兼容 网络不好 网络差', lab:'fallback', see:['progressive-enhancement','error-recovery'], refs:['degrade','enhance']
  },
  {
    id:'progressive-enhancement', zh:'渐进增强', en:'Progressive Enhancement', aliases:['渐进式增强'],
    question:'怎样让旧手机也能先查到地址？',
    meaning:'先做一条尽可能多人都走得通的基本路径，再给有相应能力的设备加上更丰富的操作。',
    example:'取书页先送来写着楼层、房间和柜号的普通网页。确认浏览器能画互动地图后，再加上缩放和定位。地图晚来，文字仍能先读。',
    note:'优雅降级先考虑完整版如何退一步，渐进增强先考虑基础版怎么成立。两条思路可以得到相似的页面，也可以一起用。',
    request:'第一份 HTML 就带有柜号、地址和文字路线。禁用脚本仍能读，检测到地图能力后才加「查看地图」。',
    connect:'从「无障碍」出发，试试不用鼠标能否办成', lesson:'3-5',
    keys:'低配 老浏览器 禁用脚本 无 JavaScript 基础版', lab:'fallback', see:['graceful-degradation','progressive-disclosure'], refs:['enhance','degrade']
  },
  {
    id:'response-time', zh:'响应时间', en:'Response Time',
    question:'从按下查书到看到结果，秒表该按几次？',
    meaning:'选定一个动作的起点和一个能观察的响应，再量出两者相隔多久。不同终点量到的数值可能相差很大。',
    example:'从按键算起，100 毫秒出现「正在查找」，2 秒后第一条书目可以点。若要改进读者选书的速度，就不能只报前一个数。',
    note:'先约定量到首个反馈、首条可用结果，还是整页完成。服务器处理请求的用时也只是读者等待的一部分。',
    request:'分别记录从触发查书到首次可见反馈、到首本书可点的毫秒数。标出网络和缓存条件，失败单独统计。',
    connect:'做「A/B 测试」前，先选好计时终点', lesson:'6-5',
    keys:'耗时 性能 等了多久 实际延迟 首次响应 毫秒', lab:'latency', see:['perceived-latency','visibility-of-system-status'], refs:['response','speed']
  },
  {
    id:'pessimistic-update', zh:'悲观更新', en:'Pessimistic Update', aliases:['Pessimistic UI'],
    question:'最后一个名额，可以先显示抢到了吗？',
    meaning:'先发出请求，等负责这件事的系统确认后，才把界面里的正式结果改掉。等待期间仍可以告诉读者已经收到操作。',
    example:'两个同学都想预约最后一本《星图》。书站确认前，两人的页面都写「预约中」。只有收到成功回执的那一位看到了取书码。',
    note:'先等确认能减少把临时状态当成结果的机会。能否防住一书两借，仍取决于书站如何处理同时到达的请求。',
    request:'提交预约后显示「预约中」并避免重复提交。收到成功回执才展示取书码，结果不明时按预约号查询。',
    connect:'「智能体」说借好了，为什么还要查回执？', lesson:'8-1',
    keys:'等确认后更新 预约名额 预约中 回执', lab:'save', see:['optimistic-ui','race-condition'], refs:['updates']
  },
  {
    id:'skeleton-screen', zh:'骨架屏', en:'Skeleton Screen', aliases:['骨架占位','Skeleton UI'],
    question:'书还没查完，灰色短条在等什么？',
    meaning:'用接近真实页面的轮廓占住还在加载的区域。读者先看出哪里将出现图片、标题和文字，内容到了再替换。',
    example:'查书页先露出封面方块和两行短条。第一本书到了，那一行就能打开，下面还没到的书继续保留轮廓。',
    note:'轮廓不代表已经查到几本书。等待很短就直接出结果。出错时要撤下占位，给出能试的下一步。',
    request:'仅在等待较久时给未加载的书目显示等宽占位，读屏只提示一次正在查找。成功或失败都移除对应占位。',
    connect:'对比「进度指示器」，能看出还要等多久吗？', lesson:'5-5',
    keys:'加载占位 灰条 白屏 加载动画 骨架图', lab:'results', see:['layout-shift','empty-state'], refs:['skeleton','status']
  },
  {
    id:'layout-shift', zh:'布局偏移', en:'Layout Shift', aliases:['布局移位'],
    question:'手指快落下时，借阅按钮怎么跑了？',
    meaning:'已经画出来的东西在页面上改变了起始位置，就可能发生布局偏移。读者没预料到的移动尤其容易打乱操作。',
    example:'借阅按钮原本在书名下方。封面迟到，突然挤进书名和按钮之间，把按钮推了下去。预先给封面留出位置就能避免这次移动。',
    note:'一次偏移和网页指标 CLS 有区别。CLS 还要按影响范围、移动距离和时间窗口等规则汇总意外偏移。',
    request:'根据封面宽高比先留位置。分别模拟图片迟到与失败，检查借阅按钮在图片出现前后的顶部位置是否相同。',
    connect:'用「响应式布局」给不同宽度的图片留位置', lesson:'2-4',
    keys:'页面跳动 错点 误触 图片占位 CLS 累积布局偏移', lab:'results', see:['skeleton-screen','error-prevention'], refs:['shift']
  },
  {
    id:'empty-state', zh:'空状态', en:'Empty State',
    question:'书架空空的，是没收藏，还是没查出来？',
    meaning:'当前区域没有内容可展示时，页面要说明为什么空，以及读者接下来可以做什么。',
    example:'新书架写「还没有收藏，去选本书」。选了「只看可借」后书架变空，提示就换成「没有符合条件的书，清除筛选」。',
    note:'请求还没回来时，书的数量未知。查询失败也不能据此宣布有 0 本。空状态里的按钮应当对准真正的原因。',
    request:'成功返回零条后区分首次使用和筛选无结果，分别给出去找书或清除筛选。加载中与失败使用独立提示。',
    connect:'对照查书的三种「状态」，零结果和失败怎么分？', lesson:'3-4',
    keys:'空列表 空白页 没有结果 搜不到 没数据', lab:'results', see:['skeleton-screen','faceted-navigation'], refs:['empty']
  },
  {
    id:'visibility-of-system-status', zh:'系统状态可见性', en:'Visibility of System Status', aliases:['系统状态可视性'],
    question:'按下续借之后，书站办到哪一步了？',
    meaning:'系统要在合适的时候把正在做什么、有什么结果说清楚，让人知道该等、该走还是该采取行动。',
    example:'小满依次读到「已提交，等书站确认」和「续借成功，周五归还」。如果第二步没消息，原位置出现「尚未确认，查询进度」。',
    note:'一个不停旋转的圈只能说明还在忙。没有可靠进度时，用阶段和下一步代替编造的百分比。',
    request:'续借区分别显示待确认、已续借及失败原因。状态变化时保持键盘焦点，并让读屏能读到结果。',
    connect:'从「反馈」看，按下之后怎样知道系统收到了？', lesson:'3-3',
    keys:'进度 反馈 提示 正在提交 结果未知', lab:'results', see:['response-time','error-recovery'], refs:['heuristics','status']
  },
  {
    id:'error-prevention', zh:'错误预防', en:'Error Prevention', aliases:['防错设计'],
    question:'怎么让人少选一次闭馆日？',
    meaning:'在操作发生之前减少出错机会。能提前排除的选项先排除，容易造成损失的决定给人机会再核对。',
    example:'周二闭馆。预约日历上的周二写着「闭馆」，不能选。用键盘输入周二的日期也会收到解释和最近的可选日期。',
    note:'置灰却不解释，会把一次误选变成另一个谜。页面上做过预防，提交时还要核对规则是否有变化。',
    request:'把闭馆日标为不可预约，并显示原因。手输日期和提交前都核对开放日，日期无效时保留其他已填信息。',
    connect:'看看「事前确认」能拦住哪一类错误', lesson:'5-3',
    keys:'防呆 禁用 误操作 防止出错 表单', lab:'dates', see:['inline-validation','error-recovery'], refs:['heuristics','errors']
  },
  {
    id:'error-recovery', zh:'错误恢复', en:'Error Recovery', aliases:['出错恢复'],
    question:'预约没成功，刚填的内容还在吗？',
    meaning:'出错后，帮助人认出哪一步出了问题，保住已经完成的部分，并从合适的位置继续。',
    example:'预约到最后才发现柜子已满。页面保留姓名和日期，标出需要换的柜子，还列出同楼层可用的两个柜子。',
    note:'明确失败可以改完重试。只知道网络超时，原请求却可能已经成功。这时先查记录，避免重复办理。',
    request:'柜满时保留已填内容，让读者改选后重试。若提交超时，先按原预约号查结果，确认未生效再允许重交。',
    connect:'重试前认识「幂等」，避免同一件事办两遍', lesson:'11-6',
    keys:'出错重试 异常恢复 表单丢失 回滚 超时', lab:'dates', see:['error-prevention','optimistic-ui'], refs:['heuristics','errors']
  },
  {
    "id": "stale-while-revalidate",
    "zh": "陈旧内容后台再验证",
    "en": "Stale-While-Revalidate",
    "aliases": [
      "SWR",
      "先旧后验"
    ],
    "question": "图书列表过期了，应该白屏等三秒吗？",
    "meaning": "HTTP 缓存的一种策略：在允许的陈旧时间窗内，缓存可以先把已过期的版本返回，并在后台尝试再验证。之后的请求可以获得重新验证后的内容。",
    "example": "图书馆公告缓存 10 秒，可额外陈旧 5 秒。第 12 秒访问时可立即拿到旧公告，后台验证花 3 秒，后续请求才读取更新的版本；不允许陈旧返回时，这次访问就要等验证。",
    "note": "这不是把当前页面自动更新的承诺，也不是无限期使用旧数据。支付金额、交易状态等不适合随便容忍陈旧；超出允许窗口时本模型等待验证。实际 304 也可能使同一版本恢复新鲜，无须更换。",
    "request": "为可容忍短时旧数据的公告启用 max-age=10, stale-while-revalidate=5；测量首次返回和后台验证完成时间。Serve a bounded stale response while revalidating in the background.",
    "connect": "用「时效性」判断材料可否暂时沿用",
    "lesson": "15-2",
    "keys": "缓存过期 后台刷新 先展示旧数据 HTTP Cache-Control 列表加载",
    "lab": "staleRevalidate",
    "see": [
      "perceived-latency",
      "graceful-degradation"
    ],
    "refs": [
      "swr"
    ]
  }
],
interaction: [
  {
    id:'progressive-disclosure', zh:'渐进式披露', en:'Progressive Disclosure', aliases:['渐进披露','渐进式呈现'],
    question:'打印一张票，十几个选项都要先看吗？',
    meaning:'把最常用、最需要先知道的内容放在眼前。低频或复杂的选项，留一个明确的入口，让需要的人再打开。',
    example:'天文馆的打票机先让小满选份数和纸张。要帮同学印大字票时，她展开「字号与页边距」，才看到字号选择。',
    note:'收起选项能省空间，也可能让人找不到。会改变费用、资格或关键结果的信息应在做决定之前就能看见。',
    request:'首屏保留份数、纸张和总价。把字号和页边距放在同名展开项内，收起后仍显示已选字号。',
    connect:'把「筛选」条件分成常用和偶尔用两组', lesson:'5-1',
    keys:'隐藏选项 收起高级设置 高级选项 按需展开 更多设置 选项太多', lab:'disclose', see:['information-scent','accordion'], refs:['disclosure']
  },
  {
    id:'information-scent', zh:'信息气味', en:'Information Scent', aliases:['信息线索'],
    question:'想改字号，只看到「更多」，敢确定入口在这里吗？',
    meaning:'还没点开时，人会根据入口的文字、周围内容和过去经验，猜里面有没有自己要的东西。线索越贴近这次目标，越值得点进去找。',
    example:'两个入口背后都是同一张设置页。小满要印大字票，看见「字号与页边距」就有依据。只写「更多」，她得打开才知道。',
    note:'渐进式披露决定哪些选项先收起。信息气味讲的是读者能否从外面的线索判断该去哪儿找。大箭头能引人注意，却未必说明去哪里。',
    request:'将「更多」改成「字号与页边距」。请没见过页面的同学找大字票，只记录第一次点哪里和他们预期看到什么。',
    connect:'用「树测试」检验入口名字能否带对路', lesson:'3-2',
    keys:'找入口 找不到入口 链接命名 导航文案 路标 藏在哪 点哪里', lab:'disclose', see:['progressive-disclosure','information-foraging-theory'], refs:['scent','disclosure']
  },
  {
    id:'information-foraging-theory', zh:'信息觅食理论', en:'Information Foraging Theory', aliases:['信息觅食','信息搜寻理论'],
    question:'再翻一页，还是换个地方找？',
    meaning:'人会估量继续寻找可能得到多少有用信息，又要花多少时间和力气。这套理论用这种取舍来解释人为什么留下、换路或停止。',
    example:'小满想知道今晚能不能观星。公告页前几条都是旧闻，她转到标着「今晚场次与天气」的日历。若公告顶部先列今日变更，她也许会留下。',
    note:'入口线索影响对下一步的预期。判断一整条查找路线，还要看站内翻找、换页和重新定位的代价。',
    request:'在场次页集中放日期、天气和停场通知。请同学查今晚是否开场，记录翻了几页、在哪里换入口以及最后答得对不对。',
    connect:'换一条「检索」线索，看看结果值不值得点开', lesson:'11-3',
    keys:'信息觅食论 搜寻成本 找资料 搜索路径 放弃', lab:'find', see:['information-scent','faceted-navigation'], refs:['forage','scent']
  },
  {
    id:'signifier', zh:'意符', en:'Signifier', aliases:['示意符','指示符'],
    question:'怎么知道这张票还能左右翻？',
    meaning:'能被人察觉、提示哪里可以操作或该怎么做的线索叫意符。它可以是一行字、一条折痕，或是把手的形状。',
    example:'大字票的预览图可以左右拖。边缘加上一小截露出的下一张票和「左右翻看」，小满才发现后面还有一页。',
    note:'能不能拖，是操作本身。看不看得出能拖，是线索的事。提示可以拖，还得给不方便拖动的人提供按钮。',
    request:'票样超过一页时，露出下一张的边缘并标注「左右翻看」。同时提供上页、下页按钮，到末页就收起下一张的提示。',
    connect:'对比「可供性」，能做什么和从哪看出来？', lesson:'3-3',
    keys:'操作提示 可点击 拖动暗示 可供性 把手', lab:'find', see:['information-scent','focus-order','affordance'], refs:['sign','scent']
  },
  {
    id:'breadcrumbs', zh:'面包屑导航', en:'Breadcrumbs', aliases:['面包屑','Breadcrumb Navigation'],
    question:'从同学发来的链接进站，怎么找到其他展厅？',
    meaning:'按网站的层级，从上到下列出当前页所属的位置。点上一级名称，能回到更大的分类。',
    example:'同学发来月球厅的直链。页顶有「天文馆 › 展厅 › 月球厅」。小满点「展厅」，就能去看排在旁边的火星厅。',
    note:'这里表示页面属于谁。浏览器的返回键沿着刚才走过的路，可能直接回到同学发消息的地方。',
    request:'月球厅标题上方列出天文馆、展厅、月球厅。前两项可点，最后一项标为当前位置。从直链打开也显示同一层级。',
    connect:'看看「导航」怎样告诉人身在何处', lesson:'3-2',
    keys:'路径 导航层级 回上一级 返回上一级 当前位置', lab:'find', see:['information-scent','tabs'], refs:['crumbs']
  },
  {
    id:'faceted-navigation', zh:'分面导航', en:'Faceted Navigation', aliases:['多维筛选','Faceted Search'],
    question:'能同时找「周六」「室内」「适合儿童」的活动吗？',
    meaning:'把同一批东西按多个属性分成几组可选条件。读者可以从任一属性入手，再把其他条件叠上去缩小范围。',
    example:'小满先选周六，再选室内和儿童场，只剩星球剧场。她取消室内，露天望远镜体验又回到列表，日期没变。',
    note:'要让人看得出哪些条件正在起作用。不同组之间要求同时满足，同组能否多选、怎样合并，也得说清。',
    request:'按日期、场地和年龄分组筛选，跨组取交集。显示已选条件与结果数，允许单独取消一项，零结果时也能改选。',
    connect:'组合两个「筛选」条件，结果还剩多少？', lesson:'5-1',
    keys:'组合筛选 多条件筛选 分类 过滤 交集', lab:'find', see:['empty-state','information-foraging-theory'], refs:['facets']
  },
  {
    id:'tabs', zh:'选项卡', en:'Tabs', aliases:['页签','标签页'],
    question:'怎么在展览简介和场次表之间来回看？',
    meaning:'把并列的一组内容放在同一块地方，用一排名称切换。选中哪一项，就显示它对应的面板。',
    example:'「介绍」里有星球剧场的照片，「场次」里有开演时间。小满来回切换，剧场名字和选项卡都留在原位。',
    note:'一次只看一个面板，需要同时对照两份信息时就不合适了。若切换要等网络，可以先用方向键移动焦点，再按回车确定。',
    request:'并列「介绍」与「场次」，标明当前选项。左右键移动焦点，回车或空格切换面板，切回时保留已选日期。',
    connect:'对比「标签栏」，切换的是栏目还是页内内容？', lesson:'4-1',
    keys:'切换标签 tab 页签 选中 面板', lab:'panels', see:['accordion','focus-order'], refs:['tabs']
  },
  {
    id:'accordion', zh:'手风琴', en:'Accordion', aliases:['折叠面板','手风琴菜单'],
    question:'能只展开我想看的两条须知吗？',
    meaning:'一列标题各自控制下面的一段内容。点标题可以显示或收起对应段落，有的设计允许同时打开好几段。',
    example:'参观须知有「入馆」「寄存」「离馆」。小满展开前两项，一边看入馆时间，一边查书包应该存在哪里。',
    note:'手风琴是一种控件。渐进式披露是安排信息的办法，也能用单独页面来做。如果每一段都必须读，逐项展开反而费力。',
    request:'须知各段标题可用回车或空格展开，读屏能知道开合状态。允许多项同时展开，收起这一项不影响其他项。',
    connect:'把能反复使用的问答段落做成「组件」', lesson:'4-5',
    keys:'折叠 展开 合拢 常见问题 FAQ', lab:'panels', see:['tabs','progressive-disclosure'], refs:['accordion','disclosure']
  },
  {
    id:'modal-dialog', zh:'模态对话框', en:'Modal Dialog', aliases:['模态框','模态弹窗'],
    question:'为什么弹窗开着，后面的座位不能点？',
    meaning:'弹出一段需要先处理的对话时，页面其他部分暂时不能操作，直到人作出选择或退出。',
    example:'小满按下「放弃座位」，确认框里列着座位号和取消按钮。她按 Esc 关掉对话框，座位仍保留，焦点回到原按钮。',
    note:'会中断当前任务的控件要少用。普通的「已保存」回音通常用一条状态消息就够了。',
    request:'放弃座位前打开带座位号的确认框，初始焦点放在「保留座位」。Tab 留在框内，Esc 取消后焦点回到发起按钮。',
    connect:'看看什么时候需要打断操作，做「事前确认」', lesson:'5-3',
    keys:'弹窗 焦点管理 背景不可点 确认框 Esc', lab:'panels', see:['focus-order','error-prevention'], refs:['dialog']
  },
  {
    id:'focus-order', zh:'焦点顺序', en:'Focus Order', aliases:['键盘焦点顺序','Tab Order'],
    question:'按 Tab 怎么先跳到提交，再跳回日期？',
    meaning:'用键盘逐项走过可操作内容时，焦点会按一定顺序移动。这条路线要能让人理解内容、完成操作。',
    example:'小满用键盘订票。焦点依次落在日期、场次和提交上。窄屏把两列排成一列后，操作顺序也应当仍然说得通。',
    note:'视觉顺序可能有多种合理读法。先用普通文档顺序组织内容，再用 Tab 和 Shift + Tab 正走、倒走各试一遍。',
    request:'桌面和手机宽度下都按日期、场次、提交的顺序遍历，反向可走回。收起的设置不接收焦点，当前焦点有清晰外框。',
    connect:'跟着「键盘焦点」走一遍预约流程', lesson:'3-5',
    keys:'Tab键 键盘导航 跳焦 焦点乱跳 无障碍', lab:'panels', see:['modal-dialog','tabs'], refs:['focus','dialog']
  },
  {
    id:'autocomplete', zh:'自动补全', en:'Autocomplete', aliases:['自动完成','搜索建议'],
    question:'只记得「月」字，能找到月球厅吗？',
    meaning:'随着输入逐步给出可能要填的完整内容。人可以从候选里选，也能在允许自由输入时继续自己写。',
    example:'小满输入「月」，候选里出现月球厅和月相课。她按向下键预览，再按 Esc 收起，框里还留着她输入的字。',
    note:'候选可能猜错。输入已经变成「月相」时，晚到的「月」的旧结果不能把新建议盖掉。',
    request:'按当前输入列出展厅建议，方向键选择，回车确认，Esc 关闭并保留原文。忽略过期查询的返回值。',
    connect:'先确定「搜索范围」，再列出候选项', lesson:'5-2',
    keys:'联想输入 下拉建议 搜索框 补齐 候选', lab:'fields', see:['race-condition','inline-validation'], refs:['combo']
  },
  {
    id:'inline-validation', zh:'行内校验', en:'Inline Validation', aliases:['就地验证','行内验证'],
    question:'编号少一位，要等整张表交上去才知道吗？',
    meaning:'人填表时就在对应栏位旁核对输入，并告诉他哪里需要改。什么时候检查，取决于这项内容什么时候才算填完。',
    example:'入馆编号有四位。小满才写第一位时不打扰她。离开输入框还只有三位，旁边才提示「还差 1 位」。补齐后提示消失。',
    note:'四位数字只说明格式合适。编号是否真的存在、是否已经用过，还需书站或场馆确认。',
    request:'编号失焦时检查是否为 4 位数字，错误说明与输入框关联。更正后撤下提示，提交时再核验编号是否有效。',
    connect:'从输入框的「状态」看，哪里要改，哪里能保留？', lesson:'3-4',
    keys:'表单校验 输入框报错 即时验证 格式检查', lab:'fields', see:['error-prevention','error-recovery'], refs:['errors','validation']
  },
  {
    "id": "affordance",
    "zh": "可供性",
    "en": "Affordance",
    "question": "有把手的门一定能打开吗？",
    "meaning": "某个物体和使用者之间真实存在的行动可能性。例如一扇没锁的门让人打开，而看见的把手和文字只是帮助判断怎么操作的线索。",
    "example": "两扇门的打开能力最初相同。一扇有提示，一扇没提示。锁住右门后，把手依然可见，但门不再能打开。",
    "note": "意符（signifier）是可见线索，可供性是实际的行动可能性；它也取决于使用者的能力。不要用按钮外观代替功能。",
    "request": "核对实际能做的动作以及提示是否清楚；锁住的门不能打开。Make the action discoverable with a clearer signifier.",
    "connect": "回到「可供性」课文，区分能力与线索",
    "lesson": "3-3",
    "keys": "门把手 看起来能按 能否打开 操作可能性",
    "lab": "affordance",
    "see": [
      "signifier",
      "information-scent"
    ],
    "refs": [
      "affordance",
      "sign"
    ]
  },
  {
    "id": "semantic-zoom",
    "zh": "语义缩放",
    "en": "Semantic Zoom",
    "question": "放大看板，为什么不该只是字变大？",
    "meaning": "同一批信息随观察尺度变换表达方式：远看概况，中间看各服务，近看每个场景的结果和证据。普通缩放只改变大小。",
    "example": "八个演练有五个通过、两个失败、一个未知。语义缩放时从总览到两组服务，再看到缺证据的场景。数据和时间范围始终相同。",
    "note": "未知不是失败，也不是通过；合成演练数据不是生产 SLO。放大字体不能自动增加信息，语义缩放也不等同于普通页面钻取。",
    "request": "放大总览时切换到服务和场景证据。Add semantic zoom so the dashboard reveals scenario-level evidence as I zoom in.",
    "connect": "用「响应式布局」比较视野改变后的表达",
    "lesson": "2-4",
    "keys": "地图缩放 放大看板 缩放层级 场景证据 信息层级",
    "lab": "semanticZoom",
    "see": [
      "progressive-disclosure",
      "faceted-navigation"
    ],
    "refs": [
      "zoom"
    ]
  }
],
logic: [
  {
    id:'liveness', zh:'活性', en:'Liveness',
    question:'一张借书申请一直在排队，算办妥了吗？',
    meaning:'一类要求系统最终取得某种进展的性质。比如每张已受理的申请，最终都要收到成功或拒绝的答复。',
    example:'书站每分钟都显示「处理中」，却永远不答复小满。即使一本书都没借错，也违反了这条活性要求。明确拒绝反而算给了答复。',
    note:'先写明前提，比如服务最终恢复、待办能得到处理机会。只看有限时间的等待，无法证明它会永远等下去。限定几秒内答复是更具体的要求。',
    request:'在服务最终恢复、每张待办都能轮到且单次处理会结束的前提下，每张已受理借单最终都要进入成功或拒绝状态。',
    connect:'检查「行动循环」里哪些步骤可能一直等不到结果', lesson:'8-2',
    keys:'最终响应 一直等待 永远排队 进展 最终完成 转圈 一直转圈', lab:'progress', see:['safety','deadlock-freedom'], refs:['temporal','live']
  },
  {
    id:'safety', zh:'安全性', en:'Safety', aliases:['安全性质'],
    question:'两个人都拿到了同一本书的有效借条，错在哪？',
    meaning:'在程序逻辑里，安全性要求规定的坏事始终不发生。一旦违反，可以拿出一段有限的执行记录指出哪里已经出错。',
    example:'书站规定同一册书同时最多有一张有效借条。两张借条哪怕只重叠一瞬，也留下了反例。事后收回一张，不能抹掉那次重叠。',
    note:'这里讨论程序行为。永远不借出任何书也能守住「不重复借」这一条，所以还要单独问申请最终有没有答复。',
    request:'按单册编号核对借条。任何时刻同一册的有效借条数都不得超过 1，两个窗口同时办理时也要满足。',
    connect:'给重复还书加上「幂等」规则，防止库存多加一次', lesson:'11-6',
    keys:'安全性与活性 活性与安全性 不变量 反例 坏事 重复借出', lab:'progress', see:['liveness','race-condition'], refs:['temporal','locks']
  },
  {
    id:'deadlock-freedom', zh:'无死锁性', en:'Deadlock Freedom', aliases:['无死锁'],
    question:'总有人能拿到锁，就能保证轮到我吗？',
    meaning:'想象一本登记簿，一次只能交给一个办事员。程序里的互斥锁就管这件事。假定持锁者最终放手、争锁的线程能继续运行，只要还有争用，就得有人最终拿到锁。',
    example:'两个窗口轮流拿到登记簿，第三个窗口一直被抢先。整队仍在往前走，所以「有人能拿到」可以成立，「小满也能拿到」却没保证。',
    note:'先说清语境。检查状态图里有没有彻底卡住的状态，与要求争锁时最终有人成功，强度可以不同。即使总有人成功，个别人仍可能饥饿。',
    request:'假定持锁者最终释放、参与争锁的线程持续获得运行机会。只要还有人争锁，最终至少有一个请求获得锁。另测每个请求能否轮到。',
    connect:'把「并行」工作画出来，看看谁能先推进', lesson:'11-5',
    keys:'无死锁 总体进展 争锁 互斥锁 个人保证 互相卡住 互相等待', lab:'queue', see:['deadlock','starvation'], refs:['locks','deadlock']
  },
  {
    id:'deadlock', zh:'死锁', en:'Deadlock',
    question:'一边拿着登记簿，一边拿着章，怎么都不动了？',
    meaning:'一组任务相互等着对方完成某个动作，谁也无法继续。常见情形是各自拿着资源不放，又在等别人手里的资源。',
    example:'甲锁住登记簿，要拿印章才能办完。乙锁住印章，要拿登记簿才能办完。双方都要办完才放手，也没有超时或外力解围。',
    note:'等待本身很正常。要查谁在等谁、谁能解除等待。这里两种资源都只能独占，统一取用顺序可以切断这条等待环。',
    request:'所有同时需要登记簿和印章的操作都先锁登记簿，再锁印章，结束后释放两把锁。测试两窗口同时启动的情况。',
    connect:'哪些「并行」步骤会互相等对方交出材料？', lesson:'11-5',
    keys:'互相等待 卡死 循环等待 互锁 两把锁 互相卡住', lab:'queue', see:['livelock','deadlock-freedom'], refs:['deadlock','locks']
  },
  {
    id:'livelock', zh:'活锁', en:'Livelock',
    question:'两个窗口不停礼让，为什么一张借单也没办好？',
    meaning:'任务一直在行动，也一直在回应彼此，却反复回到相似局面，目标始终没有进展。',
    example:'甲拿簿，乙拿章。两人发现对方也在办事，就同时放下，接着又同时拿回原来那件。若这个过程无限重复，谁也盖不成章。',
    note:'死锁里双方堵着等，活锁里双方忙着让。只数重试次数，看不出事情办成了几件。打破同步礼让后还要检查是否有人一直吃亏。',
    request:'两窗口同时退让时，按票号让较早的一方先取齐两件物品。重放同步重试的例子，检查完成借单数是否增加。',
    connect:'对照「停止条件」，看反复重试能不能停下来', lesson:'8-2',
    keys:'反复重试 一直重试 礼让 原地打转 忙而无果', lab:'queue', see:['deadlock','starvation'], refs:['starvation']
  },
  {
    id:'starvation', zh:'饥饿', en:'Starvation', aliases:['资源饥饿','线程饥饿'],
    question:'大家都办完走了，怎么只剩我的号一直没叫？',
    meaning:'某个任务需要的资源或运行机会长期被别人占走，导致它迟迟不能推进，甚至永远轮不到。',
    example:'书站永远先办加急单。只要加急单源源不断，小满的普通单就一直压在最下面。全站每小时却仍然办成很多单。',
    note:'看整队会漏掉一个人的等待。要跟踪每张单从受理到完成的经历。等了几轮是线索，能否无限被插队要再看规则。',
    request:'普通队列非空时，每办完 3 张加急单，就办最早的 1 张普通单。持续加入加急单，跟踪最早普通单能否完成。',
    connect:'如果加急单一直插队，谁用光了「运行预算」？', lesson:'9-5',
    keys:'插队 等不到 抢占 排队不公平 饿死', lab:'queue', see:['fairness','deadlock-freedom'], refs:['starvation','locks']
  },
  {
    id:'fairness', zh:'公平性', en:'Fairness', aliases:['调度公平性'],
    question:'窗口一直开着，和窗口偶尔打开，有什么区别？',
    meaning:'讨论系统能否前进时，公平性约束哪些可执行的动作不能永远被跳过。弱公平照顾一直可以做的动作，强公平还照顾反复有机会做的动作。',
    example:'取书窗口从某刻起一直空着，小满也一直等着。弱公平就能排除永远跳过她的情形。若窗口无限次短暂空出又被抢，单靠弱公平就不够。',
    note:'这里说的强公平要求机会出现无限多次时，动作不能从某刻起永远缺席。两种约定都没有规定等待的秒数或轮到的确切次序。',
    request:'把取书动作的调度前提写入模型。若它从某刻起持续可执行，最终要执行它。另查仅间歇可执行的情形是否需要强公平。',
    connect:'「并行」办事时，谁得到了继续工作的机会？', lesson:'11-5',
    keys:'强公平 弱公平 调度 偶尔可用 获得机会', lab:'queue', see:['starvation','liveness'], refs:['temporal']
  },
  {
    id:'linearizability', zh:'可线性化', en:'Linearizability', aliases:['线性一致性'],
    question:'写入已成功，后来读到旧值，能说得通吗？',
    meaning:'把每次操作想成在发起和返回之间的某一瞬间生效。所有操作要能排成同一条符合对象规则的顺序，先结束、后开始的两次操作不能颠倒。',
    example:'一块牌子起初写着 0，只有甲写一次 1。乙在甲写完后才发起读取，就必须读到 1。若两次操作有重叠，乙读到 0 或 1 都可能排出合法顺序。',
    note:'重叠只给排序留下选择。每个读数仍须符合整条顺序。仅有这一次读取时，读到 2 无论如何都说不通。',
    request:'记录同一块牌子每次读写的发起、返回和结果。初值为 0 且仅写一次 1 时，写成功返回后发起的读必须得到 1，重叠读逐条核对合法顺序。',
    connect:'画出「并行」时间线，先找出没有重叠的两次操作', lesson:'11-5',
    keys:'并发读写 读写时序 读旧值 实时顺序 线性化点 写后读 同一个座位 抢座 重复预订', lab:'order', see:['sequential-consistency','race-condition'], refs:['linear','realTime']
  },
  {
    id:'sequential-consistency', zh:'顺序一致性', en:'Sequential Consistency',
    question:'两台机器各自的先后顺序要怎么拼起来？',
    meaning:'所有操作的结果要能用同一个串行顺序解释，而且每个参与者自己的操作先后都要保留。不同参与者之间没有额外的实时时钟先后要求。',
    example:'牌子初值 0。甲只写 1，乙只读一次。即使乙在甲写完后才读，读到 0 仍能用「乙读、甲写」解释。换成甲自己写完再读，读 0 就不行了。',
    note:'两人各编一条互相矛盾的顺序也不行。若还要求跨机器保留一次操作结束后另一次才开始的先后，得看可线性化。',
    request:'找出一条所有人共用的操作顺序，保留每人自己的先后，并让每次读取等于此前最后一次写入的值。还没写过就用初值。',
    connect:'练习「版本控制」，把每个人见过的改动排成一条线', lesson:'15-3',
    keys:'全局顺序 一致性模型 旧值 多机 并发顺序', lab:'order', see:['linearizability','safety'], refs:['order','sequential']
  },
  {
    id:'race-condition', zh:'竞态条件', en:'Race Condition', aliases:['竞态','竞争条件'],
    question:'两次各加一，借书计数怎么只多了一？',
    meaning:'多个操作碰到一起时，如果结果依赖它们刚好怎样交错，有的交错会让结果出错，就要警惕竞态条件。',
    example:'计数是 5。甲和乙先后都读到 5，算出 6，又各写一次 6。明明办了两单，最后只加了一次。若甲写完乙才读，就会得到 7。',
    note:'即使单独一次读和一次写都符合可线性化，把读、加一、写回拆开，别的操作仍能插进来。要保护完整的更新。',
    request:'按单册用一次不可分割的加一操作更新借阅次数。用两个窗口同时从 5 开始办理两单，两次都成功后计数应为 7。',
    connect:'从「累计数」倒查，两笔借阅有没有少算一次？', lesson:'15-4',
    keys:'同时写 并发冲突 覆盖 丢失更新 读改写 重复点击', lab:'race', see:['linearizability','optimistic-ui'], refs:['race','interference']
  },
  {
    id:'vacuously-true', zh:'空真', en:'Vacuously True', aliases:['真空真','Vacuous Truth'],
    question:'名单是空的，为什么「人人通过」还返回 true？',
    meaning:'「所有人都通过」的反例是名单里有一个人没通过。名单为空，根本不可能有这样的反例，于是这句话为真。这就叫空真。它并没有说一定有人参加。',
    example:'空数组执行 [].every(x => x >= 60) 得到 true，检查函数一次也没运行。再看逻辑里的「如果小满交了卷，那么她签了名」。只有交卷却没签名才会推翻它。小满没交卷，前提为假，这个蕴含式也就空真了。',
    note:'若要同时保证有人参加，必须另查人数。示例假定名单是逐项填好的普通数组。JavaScript 的 every 会跳过稀疏数组的空位。',
    request:'先确认成绩数组已逐项填好。只有 scores.length > 0 且 scores.every(x => x >= 60) 时，才显示「全员通过」。空数组显示「尚无人参加」。The check is vacuously true because the selected test set is empty. Require non-empty coverage before accepting it.',
    connect:'没有可选项时，「全选」该怎么显示？', lesson:'4-3',
    keys:'空列表 every 空数组 全部通过 全称量词 全称量化 没有反例 空集 蕴含 显示成功 什么都没做', lab:'truth', see:['existential-quantification','empty-state'], refs:['emptySet','every']
  },
  {
    id:'existential-quantification', zh:'存在量化', en:'Existential Quantification', aliases:['存在量词','∃'],
    question:'要证明有人及格，拿出几张成绩单就够了？',
    meaning:'「至少有一位符合条件」只需要找到一个例子就能成立。没有任何成员时找不到这样的例子，结果为假。',
    example:'分数为 40、80 时，80 这一个例子就够了。用 JavaScript 的 scores.some(x => x >= 60) 会得到 true。若名单是空的，它会得到 false。',
    note:'有人及格不能推出人人及格。检查有没有人参加，只看实际参加人数即可，不要把「参加」和「及格」混在一起。',
    request:'在填完整的分数列表中，至少有一项达到 60 分才点亮「有人及格」。零人、全部不及格和一人及格分别验证。',
    connect:'用「边界测试」比较零个和一个符合条件的例子', lesson:'14-1',
    keys:'some 至少一个 有人通过 存在性 数组', lab:'truth', see:['vacuously-true','safety'], refs:['some','every','emptySet']
  },
  {
    "id": "backpressure",
    "zh": "背压",
    "en": "Backpressure",
    "aliases": [
      "反压"
    ],
    "question": "下游处理不过来，上游还要不断发吗？",
    "meaning": "消费能力有限时，把约束反馈给生产者，让它少发或暂缓发送。仅报告剩余容量或快速拒绝，不等于上游已经减速。",
    "example": "库存每轮只能处理三项，订单想发八项。无控制时队列最多十二项，塞满就拒绝；有额度控制时只发能进入队列的工作，其余暂缓产生。",
    "note": "模拟生产者可以暂停，实际外部请求未必能停。服务端还要保护并发和队列，调用方需执行反馈，跨多层传导并隔离不相关的业务。",
    "request": "消费者落后时按可用额度发，不无限堆积或重试。Propagate backpressure upstream when consumers fall behind.",
    "connect": "在「并行」任务中比较处理能力与等待",
    "lesson": "11-5",
    "keys": "队列堆积 消费跟不上 SDK RPC 跨服务 处理额度",
    "lab": "backpressure",
    "see": [
      "goodput",
      "starvation"
    ],
    "refs": [
      "pressure",
      "goodput"
    ]
  },
  {
    "id": "hysteresis",
    "zh": "滞回",
    "en": "Hysteresis",
    "aliases": [
      "迟滞",
      "滞环"
    ],
    "question": "温度一直在阈值附近，风扇为什么反复开关？",
    "meaning": "某个输入值的输出和系统此前的状态有关。打开与关闭采用不同阈值，便可避免在临界点反复切换。",
    "example": "两个风扇都从关闭开始，A 到 25℃开启、低于 25℃关闭；B 到 26℃开启、到 24℃关闭。在 25℃附近抖动时，B 可能保持原来状态。",
    "note": "滞回不是纯时间延迟。同样的 25℃，从 27℃下降时 B 开着，从 23℃升上来时 B 关着；阈值带过宽也可能令响应变慢。",
    "request": "设独立的扩容和缩容阈值，避免临界点抖动。Add hysteresis to prevent autoscaling from flapping near the threshold.",
    "connect": "用「边界测试」验证打开和关闭的两个阈值",
    "lesson": "14-1",
    "keys": "扩缩容抖动 告警恢复 温控 不同阈值",
    "lab": "hysteresis",
    "see": [
      "backpressure",
      "goodput"
    ],
    "refs": [
      "hysteresis"
    ]
  },
  {
    "id": "goodput",
    "zh": "有效吞吐量",
    "en": "Goodput",
    "aliases": [
      "有效吞吐"
    ],
    "question": "网关少发七百个请求，用户成功得更多了吗？",
    "meaning": "单位时间内正确完成且在用户可接受时限内的工作量。快速拒绝、错误响应、超时后才完成的操作不算用户有效完成。",
    "example": "每秒一千个订单，库存每秒只能完成三百个。只在库存拒绝时，一千个抵达；网关根据反馈只放三百个时，库存少收七百个，但两种情况下有效完成都为三百。",
    "note": "模型固定需求、无等待或重试且准入后按时完成。真实系统中的拒绝成本和排队可能影响有效吞吐；网络领域还常按净有效数据速率定义 goodput，需说明口径。",
    "request": "分别度量原始需求、下游调用和按时正确完成数量。When we moved rejection upstream, downstream attempts fell, but goodput stayed flat.",
    "connect": "用「累计数」核对请求和有效完成数量",
    "lesson": "15-4",
    "keys": "过载保护 QPS 压测 成功吞吐 拒绝前移 用户完成率",
    "lab": "goodput",
    "see": [
      "backpressure",
      "graceful-degradation"
    ],
    "refs": [
      "goodput"
    ]
  },
  {
    "id": "coordinated-omission",
    "zh": "协调遗漏",
    "en": "Coordinated Omission",
    "aliases": [
      "协同遗漏"
    ],
    "question": "服务卡住时，压测为什么反而少记录了慢请求？",
    "meaning": "当测量程序等待上一请求完成才继续发出下一请求时，系统越慢，原本应到达的请求越可能没被发送或记录。样本会偏向较快的一段，漏掉本应遭遇长等待的工作。",
    "example": "计划每 100 毫秒有一个新请求，共 10 个。服务暂停到 500 毫秒。等待前一请求返回的压测器少发了多个请求；定时到达的模拟则保留这段时间的需求，记录它们直到完成的延迟。",
    "note": "数据是简化的固定到达计划和暂停模型，不代表真实压测结果。封闭循环适合部分真实用户模型；若要模拟独立到达的负载，应按目标到达节奏测量，记录排队和未发出的需求。统计修正也要有合理预期间隔，不能凭空补齐任意数据。",
    "request": "同时记录计划到达、实际发送和完成时间，确认服务停顿时没有悄悄少采样。Check for coordinated omission when measuring latency under a fixed arrival schedule.",
    "connect": "用「采样」检查停顿期间哪些工作没被观察到",
    "lesson": "6-1",
    "keys": "压测 P99 尾延迟 请求不发 封闭环 开放环 采样偏差 卡顿",
    "lab": "coordinatedOmission",
    "see": [
      "goodput",
      "response-time",
      "backpressure"
    ],
    "refs": [
      "omission"
    ]
  }
]
}

const entries = Object.entries(groups).flatMap(([field,rows])=>rows.map((row,n)=>({field,n:n+1,aliases:[],...row})))
// 书的入口只需名称和互链。全文随搜索索引到达，断网版直接使用书稿。
window.insightIndex = entries.map(e=>[e.id,e.zh,e.en,e.aliases.join('、'),e.lesson,fields[e.field].name])
const text = Object.fromEntries(entries.map(e=>['insight/'+e.id,[e.keys,e.question,e.meaning,e.example,e.note,e.request,e.connect].join('\n')]))
window.insightBook = {fields,entries,refs,text}
})()
