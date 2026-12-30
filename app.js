(() => {
'use strict'
const $ = (selector,root=document) => root.querySelector(selector)
const bar = $('#bar'), main = $('#content'), panel = $('#panel')
const paths = {
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z"/>',
  right:'<path d="M3 12h17m-7-7 7 7-7 7"/>', left:'<path d="M21 12H4m7-7-7 7 7 7"/>',
  book:'<path d="M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15"/>',
  dice:'<g transform="rotate(-14 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3.1" d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01"/></g>',
  grid:'<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.8" height="8.8" rx="2"/><rect x="13.2" y="2" width="8.8" height="8.8" rx="2"/><rect x="2" y="13.2" width="8.8" height="8.8" rx="2"/><rect x="13.2" y="13.2" width="8.8" height="8.8" rx="2"/></g>',
  list:'<path stroke-width="2.5" d="M3 5h1M3 12h1M3 19h1M9 5h12M9 12h12M9 19h12"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>', up:'<path d="M12 21V4m-7 7 7-7 7 7"/>',
  arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
  menu:'<path d="M3 5h18M3 12h18M3 19h18"/>', down:'<path d="m5 9 7 7 7-7"/>',
  check:'<path d="m4 13 5 5L20 6"/>',
  note:'<path d="M10 4H4v16h16v-6M18 2l4 4-11 11H7v-4ZM15 5l4 4"/>',
  star:'<path d="M12 1v22M1 12h22M4.22 4.22l15.56 15.56m0-15.56L4.22 19.78" stroke-width="3.8" stroke-linecap="butt"/>',
  stack:'<path d="M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  download:'<path d="M12 2V16M6 10l6 6 6-6M3 16v5h18v-5"/>',
}
const icon=(name,size=20)=>`<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
const chapters = window.chapters
if(!chapters)return
const classes = chapters.flatMap(ch=>ch.lessons.map((item,j)=>({...item,ch,j,id:ch.n+'-'+(j+1)})))
const lesson=id=>classes.find(c=>c.id===id)
const pad=n=>String(n).padStart(2,'0')
const slug=l=>pad(l.ch.n)+' / '+pad(l.j+1)
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const spot=n=>`<div class="spot spot-${n}" aria-hidden="true"><img src="assets/chapters.webp" width="960" height="640" alt="" loading="lazy" decoding="async" fetchpriority="low"></div>`
const coverArt=c=>c.art?`<div class="spot chapter-art" aria-hidden="true">${c.art}</div>`:spot(c.n)

// 网页先用轻量目录。离线版已有完整正文，直接复用同步阅读路径。
if (!window.addChapter) window.addChapter = ({key,lessons})=>{ window.book[key]=lessons }
const requests = new Map()
function loadScript(src){
  if(!requests.has(src)){
    const script=document.createElement('script')
    const pending=new Promise((resolve,reject)=>{
      script.src=src
      script.onload=resolve
      script.onerror=()=>{
        requests.delete(src)
        script.remove()
        reject(new Error('无法加载 '+src))
      }
    })
    requests.set(src,pending)
    document.head.append(script)
  }
  return requests.get(src)
}
async function loadChapter(ch){
  if(!ch.scripts)return
  const files=ch.scripts
  // 旧图版读写正文对象，正文可以并行取回，图版需等正文注册完成。
  await Promise.all(files.slice(0,-1).map(loadScript))
  await loadScript(files.at(-1))
  const items=window.book[ch.key]
  if(!items || items.length!==ch.lessons.length || items.some(item=>!item.mount||!item.plate)){
    // 有些静态托管会对缺失的脚本返回成功状态。允许重试时重新获取整组文件。
    files.forEach(src=>requests.delete(src))
    throw new Error('章节和目录不一致 · '+ch.key)
  }
  ch.lessons=items
  classes.filter(l=>l.ch===ch).forEach(l=>Object.assign(l,items[l.j],{ch,j:l.j,id:l.id}))
  delete ch.scripts
}
let state={view:'grid',done:[],saved:[],notes:{},last:null,answers:{}}, persist=true
const key='guide:v1'
try{Object.assign(state,JSON.parse(localStorage.getItem(key)));localStorage.setItem(key,JSON.stringify(state))}catch{persist=false}
let noticeTimer, current, unmount, searchTerm='', indexChapter=0
function toast(message){
  const el=$('#notice');el.textContent=message;el.classList.add('show')
  clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>el.classList.remove('show'),2100)
}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{persist=false}}
function topbar(page){
  const active=page==='home'?'home':page==='index'?'index':page==='saved'?'saved':'chapters'
  const nav=(id,title)=>`<a href="#${id}" ${id===active?'aria-current="page"':''}>${title}</a>`
  bar.innerHTML=`<a class="brand" href="#home"><img src="assets/book.svg" width="42" height="42" alt="">设计小百科</a>
    <nav aria-label="主导航">${nav('home','首页')}${nav('chapters','章节目录')}${nav('index','知识索引')}</nav>
    <div class="tools"><button class="search" data-do="search" aria-label="搜索全书">${icon('search',19)}<span>搜索知识点</span><kbd>${/Mac/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button>
      <a class="saved" href="#saved" aria-label="我的收藏与笔记" ${active==='saved'?'aria-current="page"':''}>${icon('bookmark',21)}<span>我的收藏</span></a>
      <button class="menu" data-do="menu" aria-label="菜单">${icon('menu',23)}</button>
    </div>`
}
const foot=()=>`<footer><span>UI/UE 设计图鉴 <b>✳</b> 设计小百科</span><button data-do="up">回到顶部 ${icon('up',16)}</button></footer>`
function cards(){
  return chapters.map(c=>{
    const count=c.lessons.length
    const done=c.lessons.filter((x,i)=>state.done.includes(c.n+'-'+(i+1))).length
    return `<a class="cover" href="#${c.n}-1" style="--tint:${c.color}"><span class="chapter-code">CHAPTER ${pad(c.n)}</span>
    <h3>${c.title}</h3><p>${c.desc}</p>
    <small>${icon(done===count?'check':'book',17)}${done===count?'已读完':(done?'已读 '+done+' / ':'')+count+' 节'}</small>
    ${coverArt(c)}<span class="go">${icon('arrow',19)}</span></a>`}).join('')
}
function line(l){
  return `<a class="line" href="#${l.id}"><span>${pad(l.j+1)}</span>${l.title}${state.done.includes(l.id)?icon('check',16):icon('right',16)}</a>`
}
function list(){
  return chapters.map(c=>`<section class="catalog"><div style="--tint:${c.color}">${coverArt(c)}<small>CHAPTER ${pad(c.n)}</small><h3>${c.title}</h3></div>
    <div>${classes.filter(l=>l.ch===c).map(line).join('')}</div></section>`).join('')
}
function home(atChapters){
  let last=lesson(state.last)
  if(last && state.done.includes(last.id))last=classes.slice(classes.indexOf(last)+1).find(l=>!state.done.includes(l.id))||classes.find(l=>!state.done.includes(l.id))
  main.innerHTML=`<div class="wrap">
  <section class="hero">
    <div class="lead"><div class="eyebrow">${icon('star',20)} INTERACTIVE DESIGN GUIDE</div>
    <h1><span>UI/UE</span> <b>设计图鉴<svg class="marker" viewBox="0 0 360 28" preserveAspectRatio="none" aria-hidden="true"><path d="M2 16Q166 -5 354 8L349 19Q225 9 17 27L19 23 4 25Z" fill="#ffdb39"/><path d="M12 20Q221 -1 359 12" fill="none" stroke="#ffdb39" stroke-width="4" stroke-linecap="round"/></svg><svg class="rays" viewBox="0 0 50 52" aria-hidden="true"><path fill="currentColor" d="M2 28 6 2l8 2-8 25ZM14 32 35 8l5 6-23 22ZM20 42l28-8v8l-27 4Z"/></svg></b></h1>
    <p>好看的界面，究竟好在哪里？<br>用图解、交互实验和真实案例，练出你的设计眼光。</p>
    <div class="actions"><a class="action primary" href="#${last?.id||'1-1'}">${last?'继续阅读':state.done.length===classes.length?'重新阅读':'开始阅读'}${icon('right',22)}</a>
    <button class="action shuffle" data-do="random">${icon('dice',22)}随机翻一页</button></div>
    </div><picture class="picture"><source data-online media="(max-width: 660px)" srcset="assets/guide-small.webp"><img src="assets/guide.webp" width="1020" height="680" alt="拿着放大镜研究界面的蓝色小书" fetchpriority="${atChapters?'low':'high'}" decoding="async"></picture>
  </section>
  <section id="chapters"><div class="section-head"><h2>${icon('stack',29)}章节目录</h2><span>${chapters.length} 章 <i>·</i> ${classes.length} 节</span>
    <div class="switcher">${['grid','list'].map((v,i)=>`<button data-do="${v}" aria-label="${i?'列表':'网格'}视图" title="${i?'列表':'网格'}视图" aria-pressed="${state.view===v}">${icon(v,19)}</button>`).join('')}</div></div>
    <div id="shelf" class="${state.view}">${state.view==='grid'?cards():list()}</div></section>
    ${foot()}</div>`
  if(atChapters)$('#chapters').scrollIntoView()
}
function sideNav(l){
  return `<div class="toc-head"><a href="#chapters">${icon('left',17)}章节目录</a><small>${state.done.length} / ${classes.length} 已读</small></div>
  <div class="progress"><i style="width:${state.done.length/classes.length*100}%"></i></div>
  ${chapters.map(ch=>`<details ${ch===l.ch?'open':''}><summary><i style="background:${ch.color}">${pad(ch.n)}</i>${ch.title}${icon('down',16)}</summary>
  ${classes.filter(item=>item.ch===ch).map(item=>`<a href="#${item.id}" ${item===l?'aria-current="page"':''}>${state.done.includes(item.id)?icon('check',15):'<em>'+pad(item.j+1)+'</em>'}<span>${item.title}</span></a>`).join('')}</details>`).join('')}`
}
const mark=l=>`${icon('bookmark',19)} ${state.saved.includes(l.id)?'已收藏':'收藏'}`
function plate(l){
  const {title,art,caption}=l.plate
  return `<figure class="plate"><h3>${icon('search')} ${title}</h3><div>${art}</div><figcaption>${caption}</figcaption></figure>`
}
function read(l){
  const pos=classes.indexOf(l), prev=classes[pos-1], next=classes[pos+1]
  const terms=window.terms.filter(t=>t[3]===l.id)
  main.innerHTML=`<div class="wrap reader" style="--tint:${l.ch.color}"><aside class="toc">${sideNav(l)}</aside>
  <article>
  <div class="read-head"><button data-do="toc" class="chapter-tag">${icon('list',17)}${pad(l.ch.n)}　${l.ch.title}　/　${pad(l.j+1)}</button>
  <button data-do="mark" class="mark" aria-pressed="${state.saved.includes(l.id)}">${mark(l)}</button></div>
  <h1>${l.title}</h1><p class="intro">${l.intro}</p>
  <figure><div id="demo">${l.figure}</div><figcaption><b>图 ${l.id}</b> ${l.caption}</figcaption></figure>
  <div class="words">${l.sections.map(([head,body],i)=>`<section><h2><i>${pad(i+1)}</i>${head}</h2><p>${body}</p></section>${i===1?plate(l):''}`).join('')}</div>
  ${terms.length?`<div class="related">${terms.map(t=>`<button data-term="${window.terms.indexOf(t)}">${t[0]} ${icon('arrow',13)}</button>`).join('')}</div>`:''}
  <section class="quiz"><h2>${icon('star',21)}随堂小测</h2><p>${l.quiz.q}</p>
    <div class="choices">${l.quiz.options.map((text,i)=>`<button data-choice="${i}"><b>${'ABCDEF'[i]}</b>${text}</button>`).join('')}</div>
    <div role="status" class="why"></div>
  </section>
  <section class="task"><h2>${icon('note',23)}动手练一练</h2><p>${l.task}</p>
  <textarea id="note" aria-label="本节练习笔记" placeholder="写下你的观察、猜想或练习结果…" rows="3">${safe(state.notes[l.id]||'')}</textarea>
  <div><small id="hint">${persist?'笔记自动保存在本机浏览器':'本次笔记仅暂存，请及时导出'}</small><a href="#notes">我的笔记 ${icon('right',15)}</a></div></section>
  <details class="sources"><summary>参考资料与延伸阅读 <small>${l.sources.length}</small>${icon('down',18)}</summary>
  ${l.sources.map(([name,url])=>`<a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${name} ${icon('arrow',16)}</a>`).join('')}</details>
  <div class="turn"><a href="#${prev?.id||'chapters'}">${icon('left')}${prev?'上一节':'目录'}</a>
  <button class="action primary" data-do="next">${next?'读完，下一节':'完成阅读'}${icon(next?'right':'check')}</button></div>
  ${next?`<p class="upnext">接下来　${next.title}</p>`:''}
  </article></div>`
  if(l.mount) unmount=l.mount($('#demo'))
  if(state.answers[l.id]!==undefined)answer(state.answers[l.id])
  $('#note').addEventListener('input',e=>{
    const val=e.target.value
    if(val.trim())state.notes[l.id]=val
    else delete state.notes[l.id]
    save();$('#hint').textContent=persist?'已保存到本机浏览器':'笔记仅暂存，请及时导出'
  })
  const currentLink=$('.toc a[aria-current]')
  if(currentLink.offsetTop>$('.toc').clientHeight-60)$('.toc').scrollTop=currentLink.offsetTop-180
}
function answer(n){
  const {quiz,id}=current, ok=quiz.answer===n
  state.answers[id]=n;save()
  document.querySelectorAll('[data-choice]').forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===n)
    b.className=i===n?(ok?'yes':'no'):''
  })
  $('.why').innerHTML=`<strong>${ok?'答对了！':'再想一想。'}</strong>${quiz.why}`
}
function termCard(t){
  return `<a href="#${t[3]}" class="term"><h3>${t[0]}${icon('arrow',18)}</h3><small>${t[1]}</small><p>${t[2]}</p><span>图 ${t[3]}　${lesson(t[3]).title}</span></a>`
}
function head(title,summary,n){
  return `<div class="collection-head"><div><h1>${title}</h1><p>${summary}</p></div>${spot(n)}</div>`
}
function index(){
  main.innerHTML=`<div class="wrap inner">${head('知识索引',window.terms.length+' 个设计术语，点击词条跳到对应图解。',1)}
  <div class="filters">${['全部',...chapters.map(c=>c.title)].map((v,i)=>`<button data-filter="${i}" aria-pressed="${i===indexChapter}">${v}</button>`).join('')}</div>
  <div class="terms">${window.terms.filter(t=>!indexChapter||t[3].startsWith(indexChapter+'-')).map(termCard).join('')}</div>${foot()}</div>`
}
function library(notes){
  const rows=classes.filter(l=>notes?state.notes[l.id]:state.saved.includes(l.id))
  main.innerHTML=`<div class="wrap inner library">${head(notes?'我的笔记':'我的收藏',`全书已读 ${state.done.length} / ${classes.length} 节　·　答对 ${classes.filter(l=>l.quiz.answer===state.answers[l.id]).length} 道题`,6)}
   <div class="filters"><a href="#saved" aria-pressed="${!notes}">收藏 ${state.saved.length}</a><a href="#notes" aria-pressed="${notes}">笔记 ${Object.keys(state.notes).length}</a>
   ${notes&&rows.length?`<button data-do="export">${icon('download',17)}导出笔记</button>`:''}</div>
   ${rows.length?rows.map(l=>`<div class="shelf-item"><a href="#${l.id}"><small>${slug(l)}　${l.ch.title}</small><h3>${l.title}</h3>${notes?`<p>${safe(state.notes[l.id])}</p>`:''}</a>
    ${!notes?`<button aria-label="取消收藏 ${l.title}" data-remove="${l.id}">${icon('bookmark')}</button>`:''}</div>`).join(''):`<div class="empty">${icon(notes?'note':'bookmark',35)}<p>${notes?'在每节的「动手练一练」里写下第一条笔记吧。':'读到喜欢的内容时，点一下标题上方的「收藏」。'}</p><a href="#chapters" class="action">去逛目录 ${icon('right')}</a></div>`}
   <p class="muted">${persist?'阅读记录、答题、收藏与笔记只保存在当前浏览器。':'本浏览器未开启本地存储，记录会在刷新后消失。'}</p>${foot()}</div>`
}
function modal(title,body){
  panel.innerHTML=`<div class="dialog-head"><h2 id="panel-title">${title}</h2><button aria-label="关闭" data-do="close">${icon('close')}</button></div>${body}`
  panel.showModal()
}
function search(){
  modal('搜索全书',`<label class="field">${icon('search')}<input id="filter" type="search" autocomplete="off" aria-label="搜索知识点" placeholder="搜索章节、术语或设计案例" value="${safe(searchTerm)}" autofocus></label><div id="results"></div>`)
  const input=$('#filter')
  let timer
  function update(failed=false){
    clearTimeout(timer)
    searchTerm=input.value
    const q=searchTerm.trim().toLowerCase()
    const partial=!window.searchText && chapters.some(ch=>ch.scripts)
    const score=l=>{
      const list=[l.title,window.terms.filter(t=>t[3]===l.id).flat().join(' '),l.ch.title]
      if(window.searchText?.[l.id])list.push(window.searchText[l.id])
      else if(l.mount)list.push([l.intro,...l.sections.flat(),l.task,l.caption,l.plate.title,l.plate.caption,l.quiz.q,...l.quiz.options,l.quiz.why].join(' ').replace(/<[^>]+>/g,''))
      return list.findIndex(s=>s.toLowerCase().includes(q))
    }
    const res=q?classes.map(l=>[l,score(l)]).filter(([,s])=>s>=0).sort((a,b)=>a[1]-b[1]).map(([l])=>l):[]
    const message=partial?(failed?'部分正文未载入，点击重试或查看已有结果':'正在搜索全文，先显示已找到的小节'):res.length?'找到 '+res.length+' 个小节':'没有匹配的小节，试试「色彩」或「交互」。'
    $('#results').innerHTML=q?`<p class="muted" aria-live="polite">${message} ${failed?'<button type="button">重试</button>':''}</p>`+res.map(l=>`<a class="result" href="#${l.id}"><small>${slug(l)}</small>${l.title}${icon('right',16)}</a>`).join(''):`<p class="muted">试试这些关键词</p><div class="filters">${['视觉层级','对比度','Apple','Figma','Web','iOS','A/B'].map(s=>`<button data-query="${s}">${s}</button>`).join('')}</div>`
    if(!q||!partial)return
    if(failed){$('#results button').onclick=()=>update();return}
    const active=()=>panel.open && input.isConnected && input.value.trim().toLowerCase()===q
    timer=setTimeout(async()=>{
      if(!active())return
      try{await loadScript('search-text.js')}catch{ /* 保留标题、术语和已载入的课文 */ }
      if(active())update(!window.searchText)
    },300)
  }
  update();input.focus();input.select()
  input.oninput=()=>update()
  input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('.result')?.click()}
}
let navigation=0
async function route(){
  const visit=++navigation
  if(panel.open)panel.close()
  if(typeof unmount==='function')unmount()
  unmount=null
  const page=location.hash.slice(1)||'home'
  current=lesson(page)
  topbar(page==='notes'?'saved':page)
  document.title=(current?current.title+' · ':'')+'UI/UE 设计图鉴'
  window.scrollTo(0,0)
  main.focus({preventScroll:true})
  if(current){
    if(!current.mount){
      $('#meter').style.width='0'
      main.innerHTML=`<div class="wrap reader"><aside class="toc">${sideNav(current)}</aside><article><h1>${current.title}</h1><div class="pending" role="status">正在载入本节图解和正文… <a href="#chapters">返回目录</a></div></article></div>`
      try{await loadChapter(current.ch)}
      catch{
        if(visit===navigation) $('.pending',main).innerHTML='本节没能加载。<button type="button" data-do="retry">重新加载</button> <a href="#chapters">返回目录</a>'
        return
      }
      if(visit!==navigation||location.hash!=='#'+page)return
    }
    state.last=current.id;save();read(current)
  }
  else if(page==='index')index()
  else if(page==='saved'||page==='notes')library(page==='notes')
  else home(page==='chapters')
  updateMeter()
}
function updateMeter(){
  $('#meter').style.width=(current?Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))*100:0)+'%'
}
const actions={
  close:()=>panel.close(),search,retry:route,up:()=>window.scrollTo(0,0),
  menu:()=>modal('浏览图鉴','<nav class="menu-links"><a href="#home">首页</a><a href="#chapters">章节目录</a><a href="#index">知识索引</a><a href="#saved">我的收藏</a><a href="#notes">我的笔记</a></nav>'),
  toc:()=>modal('全书目录',`<div class="toc pop">${sideNav(current)}</div>`),
  random:()=>{location.hash=classes[Math.floor(Math.random()*classes.length)].id},
  mark:()=>{
    const id=current.id, was=state.saved.includes(id)
    if(was)state.saved=state.saved.filter(i=>i!==id)
    else state.saved.push(id)
    save();$('.mark').innerHTML=mark(current);$('.mark').setAttribute('aria-pressed',!was)
    toast(was?'已取消收藏':persist?'已加入我的收藏':'已暂存，刷新后会消失')
  },
  next:()=>{
    if(!state.done.includes(current.id))state.done.push(current.id)
    save();const next=classes[classes.indexOf(current)+1]
    if(next)location.hash=next.id
    else {
      const left=classes.find(c=>!state.done.includes(c.id))
      modal('走到最后一页啦！',`<div class="end">${spot(6)}<p>已读完 ${state.done.length} 节，留下 ${Object.keys(state.notes).length} 条笔记。</p><p>下次遇到好设计，试着讲给朋友听。谁在用它？什么细节帮了忙？你会怎样验证？</p><div class="actions"><a class="action primary" href="#${left?.id||'home'}">${left?'补读未读章节':'回到首页'}</a><a class="action" href="#notes">我的笔记</a></div></div>`)
      $('.reader .toc').innerHTML=sideNav(current)
    }
  },
  export:()=>{
    const body=classes.filter(l=>state.notes[l.id]).map(l=>'## '+slug(l)+' '+l.title+'\n\n'+state.notes[l.id]).join('\n\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['# UI/UE 设计图鉴 · 我的笔记\n\n'+body],{type:'text/plain;charset=utf-8'}))
    a.download='设计图鉴笔记.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('a,button')
  if(!b)return
  if(b.matches(".skip")){e.preventDefault();main.focus({preventScroll:true});window.scrollTo(0,0);return}
  if(b.matches('a[href^="#"]')){
    if(panel.open)panel.close()
    if(location.hash===b.hash){e.preventDefault();b.hash==='#chapters'?$('#chapters').scrollIntoView():window.scrollTo(0,0)}
    return
  }
  const d=b.dataset
  if(d.do==='grid'||d.do==='list'){
    state.view=d.do;save()
    const el=$('#shelf')
    el.className=d.do;el.innerHTML=d.do==='grid'?cards():list()
    document.querySelectorAll('.switcher button').forEach(btn=>btn.setAttribute('aria-pressed',btn===b))
  }else if(d.do&&Object.hasOwn(actions,d.do)) actions[d.do]()
  else if(b.matches('.choices button[data-choice]'))answer(Number(d.choice))
  else if(b.matches('.related button'))modal('知识索引',termCard(window.terms[d.term]))
  else if(b.matches('.inner [data-filter]')){indexChapter=Number(d.filter);index();$(`[data-filter="${indexChapter}"]`).focus({preventScroll:true})}
  else if(d.remove){state.saved=state.saved.filter(i=>i!==d.remove);save();library(false);toast('已取消收藏')}
  else if(d.query){$('#filter').value=d.query;$('#filter').oninput();$('#filter').focus()}
})
panel.addEventListener('click',e=>{
  const r=panel.getBoundingClientRect()
  if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()
})
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.target.closest('#demo')){e.preventDefault();if(panel.open)panel.close();search()}
})
window.addEventListener('hashchange',route)
window.addEventListener('scroll',updateMeter,{passive:true})
if('scrollRestoration' in history)history.scrollRestoration='manual'
route()
})()
