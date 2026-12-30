// 星星面包房。相同的内容，换一个设计条件做观察。
(() => {
const nn = (title,path)=>['Nielsen Norman Group · '+title,'https://www.nngroup.com/articles/'+path+'/']
const wc = (title,path)=>['W3C · WCAG 2.2 '+title,'https://www.w3.org/WAI/WCAG22/Understanding/'+path+'.html']
const hierarchy=nn('视觉层级','visual-hierarchy-ux-definition')
const principles=nn('视觉设计的五项原则','principles-visual-design')
const context=nn('美观与可用性的关系','aesthetic-usability-effect')
const proximity=nn('接近原则','gestalt-proximity')
const baked=[
  '<path fill="#d58135" d="M22 60Q6 54 12 33T43 17Q70 0 84 23T79 55L76 79Q62 88 26 80Z"/><path fill="#ffdc91" d="M27 52Q9 45 24 31T46 28Q60 13 75 27T72 50L68 73Q47 79 31 72Z"/>',
  '<path fill="#ed9a35" d="M8 66Q-1 36 43 18Q82 6 94 61L83 71Q56 42 15 77Z"/><path fill="#ffc36c" d="M14 38Q21 43 29 66L42 57Q45 42 33 22Z"/><path fill="#fbb656" d="m62 21-7 36 16 5 11-28Z"/><path fill="#ffcd7a" d="M27 26Q47 8 71 22L61 59Q54 69 41 61Z"/>',
  '<circle cx="50" cy="49" r="40" fill="#db8b3d"/><path fill="#ffa7be" d="M12 50Q18 4 61 12Q83 17 88 44Q91 67 75 56Q68 73 60 60Q38 75 33 58Q11 67 12 50Z"/><circle cx="50" cy="47" r="11" fill="#fff5de"/><path d="m27 29 5 3m28-10 3 4m8 9 5 1M23 43v5" stroke-width="4"/>',
  '<path fill="#f5ad45" d="M10 55Q10 29 41 20T87 43Q98 81 47 81T10 55Z"/><path fill="none" d="M17 40Q30 44 49 20M34 52Q64 39 67 24M58 57Q79 42 77 32M23 30Q50 42 56 22M23 36Q55 56 84 38"/>'
]
const names=['牛奶吐司','黄油可颂','草莓甜圈','菠萝面包']
function bread(i=0){
  return `<svg viewBox="0 0 100 94" class="bun" aria-hidden="true"><g stroke="#241d19" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${baked[i]}${i===2?'':'<path d="M42 48v3m16-3v3m-11 4q3 4 6 0" fill="none"/>'}</g><path d="M87 6v13m-6-6h12M7 16v8m-4-4h8" stroke="#241d19" stroke-width="2.7" stroke-linecap="round"/></svg>`
}
const quiz=(q,options,answer,why)=>({q,options,answer,why})
const mini=(...words)=>'<span class="mini">'+words.map((v,i)=>`<span><small>0${i+1}</small>${v}</span>`).join('')+'</span>'
const box=(color,content,controls='')=>`<div class="lab" style="--sheet:${color}">${content}${controls}</div>`
const pills=(...names)=>`<div class="lv-pick">${names.map((n,i)=>`<button aria-pressed="${!i}">${n}</button>`).join('')}</div>`
const panel=(content,cls='')=>`<div class="lv-panel ${cls}">${content}</div>`
const slider=(name,min,max,value,step=1,unit='px')=>`<label class="lv-slide">${name}<input type="range" min="${min}" max="${max}" value="${value}" step="${step}" data-unit="${unit}"><output>${value}${unit}</output></label>`
const lv=(fn)=>(root)=>{
  const one=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)]
  const t=one('.lab'), range=all('.lv-slide input'),buttons=all('.lv-pick button')
  function draw(){
    const mode=Math.max(0,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'))
    t.dataset.mode=mode
    const values=range.map(el=>{el.nextElementSibling.textContent=el.value+el.dataset.unit;return Number(el.value)})
    fn?.({mode,values,one,all,t})
  }
  buttons.forEach(b=>b.onclick=()=>{buttons.forEach(n=>n.setAttribute('aria-pressed',n===b));draw()})
  range.forEach(el=>el.oninput=draw)
  draw()
}
window.book.eye=[
{
  title:'UI 和 UE，差在哪里？',
  intro:'欢迎来到星星面包房。你只有五分钟，想买一片刚出炉的吐司。下面有两台样子相同的点餐机，试着各下一次单。你更愿意用哪台？',
  figure:box('#ffeab5',pills('点餐机 A','点餐机 B')+panel(`
    <div class="lv-shop"><small>★　星星面包房</small><span>到店自取</span></div>
    <div class="lv-brow">${bread()}<div><b>牛奶吐司</b><p>单片　·　今日现烤</p></div><strong>¥ 6</strong></div>
    <button class="lv-buy">确认下单　¥ 6</button><div class="lv-msg" role="status"></div>`,'lv-order')),
  mount:lv(({one,mode})=>{
    const button=one('.lv-buy'), msg=one('.lv-msg')
    msg.textContent='模拟点餐，不会产生真实订单。'
    button.textContent='确认下单　¥ 6'
    button.onclick=()=>{
      if(button.dataset.reset==='1'){
        msg.textContent='可以再试一次。';button.textContent='确认下单　¥ 6';button.dataset.reset='0';return
      }
      msg.innerHTML=mode?'<b>下单成功！</b> 拿好取餐号，约 2 分钟后到右侧窗口取餐。':'操作已完成。'
      button.textContent=mode?'取餐号 A16　·　再试一次':'返回点餐页'
      button.dataset.reset='1'
    }
    button.dataset.reset='0'
  }),
  caption:'切换 A、B，在两台机器上分别点「确认下单」。两张菜单完全一样，差别藏在按下去以后。',
  sections:[
    ['看得见、碰得到的部分','在面包店，玻璃柜让你看见吐司，价签告诉你多少钱，夹子帮你拿。屏幕里也有一套这样的东西。产品照、价格、按钮，还有选中后的样子，都属于<strong>用户界面（UI）</strong>。它是你和机器打交道的地方。好的菜单要让人认得出卖什么，知道要付多少，也猜得到哪里可以点。'],
    ['从进店到吃上第一口','你进门想买吐司，点完单，等烘烤，拿到纸袋，走出店门。这一路做了什么、顺不顺、心里踏不踏实，合起来叫<strong>用户体验</strong>。英文是 User Experience，常缩写为 UX，中文语境里也会写 UE。界面是其中的一环。要是机器报了取餐号，柜台却从来不叫号，问题还在。'+mini('找到吐司','确认购买','等候叫号','取走面包')],
    ['两台机器，谁把故事讲完了？','A 说“操作已完成”，你可能会四处张望，甚至再下一次单。B 交代了结果、时间和地点，取餐号又把屏幕和真实的窗口接了起来。如果店员算不准出炉时间，就应该写“请留意叫号屏”，随意许诺两分钟会让人更着急。'],
    ['把一句“好看”拆开','先说你看见的细节，再说它改变了什么，最后说怎样知道自己猜得对。比如“取餐号又大又黑，我猜赶时间的人能很快找到它”。邀请第一次来的同学试着点单，别先教他。观察他能否直接走到窗口，记下他回头确认的地方。这就有了能拿来改设计的证据。']
  ],
  task:'挑一件刚用过的东西，比如饮水机。画出从想喝水到喝上水的四步。圈出你和机器接触的地方，给最不安心的一步补一句提醒。',
  quiz:quiz('有人点完单一直问“我该去哪儿拿？”先试哪个改动？',['把面包画得更诱人','在成功页写出取餐窗口和凭证','把所有按钮都改成蓝色'],1,'顾客已经买好了。此刻最需要的是取餐线索，问路次数能帮你判断改动有没有用。'),
  sources:[nn('用户体验的定义','definition-user-experience'),context]
},
{
  title:'第一眼看哪里？视觉层级',
  intro:'同一张取餐票，摄影师想让你记住店名，店员希望你听清自己的号码。轮到你取面包时，谁该站在舞台中央？',
  figure:box('#dfdbff',panel(`<div>★　星星面包房</div><span>请留意叫号</span><strong>A16</strong><div>右侧窗口　·　牛奶吐司 × 1</div>`,'lv-ticket'),pills('一样显眼','店名最大','号码最大')),
  mount:lv(),caption:'先试着眯起眼睛看三种票面。像色块一样最先跳出来的部分，就是这张票正在强调的内容。',
  sections:[
    ['给信息排队','读一本书，你会先翻封面，再找目录，最后才看小字。<strong>视觉层级</strong>就是用画面的差别，给眼睛建议一条阅读路线。它不会强迫所有人照同一顺序看。熟客可能直接找数字，第一次来的人还要找窗口。画图前，先把最重要的问题写在纸上。'],
    ['用差别拉开距离','一群穿白衣服的人里，深色上衣很醒目。一排大象里，一只小老鼠也会被发现。视觉对比来自周围环境。试给取餐号更大的面积、更粗的笔画，或只在它四周留出一圈空处。<strong>一次只改变一个条件</strong>，看它能否从其他字里跳出来。'],
    ['三层信息就能做一次实验','先把取餐票上所有字写成一样大，再按使用顺序分三组。第一层回答“叫到我了吗”，第二层回答“我去哪儿”，第三层用于核对。三层只是这张票的草图。如果顾客要报销，店名和日期也该容易找到。'+mini('A16','右侧窗口','订单明细')],
    ['强调也会互相抵消','如果给每行都加粗、变红、画边框，它们又一样显眼了。找两位没看过票的朋友，各看一种版式几秒钟，盖住后问“刚刚你看见了什么”。再请他们找指定号码，记录找错的位置。记得牢和找得快是两件事，这个小实验也只能提供线索。']
  ],
  task:'把相同的电影票画两遍。第一张给要进场的人，第二张给已经坐下、想知道何时散场的人。每张只能放大一条信息，写下你选它的理由。',
  quiz:quiz('所有信息都加了醒目的红底，为什么还是找不到重点？',['红色在任何时候都不适合','重点必须放在右上角','每条信息都一样突出，差别消失了'],2,'重点要靠周围的衬托。先给次要内容降一点音量，再检查重要信息是否好找。'),
  sources:[hierarchy,principles]
},
{
  title:'哪些是一家人？分组的秘密',
  intro:'三个面包，三张价签。小店员把价签挪了几步，顾客却开始拿着可颂问“这个也是六块吗？”帮他把面包和价格配成对。',
  figure:box('#cbefdf',panel(`<div class="lv-rack">${names.slice(0,3).map((n,i)=>`<div>${bread(i)}<b>${n}</b><span>¥ ${[6,12,8][i]}</span></div>`).join('')}</div>`),pills('价签错位','拉回原位','加上底板')),
  mount:lv(),caption:'从左到右切换。看一看每个价签和附近的面包，谁离谁更近？第三种方案还加了一条分组线索。',
  sections:[
    ['眼睛会自己打包','夜空里是散开的星星，人们却能看出一把勺子。我们常把零散的东西看作有关系的整体。研究人如何把它们组织起来的理论中，有一组很适合用来理解界面的规律，叫<strong>格式塔原则</strong>。试用手挡住底板，只留面包和价签，你会怎样配对？'],
    ['亲密性，谁靠近谁','距离近的东西容易被看成一组，这也叫接近原则。价签滑到两个面包之间，左右都有可能，读者得靠猜。同样，表单的“姓名”如果离上一格比下一格近，就可能被读成上一格的说明。让标签贴近它说明的内容，再把整组和邻居拉开。'],
    ['相似性，谁长得像谁','三个黄色小条都标着价格，即使分散在页面上，也容易被看成同一类。若把“刚出炉”也做得完全一样，顾客就得逐个读字才能分辨。把价格的样式留给价格，给库存状态配独立的文案和图形。相似的样子会让人期待相似的行为。'],
    ['线索打架时怎么办','把可颂和它的价格放在同一块底板内，等于画了一个共同区域。遇到东西很多、距离无法拉开的菜单，这招很有用。若每行字都加一块底板，边框又成了新的干扰。先试距离，再看要不要补边界。手机变窄、名称折行后也要再试一次。']
  ],
  task:'找一张购物清单，把商品和单价单独剪成纸条。先只用间距让别人配对，再用颜色提示同类，看看两种提示会在哪些地方打架。',
  quiz:quiz('收货地址和下一栏“电话”挤在一起，最好先试什么？',['给每个字加边框','让标签靠近自己的输入框，栏与栏之间多留空','把两栏设成同一个亮色'],1,'先让距离说清归属。如果小屏上仍难分辨，再给每组增加共同的背景或分隔线。'),
  sources:[proximity,principles]
},
{
  title:'看不见的线，对齐与平衡',
  intro:'面包房要贴一张价目表。你能一眼找到最贵的面包吗？打开参考线，就能看清排得整齐的菜单用到了哪些秘密轨道。',
  figure:box('#ffd9c2',panel(`<div class="lv-menu">${names.map((n,i)=>`<div style="--n:${[2,10,0,6][i]}%">${bread(i)}<b>${n}</b><span>¥${[6,12,8,9][i]}.00</span></div>`).join('')}</div>`),pills('随手摆','对齐','显示参考线')),
  mount:lv(),caption:'顺着最右边往下看，四个小数点有没有站在同一条线上？对齐可以把来回找变成顺着读。',
  sections:[
    ['给眼睛一条回家的路','每读完一行，眼睛就要找到下一行开头。左边缘整齐，起点比较好猜。菜单里图片宽度相同，名字就能从同一条线出发。价格另有一份工作，要让人比大小。金额都保留两位小数，再使用等宽数字靠右放，个位和十位就能对得上。'],
    ['认出三种不同的线','纸边离文字有一段距离，那条起跑线叫页边线。几张图片沿着相同的边摆放，用的是边缘对齐。大数字和小小的“元”站在一起，还可以对准文字脚下的基线。遇到大小不同的字，先试基线，再看字形是否显得一高一低。'],
    ['像跷跷板那样想','一块墨黑的巧克力和一大片淡淡的面包屑，哪边更抓眼？画面各处吸引视线的力量，常被叫作<strong>视觉重量</strong>。对称是容易掌握的平衡法。也可以让左边一行厚重的标题，和右边大一些、颜色浅一些的图互相照应。把整张图缩小，看看哪边像要掉下去。'],
    ['尺子量齐，眼睛再检查','一个播放三角形放进圆圈，按外框居中时，可能显得偏左，因为它左边的面积更多。可以向右挪一点点，再和原图交替看。这样的光学修正适合图形细节。不要把一整列价格逐行挪开，破坏原本有用的比较线。']
  ],
  task:'把这张价目表抄到横线纸上，增加一个长名字“海盐焦糖奶油卷”。让它换成两行，仍然能顺着右侧比较价格。',
  quiz:quiz('一列价格从 6.00 元到 128.00 元，要让人快速比大小，怎样排？',['小数位数一致，等宽数字靠右对齐','按每个价格的宽度居中','每一行用一种字体'],0,'位数不同时，统一小数位并对齐右边，能让相同的数位排成一列。'),
  sources:[principles,hierarchy]
},
{
  title:'给画面换口气，节奏与留白',
  intro:'如果一首歌从头到尾只有一个不停响的鼓点，你知道在哪儿换气吗？页面也需要停顿。拖动滑块，试着排出一张让人读得舒服的烘烤时间表。',
  figure:box('#d9e9fc',panel(`<div class="lv-time">${['上午','下午'].map((s,i)=>`<section><b>${s}出炉</b><span>${names[i*2]}<strong>${i?'13':'08'} : 00</strong></span><span>${names[i*2+1]}<strong>${i?'15':'09'} : 30</strong></span></section>`).join('')}</div>`),slider('组内间距',2,36,10,2)+slider('组间间距',2,64,10,2)),
  mount:lv(({t,values})=>{t.style.setProperty('--a',values[0]+'px');t.style.setProperty('--b',values[1]+'px')}),
  caption:'先把两种间距都设为 10，再让组内为 8、组间为 32。最后反过来。哪个标题看起来像是走错了队？',
  sections:[
    ['空着的地方也在说话','标题和第一行之间的空隙，告诉你它们是不是同一段。两个按钮间的距离，还影响手指会不会碰错。设计师把有意空出来的区域叫<strong>留白</strong>，也叫负空间。它可以是蓝天、桌面或一整片黄色，关键是这块地方能让旁边的内容被看清。'],
    ['重复产生节奏','上午和下午都用“标题、时间、时间”的顺序，读完第一组，就学会了读第二组。相同的空隙像拍子，较大的空隙像换一小节。若每组第二行忽而靠左、忽而靠右，读者每次都得重新认路。'+mini('短停顿','短停顿','长停顿')],
    ['给间距起名字','拿四个像素当一块积木，可以拼出 4、8、12、16、24、32。挑少数几个做小间距、行间隔、分组间隔和页面边距。这样下一张表也有熟悉的拍子。积木大小是你选的起点，换了字形或屏幕，仍要看实际结果。'],
    ['空隙太大也会讲错故事','如果一块屏幕只能看见“上午出炉”，时间要滑两次才出现，顾客可能以为还没公布。收银员连续查价时需要更多行同时可见，讲一个新品故事时则能放慢节奏。试试记录查两次时间要滚动几次、有没有看串组，再决定密度。']
  ],
  task:'在滑块下试出三套间距，分别给店员、路过的顾客和展示海报使用。写下每套想保留的内容，以及你愿意让出去的空间。',
  quiz:quiz('组间距比组内距还小，最容易发生什么？',['页面一定更高','文字自动对齐','下一组标题看起来像上一组的尾巴'],2,'短距离在暗示“我们属于一组”。先让组间停顿明显一些，再看空间够不够放下关键内容。'),
  sources:[proximity,hierarchy]
},
{
  title:'什么样的风格，才算合适？',
  intro:'还是同一间面包房。周末要邀请小朋友来烤面包，还要给师傅看当天的生产单。同一张插图、同一套大字，在两个地方都好用吗？',
  figure:box('#ffd9ea',pills('亲子活动海报','后厨生产单')+panel(`<div class="lv-party"><div><small>★　星星面包房</small><b>和吐司做朋友</b><p>周六 10:00　·　共 8 份</p></div>${bread()}</div>
    <div class="lv-print"><small>星星面包房　　　周六 · 亲子活动</small><b>10:00　出炉</b><p>牛奶吐司 <strong>8 份</strong></p><p>备料 <strong>09:00</strong></p></div>`,'lv-style')),
  mount:lv(),caption:'试着在两个版本里找时间和数量。画面中最有分量的东西，应该帮正在使用它的人完成任务。',
  sections:[
    ['先问三个问题','谁在看？在什么地方？接下来要做什么？这三句能帮你画出<strong>使用场景</strong>。孩子和家长在手机上逛活动，希望知道有没有趣、什么时候去。师傅手上有面粉，隔着半张桌子要看清哪一批先做、做几份。说出场景，才说得清风格好在哪里。'],
    ['挑三个能画出来的词','给活动选“温暖、好奇、轻松”。把温暖画成烤面包的金黄，把好奇画成吐司的眼睛，把轻松画成宽松的空隙。再把生产单的“准确、安静、迅速”画成排齐的数字、少量的颜色和突出的出炉时间。每一个形容词都能落到纸上，伙伴才知道怎样一起画。'],
    ['保留一条认得出的线索','两张图放在一起，还认得是同一家店吗？可以保留星星记号和店名，换掉不适合的装饰。到付款和退订时，尤其要保证金额、操作后果和退路清楚。风格可以变，熟悉的操作仍该让人猜得准。'],
    ['把喜欢和好用分开问','精美的画面可能让人先觉得好用，甚至暂时包容小麻烦。先请同学选一张想参加的海报，问他被什么吸引。再让他扮演师傅找出备料时间，观察他翻找的过程。<strong>吸引力和任务表现</strong>可以同时记录。你现在已经有两把评判的尺子了。']
  ],
  task:'把同一条“周六上午十点集合”分别画给露营社团和校车司机。保留一个共同图形，改变三处风格细节，并为每一处找到场景里的原因。',
  quiz:quiz('朋友说后厨生产单“不够活泼”，先怎么判断？',['直接加动画','带到实际距离看师傅能否读对时间和数量，再问喜好','把生产单换成活动海报'],1,'师傅的首要任务是看清安排。能让他准确开工，再考虑怎样让画面更亲切。'),
  sources:[context,nn('一致性与习惯','consistency-and-standards')]
}
]

const typePanel=panel(`<div class="lv-text"><b>清晨的第一炉</b><p>厨房刚刚亮灯，面团已经醒了。师傅把它轻轻拍扁，再卷起来，送进暖烘烘的烤箱。等到太阳爬上窗台，面包的香味就飘满整条小街。</p></div>`)
const hslContent=panel(`<div class="lv-color"></div><div class="lv-palette"></div><div class="lv-hsl"></div>`)
const contrastContent=panel(`<div class="lv-sample">今天还有 3 份吐司</div>
  <div class="lv-inks"><label>文字色<input type="color" value="#858585"></label><label>背景色<input type="color" value="#ffffff"></label></div>
  <div class="lv-grade" role="status"></div>`)
function luminance(hex){
  const v=hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(x=>x<=0.04045?x/12.92:((x+.055)/1.055)**2.4)
  return .2126*v[0]+.7152*v[1]+.0722*v[2]
}
const windows=panel(`<div class="lv-window"><div><i></i><i></i><i></i></div><div class="lv-loaves">${names.map((n,i)=>`<div>${bread(i)}${n}</div>`).join('')}</div></div><strong class="lv-count"></strong>`,'lv-grid')
const heart='<path d="M12 20 4 12Q-1 5 6 4Q10 3 12 7Q16 1 21 6Q24 10 12 20Z"/>'
const stash='<path d="M5 8v13h14V8M9 11h6M3 4h18v4H3z"/>'
const share='<path d="M8 9H4v12h16V9h-4M12 15V2m-4 4 4-4 4 4"/>'
const glyph=d=>`<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const imagePanel=panel(`<div class="lv-photo">${bread(2)}<div><b>草莓甜圈</b><p>星星面包房　·　烘焙手记</p></div></div><div class="lv-icons">${[heart,stash,share].map((d,i)=>`<span>${glyph(d)}<b>${['喜欢','存食谱','分享'][i]}</b></span>`).join('')}</div>`)
const motionPanel=panel(`<div class="lv-flight"><div class="lv-bun">${bread(1)}</div><div class="lv-cart">${glyph(stash)}<span>面包篮</span></div></div><p aria-live="polite"></p><button class="lv-buy">加入面包篮</button>`)
window.book.ui=[
{
  title:'排好一段字，读起来更轻松',
  intro:'面包师傅写了篇小故事。请把这段话大声念完，再调整字号、行高和字重。读到哪儿，你会不小心跳到下一行？',
  figure:box('#e2daff',typePanel,slider('字号',13,27,17)+slider('行高',1,2.5,1.7,.1,' 倍')+slider('字重',300,800,400,100,'')),
  mount:lv(({values:[size,height,weight],one})=>Object.assign(one('.lv-text p').style,{fontSize:size+'px',lineHeight:height,fontWeight:weight})),
  caption:'行高是每一行占的高度。字号 20 px、行高 1.5 倍，每行占 30 px。笔画粗细会受设备安装的字体影响。',
  sections:[
    ['认识排字的三把尺','字号决定字身的大小，同样的字号，换一种字体，汉字的笔画和占地也会有变化。字重描述笔画的粗细。行高像横线本两条线之间的距离。缩小行高，笔画多的“烘”“醒”容易挤到邻居，放得太大，一句话又像几段不相干的字。'],
    ['先照顾读得最久的那一层','试从正文 17 像素、1.7 倍行高起步。把最长的真实段落放进去，用平常的距离读完，再决定大小。标题可以试 26 像素、较粗，图注试 15 像素、正常粗细。<strong>这是一份试排样张</strong>，儿童读物、远处的站牌和桌边的电脑，需要各自测试。'+mini('标题 26','正文 17','图注 15')],
    ['一行走多远合适？','用手指跟读一行，走到最右边再回到左边。太长，眼睛容易找错下一行。太短，才读几个字就要拐弯。电脑上可以给文章设置最大宽度，手机上让句子自然换行。把中文、英文、数字和标点混在一起试，看看句号有没有孤零零跑到行首，长网址有没有挤破边界。'],
    ['把放大的权利留给读者','有些人会把字放大，或者增加段距。按钮固定高度时，两行字可能只露出一半。让容器随内容长高，给图标和文字保留间隙。WCAG 2.2 的文字间距要求讨论的是用户调整间距后能否保留信息和功能，不能把它当作所有网页的默认排版配方。']
  ],
  task:'在两种屏幕上读同一段话，记下字号、行高、平均每行字数和读串的地方。再把文字放大一倍，寻找先被挡住的内容。',
  quiz:quiz('同学把字放大后，按钮的第二行被切掉了，先试什么？',['禁止放大','缩短所有正文','让按钮随文字换行和长高'],2,'把容器让给内容。再用较长的文字和放大状态测试，确认整个按钮都能操作。'),
  sources:[['W3C · 中文排版需求','https://www.w3.org/TR/clreq/'],wc('文字间距','text-spacing'),wc('调整文字大小','resize-text')]
},
{
  title:'给颜色分工，做一套配色',
  intro:'给草莓甜圈调一张海报。颜色就像一盒彩笔，你得知道怎么换颜色、怎么变淡，还得想好哪一支用来写大标题。',
  figure:box('#ffe3eb',hslContent,slider('色相',0,359,345,1,'°')+slider('饱和度',0,100,86,1,'%')+slider('明度',0,100,57,1,'%')),
  mount:lv(({values:[h,s,l],one})=>{
    const color=(n)=>'hsl('+h+' '+s+'% '+n+'%)'
    one('.lv-color').style.background=color(95)
    one('.lv-color').innerHTML=`<div style="color:${color(18)}"><b>草莓季</b><p>热乎乎的春天</p><i style="background:${color(l)}"></i></div><span style="background:${color(l)}">${bread(2)}</span>`
    one('.lv-palette').innerHTML=[95,80,l,32,18].map(n=>`<span style="background:${color(n)}"></span>`).join('')
    one('.lv-hsl').textContent=color(l)
  }),
  caption:'试着把饱和度拖到 0，再转动色相。五块色样还有彩色吗？甜圈插图保留原色。最下面显示的是网页可以直接使用的 HSL 色值。',
  sections:[
    ['在色环上找位置','HSL 是网页记录颜色的一种方法。H 是色相，像沿着圆盘转动指针，0° 附近是红，120° 是绿，240° 是蓝，再转一圈回到红。S 是饱和度，往零走，颜色会变成灰。L 是明度，两端分别是黑和白，走到这两个极端时，也看不出原本是什么颜色。'],
    ['同一个数字，看起来会一样亮吗？','把饱和度设到 100%，明度设到 50%，分别看 60° 的黄和 240° 的蓝。黄色常常显得亮得多。<strong>HSL 明度和眼睛感到的亮度并不等同</strong>。拿到一个颜色数字，仍要把它放在实际背景上测试，下一节会教你量。'],
    ['先安排工作，再挑颜色','海报需要一个安静的底色、一种读得清的墨色和少量吸引人的强调色。上图用同一个色相，变化明度，得到一组亲戚。大浅色铺底，深色写字，中间的颜色给甜圈当衬托。换一个口味时，保留这些工作，只换色相，整家店还像一家人。'+mini('浅色铺底','深色写字','亮色吸引')],
    ['多一种颜色，要有一个理由','色环上相邻的颜色，比如黄和橙，适合表现温暖的变化。隔着半圈的两种颜色放在一起，差别更明显，适合用小面积打破重复。若“有货”和“售完”也要分开，别让装饰色独自承担这个任务。写出状态，必要时再补图形或颜色。']
  ],
  task:'调出一张清晨海报和一张夜间海报，记录两套 HSL 值。把它们转成灰度看一遍，指出哪些层级还能留下。',
  quiz:quiz('两种颜色的 HSL 明度都是 50%，能直接断定和白色的对比度一样吗？',['不能，还要按实际颜色计算','可以，明度相同就够了','只要饱和度也相同就行'],0,'即使饱和度相同，不同色相的相对亮度也会不同。可读性需要看前景和背景的组合。'),
  sources:[['MDN · HSL 颜色表示法','https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Values/color_value/hsl'],wc('颜色的使用','use-of-color')]
},
{
  title:'对比度，让每一个字浮出来',
  intro:'灰色小字在电脑前看着挺雅致，拿到窗边却几乎消失了。怎样知道一对颜色差得够不够远？用这台对比度计算器试一试。',
  figure:box('#d6e9ff',contrastContent,pills('浅灰字','深蓝字','深色底')),
  mount:lv(({mode,one,all})=>{
    const inputs=all('.lv-inks input')
    function draw(){
      const [fg,bg]=inputs.map(x=>x.value)
      const [dark,light]=[luminance(fg),luminance(bg)].sort((a,b)=>a-b)
      const ratio=(light+.05)/(dark+.05)
      Object.assign(one('.lv-sample').style,{color:fg,background:bg})
      one('.lv-grade').innerHTML=`<strong>${ratio.toFixed(2)} ∶ 1</strong><span>${ratio>=4.5?'✓ 普通文字达到 AA':ratio>=3?'仅达到大字 AA 门槛':'× 未达到大字或普通文字 AA 门槛'}</span><small>${fg}　/　${bg}</small>`
    }
    inputs.forEach((el,i)=>{el.value=[['#858585','#ffffff'],['#214597','#fff9e2'],['#ffeda8','#222233']][mode][i];el.oninput=draw})
    draw()
  }),
  caption:'点色块可以自由选色。数值显示两位小数，是否达标按未取整结果判断。这里算的是不透明、纯色背景上的文字。',
  sections:[
    ['用一把尺子量两种颜色','这把尺量的叫相对亮度对比。相同颜色为 1∶1，纯黑和纯白达到 21∶1。计算器把红、绿、蓝三个通道转换到线性亮度，按不同权重合起来，得到 0 到 1 的亮度值。然后把较亮和较暗的值各加 0.05，前者除以后者。黑白这对就是 1.05 除以 0.05。'],
    ['先看普通正文这条线','网页无障碍指南 WCAG 2.2 的 AA 级要求中，普通文字和背景的对比度至少 <strong>4.5∶1</strong>，大字至少 <strong>3∶1</strong>。这里的大字通常指至少 18 磅，或至少 14 磅且加粗，约等于 24 CSS 像素或 18.7 CSS 像素粗体。图里的 16 像素样字要按普通字判断。标志文字、停用控件等有例外。'],
    ['图形要检查，状态也要检查','看清一枚开关需要的轮廓、识别状态必需的标记等，在适用的非文字对比度要求下，与相邻色至少要有 3∶1。并非每条装饰线都要量。把“售完”只画成红点也不稳妥，给它加上文字。输入错误时，在框边写出错在哪儿。'],
    ['过线之后，再看真实场景','照片上叠字时，同一行字背后可能一半是天空，一半是树。用最难读的地方检查，必要时垫一块实色。半透明文字要先看它和底色混合后的实际颜色。最后在日光下、暗色外观和小屏上读一遍，太细的字仍然可能让人费力。']
  ],
  task:'把自己常用的标题色和底色放进计算器。交换前景和背景，看看比值变不变，再记录哪种组合更容易读。',
  quiz:quiz('普通的 16 像素正文实测为 4.49∶1。符合 AA 普通文字门槛吗？',['四舍五入就够了','还差一点，继续调整','只要是蓝色就够了'],1,'4.5∶1 是下限。应按未取整的值判断，可以继续压深字色或提亮背景。'),
  sources:[wc('文字对比度','contrast-minimum'),wc('非文字对比度','non-text-contrast'),wc('颜色的使用','use-of-color')]
},
{
  title:'从电脑到手机，栅格会变身',
  intro:'想象把四个面包装进盒子里。盒子越来越窄，面包可以换到下一排。网页也能这样排，只要先说清每块内容至少需要多宽。',
  figure:box('#d9f1e6',windows,slider('模拟宽度',280,880,660,20,'px')),
  mount:lv(({values:[w],one})=>{
    const n=Math.min(4,Math.floor((w-40+12)/(140+12)))
    one('.lv-window').style.width=(w/880*100)+'%'
    one('.lv-loaves').style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))'
    one('.lv-count').textContent=w+' px　·　'+n+' 列　·　每列约 '+Math.floor((w-40-12*(n-1))/n)+' px'
  }),
  caption:'这里是缩略模型，数字代表模拟画布。左右各留 20 px，两列间留 12 px，每列最少 140 px，最多四列。试一试 320 和 340。',
  sections:[
    ['找出三类空间','页面外沿空出的地方是边距。能放内容的一条竖带叫列。列与列之间的空隙叫槽。把它们画出来，就得到一张栅格。图片可以跨两列，标题可以跨满整行。只要几样东西共用一些起点和终点，读者就能沿着这些线找下去。'+mini('页边距','内容列','列间槽')],
    ['自己算出转弯的位置','两张卡至少要 140 × 2，加中间的 12，再加两边共 40，得到 332 像素。这就是这个模型能从一列变成两列的分界点，也叫断点。想放第三列，得再加一列和一条槽。<strong>从内容装不下的地方找断点</strong>，比背一排热门手机的尺寸更灵活。'],
    ['换行时，顺序也有意义','电脑上，商品在左，结算栏在右。手机上如果直接把整个结算栏挪到底下，买了很多件的人就要翻很久。可以先显示简短的总价与结算入口，把可展开的明细留在列表后。再检查键盘焦点的顺序，别让光标在看不见的位置来回跳。'],
    ['压力测试，故意找麻烦','把“吐司”改成“北海道小麦全麦葡萄干吐司”，把数量改成三位数。缩小窗口，再放大文字。WCAG 2.2 的重排要求在相应条件下关注 320 CSS 像素宽度的纵向滚动内容。普通文章应能顺着一个方向读完。真正需要二维布局的地图、大表格等存在例外。']
  ],
  task:'算算四列最少要多少宽度。再把每列最小值从 140 改成 180，重画断点，想想大图和更多商品之间怎样取舍。',
  quiz:quiz('按上图的边距、列宽和槽宽，三列至少需要多少空间？',['420 px','460 px','484 px'],2,'三列共 420，两个间隔共 24，左右边距共 40，相加为 484 像素。'),
  sources:[['web.dev · 自适应设计基础知识','https://web.dev/articles/responsive-web-design-basics?hl=zh-cn'],wc('内容重排','reflow')]
},
{
  title:'一张图，能说清一个动作吗？',
  intro:'小店发布了一份甜圈食谱。有人想告诉师傅“我喜欢”，有人只想把食谱存起来。请你猜一猜，下面哪个图标会把它留下？',
  figure:box('#ffeabf',imagePanel,pills('只看图标','加上文字','换成小图')),
  mount:lv(),caption:'先猜，再揭开标签。最后缩小插图，看看你还能不能认出口味，以及一行能给标题留多少位置。',
  sections:[
    ['照片、插画、图标各管一件事','顾客想看甜圈真正的大小和夹心，切开展示的实拍图更有帮助，旁边再放一把小勺作参照。讲“面团醒来”的故事，插画能把看不见的过程画出来。图标负责把熟悉的东西压缩成很小的提示，比如放大镜提示搜索。先问图片要回答哪个问题。'],
    ['心形到底表示什么？','在不同产品中，它可能是点赞、喜欢或收藏。盒子也可能表示归档。第一次见到这组操作时，猜错一次就要走回头路。<strong>重要又容易混淆的动作，加上短动词</strong>。让几位同学分别描述点完会发生什么，再拿他们的答案和真实结果比较。'],
    ['缩小后，先救轮廓','画图标时，先选统一的画布、线粗和圆角，按真正显示的大小观察。复杂的花纹缩小会粘在一起，删到还看得出主要轮廓。再把图放在方形、横幅和竖屏三个框里裁切。甜圈的孔和糖霜还在吗？如果只剩下一角，准备另一张构图。'],
    ['关掉图片，信息还在吗？','屏幕阅读器能读出图片的文字替代。介绍夹心时可以写“切开的甜圈里有一层草莓果酱”。若图只为装饰，网页图片可以用空替代文本，让阅读器跳过。如果只留图标按钮，就给按钮一个说清动作的无障碍名称，例如“保存食谱”，别只写“盒子”。']
  ],
  task:'给“稍后再看”画三个图标。先藏住文字，请人猜用途，再加标签问一次。把猜错的意思记下来，下一版先处理最常见的误解。',
  quiz:quiz('一个单独使用的纸飞机按钮会把留言发出去，给读屏软件的名称用哪个？',['发送留言','细线纸飞机','蓝色图形'],0,'操作控件的名称应让人预知动作。描述线条和颜色无法说清按下会怎样。'),
  sources:[nn('图标的可用性','icon-usability'),['W3C · 图片与文字替代','https://www.w3.org/WAI/tutorials/images/']]
},
{
  title:'动效，让变化有来有去',
  intro:'点一下“加入面包篮”，可颂会去哪里？试试三种速度。想一想，哪种能让你知道刚才发生了什么，又不耽误你买下一件？',
  figure:box('#ddd9ff',pills('立即变化','轻快移动','慢慢移动')+motionPanel),
  mount:lv(({mode,one})=>{
    const el=one('.lv-bun'), basket=one('.lv-cart'), msg=one('.lv-panel p'),btn=one('.lv-buy')
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.style.transform='none';el.style.transition='none'
    basket.classList.remove('got')
    let added=false
    msg.textContent=reduced?'系统已选择减少动态效果，三档都直接显示结果。':'面包篮还是空的。'
    btn.textContent='加入面包篮'
    btn.onclick=()=>{
      added=!added
      const d=reduced?0:[0,300,1600][mode]
      const x=basket.offsetLeft-el.offsetLeft+(basket.offsetWidth-el.offsetWidth)/2
      el.style.transition='transform '+d+'ms cubic-bezier(.22,.78,.25,1)'
      el.style.transform=added?'translateX('+x+'px) translateY(-28px) scale(.5)':'none'
      basket.classList.toggle('got',added)
      msg.textContent=added?'已加入 1 个黄油可颂': '已移出，面包篮空了。'
      btn.textContent=added?'撤销加入':'加入面包篮'
    }
  }),
  caption:'轻快和慢速分别用了 300 毫秒和 1,600 毫秒，方便比较。打开系统的减少动态效果设置后，重新进入本节即可看静态反馈。',
  sections:[
    ['动的目的是交代变化','面包从左边移动到右边，你能顺着它的路线找到篮子。相册里的小照片展开变大，能提示“你还在看同一张图”。若一打开菜单，所有按钮都弹跳，眼睛到处追，反而错过最重要的变化。设计之前，先用一句话写下这段动作要说明什么。'],
    ['画下开头、中间和结尾','第一格是可颂在柜台，第二格是位置和大小正在改变，第三格是篮子里多了一件。先检查首尾两格，不看中间也应能知道数量、结果和下一步。这就像一本连环画，拿走过场，故事仍然连贯。'+mini('柜台里','飞向篮子','篮中 1 件')],
    ['速度和停顿都会说话','相同的路程，可以匀速走完，也可以开头走得快、靠近终点时慢下来。描述速度怎样变的曲线叫缓动。短小的反馈要及时，跨越大块区域的变化可以给眼睛多一点跟随时间。上图的数字用来做对照。试着连续加入、撤销几次，再决定这样的速度合不合适。'],
    ['留一条安静的路','有人看到大面积移动会不舒服，有人只想尽快办完。网页可以读取系统的“减少动态效果”偏好，省去非必要的移动，保留文字、数量和选中状态。变化还没播完时，用户也可能撤销。尽快给出结果，保证连续按键后的数量和画面一致。']
  ],
  task:'为“删除一张照片”画三格动作，再画一个完全不动也能知道删除成功、能够撤销的版本。把两张图交给别人讲故事。',
  quiz:quiz('关闭移动动画后，加入购物篮仍要保留什么？',['延迟两秒再响应','数量变化、结果提示和撤销入口','每次都播放声音'],1,'位置移动只是解释变化的一种方法。结果可见、错误能改，才让人放心继续操作。'),
  sources:[nn('动效如何帮助用户','animation-purpose-ux'),wc('交互引发的动画','animation-from-interactions')]
}
]
})()
