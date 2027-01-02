(async () => {
'use strict'
if(window.bookStyles)await window.bookStyles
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
if(!chapters?.length || !window.terms || !window.insightIndex?.length || $('#opening.failed'))return
const flip=$('#opening .flip').outerHTML
const classes = chapters.flatMap(ch=>ch.lessons.map((item,j)=>({...item,ch,j,id:ch.n+'-'+(j+1)})))
// 三个入口都用小幅矢量画，打开设计目录才需要六格拼图。
const insightIndex=window.insightIndex
const insightArt=`<svg viewBox="0 0 160 160" fill="#fffdf3" stroke="#1c2022" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
  <g transform="rotate(-12 80 80)">
    <path fill="#ff967d" d="M28 94V33q0-7 7-7h19q7 0 7 7v47m38 3V33q0-7 7-7h19q7 0 7 7v64"/>
    <path fill="#ffda36" d="M44 55h72v37H44z"/><rect x="72" y="46" width="16" height="25" rx="4" fill="#416bf5"/>
    ${[44,116].map(x=>`<g transform="translate(${x} 100)">
      <path fill="#406af3" d="M-34 0l10-49q1-9 10-9h28q9 0 10 9L34 0Z"/>
      <circle r="35" fill="#ffda36"/><circle r="27"/>
      <ellipse cx="6" cy="2" rx="14" ry="21" fill="#1c2022"/>
      <circle cx="12" cy="-6" r="5" fill="white" stroke="none"/>
      <path fill="none" stroke="#a0d2ff" d="M-15-48l-2 9"/>
    </g>`).join('')}
  </g>
  <path d="m75 22 2-12m10 17 9-11M60 24l-5-7" fill="none"/>
  <path d="M17 19q1 13 11 14-10 1-11 14-1-13-11-14 10-1 11-14Zm116 100q1 12 10 13-9 1-10 13-1-12-10-13 9-1 10-13Z" fill="#ffda36"/>
</svg>`
const designArt=`<svg viewBox="0 0 160 160" fill="#fffdf3" stroke="#1c2022" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
  <g transform="rotate(38 89 65)">
    <rect x="81" y="104" width="16" height="25" rx="5" fill="#ffcf3d"/>
    <rect x="78" y="120" width="22" height="49" rx="10" fill="#3863ed"/>
    <path d="M84 129v24" stroke="#a6c7ff"/>
    <circle cx="89" cy="65" r="51" fill="#ffdb39"/>
    <circle cx="89" cy="65" r="42" fill="#fffdf3"/>
    <path d="M55 35q9-11 26-15" stroke="#fff9ca" fill="none"/>
  </g>
  <path d="M55 77q8-36 46-35M59 65l-8-4m15-4-7-7m17 0-4-10m16 5-1-11m10 9 3-10" fill="none"/>
  <ellipse cx="102" cy="69" rx="24" ry="28" fill="#467bff" transform="rotate(-9 102 69)"/>
  <ellipse cx="110" cy="66" rx="11" ry="16" fill="#1c2022"/>
  <circle cx="114" cy="58" r="6" fill="white" stroke="none"/>
  <path d="M39 32l-9-11m1 24-15-6m13 19-12 1" fill="none"/>
  <path d="M19 72q1 12 11 13-10 1-11 13-1-12-11-13 10-1 11-13Zm99 41q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12Z" fill="#ff9769"/>
</svg>`
// 板块是阅读入口。章号继续按注册顺序分配，旧链接和旧笔记都用同一套编号。
const topics = [
  {id:'design', title:'设计小百科', en:'UI / UE', alias:'UI/UE 设计图鉴', color:'#ffedab', art:designArt,
   lead:'为什么一张面包店的价目表，能让人一眼找到想吃的面包？',
   desc:'从星星面包房出发，练习配色、排版和交互，试着自己做一次设计。'},
  {id:'agents', title:'智能体小百科', en:'AI AGENTS', alias:'AI Agent', color:'#c5e9fa',
   lead:'小助手说借好了望远镜，库房里有你的借条吗？',
   desc:'从天文社的一张借条出发，学会交代任务、挑选工具和检查结果。'}
].map(t=>({...t, chapters:chapters.filter(c=>c.topic===t.id), lessons:classes.filter(l=>l.ch.topic===t.id)})).filter(t=>t.lessons.length)
const topicFor=id=>topics.find(t=>t.id===id)
const progress=rows=>rows.filter(l=>state.done.includes(l.id)).length
const lesson=id=>classes.find(c=>c.id===id)
const pad=n=>String(n).padStart(2,'0')
const slug=l=>pad(l.ch.n)+' / '+pad(l.j+1)
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const spot=n=>`<div class="spot spot-${n} art-wait" aria-hidden="true"><img src="assets/chapters.webp" width="960" height="640" alt="" loading="lazy" decoding="async" fetchpriority="low"></div>`
const coverArt=c=>c.art?`<div class="spot chapter-art" aria-hidden="true">${c.art}</div>`:spot(c.n)

// 图片只占自己的位置。拼图是装饰，失败时保留章卡上的文字和链接。
function finishArt({target,type}){
  if(target.tagName!=='IMG')return
  const box=target.closest('.picture,.spot,.brand-art')
  if(!box)return
  box.classList.remove('art-wait')
  box.classList.toggle('failed',type==='error')
  $('.flip',box)?.remove()
  if(type==='error')box.insertAdjacentHTML('beforeend',flip)
}
document.addEventListener('load',finishArt,true)
document.addEventListener('error',finishArt,true)

// 网页先用轻量目录。离线版已有完整正文，直接复用同步阅读路径。
if (!window.addChapter) window.addChapter = ({key,lessons})=>{ window.book[key]=lessons }
const requests = new Map()
const styleReady={'labs.css':'--labs-ready','agents.css':'--agents-ready','insight/style.css':'--insight-ready','player.css':'--player-ready'}
function loadResource(src){
  if(!requests.has(src)){
    const css=src.endsWith('.css')
    const node=document.createElement(css?'link':'script')
    const pending=new Promise((resolve,reject)=>{
      if(css){node.rel='stylesheet';node.href=src}
      else node.src=src
      node.onerror=()=>{
        requests.delete(src)
        node.remove()
        reject(new Error('无法加载 '+src))
      }
      node.onload=()=>{
        // file: 页面可应用本地样式，却未必有权读取 sheet.cssRules。
        if(css && !getComputedStyle(document.documentElement).getPropertyValue(styleReady[src]))return node.onerror()
        if(!css)node.remove()
        resolve()
      }
    })
    requests.set(src,pending)
    document.head.append(node)
  }
  return requests.get(src)
}
async function loadChapter(ch){
  if(!ch.scripts)return
  const files=ch.scripts
  const group=chapters.filter(c=>c.scripts?.at(-1)===files.at(-1))
  // 静态托管有时会用成功状态返回空脚本。先验正文，再让共用图版读写正文对象。
  function verify(withPlates){
    for(const row of group){
      const items=window.book[row.key]
      if(items?.length===row.lessons.length && row.lessons.every((l,i)=>
        items[i]?.title===l.title && typeof items[i].mount==='function' && (!withPlates||items[i].plate)))continue
      files.forEach(src=>requests.delete(src))
      throw new Error('章节和目录不一致 · '+row.key)
    }
  }
  // 旧图版读写正文对象，正文可以并行取回，图版需等正文注册完成。
  // 实验样式与第一批脚本并行。两者都就绪后才把本章标为可读，失败时可单独重试。
  const style=ch.topic==='agents'?'agents.css':'labs.css'
  const first=files.length===1?files:files.slice(0,-1)
  await Promise.all([style,...first].map(loadResource))
  if(ch.topic==='agents'&&!window.agentLab){
    requests.delete(files[0])
    throw new Error('智能体实验画具未能加载')
  }
  if(ch.topic==='design' && files.length>1)verify(false)
  if(files.length>1)await loadResource(files.at(-1))
  verify(true)
  // 共用图版的几章同时就绪。换到同组的另一章也可直接读，不再闪现占位。
  for(const row of group){
    row.lessons=window.book[row.key]
    classes.filter(l=>l.ch===row).forEach(l=>Object.assign(l,row.lessons[l.j],{ch:row,j:l.j,id:l.id}))
    delete row.scripts
  }
}
// 网页端从离线书稿清单取文件名，避免两份入口漏掉其中一个。只在进入 Insight 时取正文和图。
let insightReady=!$('#book-sources')
async function loadInsight(){
  const files=[...$('#book-sources').content.querySelectorAll('[src^="insight/"],[href^="insight/"]')]
    .map(node=>node.getAttribute('src')||node.getAttribute('href'))
  await Promise.all(files.map(loadResource))
  if(typeof window.renderInsight!=='function' || typeof window.insightLab!=='function' ||
      window.insightBook?.entries?.length!==insightIndex.length ||
      JSON.stringify(window.insightIndex)!==JSON.stringify(insightIndex)){
    files.filter(src=>src.endsWith('.js')).forEach(src=>requests.delete(src))
    throw new Error('Insight 书稿未能加载或与目录不一致')
  }
  insightReady=true
}
let state={view:'grid',recent:{},done:[],saved:[],notes:{},last:null,answers:{}}, persist=true
const key='guide:v1'
try{
  Object.assign(state,JSON.parse(localStorage.getItem(key)))
  // 首次从旧版进入智能体课时，也要记得原来停在哪一节设计课。
  const previous=lesson(state.last)
  if(previous)state.recent[previous.ch.topic]??=previous.id
  localStorage.setItem(key,JSON.stringify(state))
}catch{persist=false}
let noticeTimer, current, unmount, searchTerm='', indexChapter=0, indexTopic='', shelfTopic
function toast(message){
  const el=$('#notice');el.textContent=message;el.classList.add('show')
  clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>el.classList.remove('show'),2100)
}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{persist=false}}
// 弹窗打开时页顶不可操作。两处共用同一幅小图，切换时只更新按钮状态。
function themePicker(){
  return `<div class="theme-picker">
    <button type="button" class="theme-switch" data-do="theme" role="switch" aria-label="暗色模式">
      <span class="theme-sky" aria-hidden="true">
        <svg viewBox="0 0 100 40" fill="#fff">
          <g class="theme-stars">
            <path d="M21 8q.6 6 6 7-5.4.8-6 7-.8-6.2-6-7 5.2-1 6-7Zm22 10q.5 4 4.5 5-4 .6-4.5 5-.6-4.4-4.5-5 4-1 4.5-5Z"/>
            <path fill="#ffe28a" d="m32 25 1.2 3 3 1-3 1-1.2 3-1-3-3-1 3-1Z"/>
            <circle cx="10" cy="21" r="1.3"/><circle cx="19" cy="29" r="1"/><circle cx="33" cy="11" r="1.4"/>
            <circle cx="51" cy="9" r="1"/><circle cx="56" cy="29" r="1.2"/>
          </g>
          <path class="theme-far" fill="#c2e4ff" d="M14 42a12 12 0 0 1 17-12 13 13 0 0 1 17-8 12 12 0 0 1 19-7 13 13 0 0 1 17-8Q94-3 104 4v38Z"/>
          <path class="theme-near" d="M23 42a15 15 0 0 1 19-10 13 13 0 0 1 19-5 11 11 0 0 1 16-6 15 15 0 0 1 26-5v26Z"/>
        </svg>
        <span class="theme-orb">
          <svg class="theme-moon" viewBox="0 0 30 30" fill="#9daac7">
            <circle cx="10" cy="18.5" r="4.5"/><circle cx="16" cy="8" r="3"/><circle cx="22" cy="18" r="2.5"/>
          </svg>
        </span>
      </span>
    </button>
    <button type="button" class="theme-auto" data-do="autoTheme" aria-label="自动跟随系统"><span>跟随系统</span></button>
  </div>`
}
function syncTheme(){
  const dark=document.documentElement.dataset.theme==='dark'
  const auto=window.bookTheme.choice==='system'
  document.querySelectorAll('.theme-picker').forEach(picker=>{
    const toggle=$('.theme-switch',picker), follow=$('.theme-auto',picker)
    toggle.setAttribute('aria-checked',dark)
    toggle.title=dark?'切换到浅色':'切换到暗色'
    follow.setAttribute('aria-pressed',auto)
    follow.title=auto?'已跟随系统，点击固定当前外观':'跟随系统切换明暗'
  })
}
document.addEventListener('bookthemechange',syncTheme)
function topbar(page){
  const active=current?.ch.topic||page
  const shortcut=/Mac/.test(navigator.platform)?'⌘ K':'Ctrl K'
  const nav=(id,title)=>`<a href="#${id}" ${id===active?'aria-current="page"':''}>${title}</a>`
  bar.innerHTML=`<a class="brand" href="#home"><span class="brand-art art-wait"><img src="assets/book.svg" width="42" height="42" alt="">${flip}</span>小百科</a>
    <nav aria-label="主导航">${nav('home','首页')}${nav('design','设计')}${nav('agents','智能体')}${nav('insight','Insight')}${nav('chapters','章节目录')}${nav('index','知识索引')}</nav>
    <div class="tools"><button class="search" data-do="search" aria-label="搜索全书 ${shortcut}" aria-keyshortcuts="Control+k Meta+k">${icon('search',19)}<span>搜索全书</span><kbd>${shortcut}</kbd></button>
      <a class="saved" href="#saved" aria-label="我的收藏与笔记" ${active==='saved'?'aria-current="page"':''}>${icon('bookmark',21)}<span>我的收藏</span></a>
      ${themePicker()}
      <button class="menu" data-do="menu" aria-label="菜单">${icon('menu',23)}</button>
    </div>`
  syncTheme()
}
const foot=()=>`<footer><span>小百科 <b>✳</b> 设计 · 智能体 · Insight</span><button data-do="up">回到顶部 ${icon('up',16)}</button></footer>`
function cards(group){
  const covers=group.map(c=>{
    const count=c.lessons.length
    const done=c.lessons.filter((x,i)=>state.done.includes(c.n+'-'+(i+1))).length
    return `<a class="cover" href="#${c.n}-1" style="--tint:${c.color}"><span class="chapter-code">${c.part?'CH. '+pad(c.n)+' · '+c.part:'CHAPTER '+pad(c.n)}</span>
    <h3>${c.title}</h3><p>${c.desc}</p>
    <small>${icon(done===count?'check':'book',17)}${done===count?'已读完':(done?'已读 '+done+' / ':'')+count+' 节'}</small>
    ${coverArt(c)}<span class="go">${icon('arrow',19)}</span></a>`}).join('')
  const last=group.at(-1)
  return covers+`<nav class="quick-chapter" aria-label="${last.title}的小节">
    <h4>${icon('list',17)} ${last.title} · 直达小节</h4>
    ${classes.filter(l=>l.ch===last).map(line).join('')}</nav>`
}
function line(l){
  return `<a class="line" href="#${l.id}"><span>${pad(l.j+1)}</span>${l.title}${state.done.includes(l.id)?icon('check',16):icon('right',16)}</a>`
}
function list(group){
  return group.map(c=>`<section class="catalog"><div style="--tint:${c.color}">${coverArt(c)}<small>${c.part?'CH. '+pad(c.n)+' · '+c.part:'CHAPTER '+pad(c.n)}</small><h3>${c.title}</h3></div>
    <div>${classes.filter(l=>l.ch===c).map(line).join('')}</div></section>`).join('')
}
function startLink(t){
  const rows=t?.lessons||classes
  const last=lesson(t?state.recent[t.id]:state.last)
  const done=progress(rows)
  const next=last && !state.done.includes(last.id) ? last :
    rows.slice(rows.indexOf(last)+1).find(l=>!state.done.includes(l.id))||rows.find(l=>!state.done.includes(l.id))
  const label=done===rows.length?'重新阅读':last||done?'继续阅读':'开始阅读'
  return `<a class="action primary" href="#${next?.id||rows[0].id}">${label}${icon('right',22)}</a>`
}
const randomButton=`<button class="action shuffle" data-do="random">${icon('dice',22)}随机翻一页</button>`
function home(){
  main.innerHTML=`<div class="wrap">
  <section class="hero">
    <div class="lead"><div class="eyebrow">${icon('star',20)} INTERACTIVE ENCYCLOPEDIA</div>
    <h1><span>小</span><b>百科<svg class="marker" viewBox="0 0 360 28" preserveAspectRatio="none" aria-hidden="true"><path d="M2 16Q166 -5 354 8L349 19Q225 9 17 27L19 23 4 25Z" fill="#ffdb39"/><path d="M12 20Q221 -1 359 12" fill="none" stroke="#ffdb39" stroke-width="4" stroke-linecap="round"/></svg><svg class="rays" viewBox="0 0 50 52" aria-hidden="true"><path fill="currentColor" d="M2 28 6 2l8 2-8 25ZM14 32 35 8l5 6-23 22ZM20 42l28-8v8l-27 4Z"/></svg></b></h1>
    <p>价目表、借条、跳跃键，藏着什么学问？<br>选一个好奇的问题，动手试出答案。</p>
    <div class="actions">${startLink()}${randomButton}</div>
    </div><div class="picture art-wait"><picture><source data-online media="(max-width: 660px)" srcset="assets/guide-small.webp"><img src="assets/guide.webp" width="1020" height="680" alt="拿着放大镜探索新问题的蓝色小书" fetchpriority="high" decoding="async"></picture>
    ${flip}<button type="button" data-do="cover">重试插图</button></div>
  </section>
  <section id="chapters"><div class="section-head"><h2>${icon('stack',29)}探索板块</h2><a class="see-all" href="#chapters">全部 ${chapters.length} 章 ${icon('right',18)}</a></div>
  <div class="volumes">${topics.map(t=>`<a class="volume" style="--tint:${t.color}" href="#${t.id}">
    <small><span>${t.en}</span><span>${t.chapters.length} 章 · ${t.lessons.length} 节</span></small>
    <h3>${t.title}</h3><p>${t.lead}</p>
    <strong>${progress(t.lessons)?'已读 '+progress(t.lessons)+' / '+t.lessons.length+' 节':'翻开目录'} ${icon('right',19)}</strong>
    ${coverArt(t.art?t:t.chapters[0])}</a>`).join('')}
    <a class="volume" style="--tint:#c1f1da" href="#insight">
    <small><span>术语图鉴</span><span>${new Set(insightIndex.map(row=>row[5])).size} 个领域 · ${insightIndex.length} 个词</span></small>
    <h3>Insight</h3><p>跑出平台才按跳，为什么还能跳起来？</p>
    <strong>看图查词 ${icon('right',19)}</strong>${coverArt({art:insightArt})}</a></div></section>
  ${foot()}</div>`
}
function shelf(){
  const render=state.view==='grid'?cards:list
  return (shelfTopic?[shelfTopic]:topics).map(t=>`<section class="shelf-group">
    ${shelfTopic?'':`<h2><a href="#${t.id}">${t.title} ${icon('arrow')}</a></h2>`}
    <div class="${state.view}">${render(t.chapters)}</div></section>`).join('')
}
function catalog(t){
  shelfTopic=t
  main.innerHTML=`<div class="wrap book-page">
    ${t?`<section class="topic-intro" style="--tint:${t.color}"><div>
      <div class="eyebrow">${icon('star')} ${t.en}　/　已读 ${progress(t.lessons)} · 共 ${t.lessons.length} 节</div>
      <h1>${t.title}</h1><p>${t.desc}</p>
      <div class="actions">${startLink(t)}${randomButton}</div></div>
      ${coverArt(t.art?t:t.chapters[0])}</section>`:''}
    <section id="chapters"><div class="section-head">${t?'<h2>章节目录</h2>':'<h1>章节目录</h1>'}
      <span>${(t?.chapters||chapters).length} 章 <i>·</i> ${(t?.lessons||classes).length} 节</span>
      <div class="switcher">${['grid','list'].map((v,i)=>`<button data-do="${v}" aria-label="${i?'列表':'网格'}视图" title="${i?'列表':'网格'}视图" aria-pressed="${state.view===v}">${icon(v,19)}</button>`).join('')}</div></div>
    <div id="shelf">${shelf()}</div></section>
    ${foot()}</div>`
}
function sideNav(l){
  return `<div class="toc-head"><a href="#chapters">${icon('left',17)}章节目录</a><small>${state.done.length} / ${classes.length} 已读</small></div>
  <div class="progress"><i style="width:${state.done.length/classes.length*100}%"></i></div>
  ${topics.map(t=>`<a class="toc-topic" href="#${t.id}">${t.title} ${icon('arrow',15)}</a>`+
  t.chapters.map(ch=>`<details ${ch===l.ch?'open':''}><summary><i style="--tint:${ch.color}">${pad(ch.n)}</i>${ch.title}${icon('down',16)}</summary>
  ${classes.filter(item=>item.ch===ch).map(item=>`<a href="#${item.id}" ${item===l?'aria-current="page"':''}>${state.done.includes(item.id)?icon('check',15):'<em>'+pad(item.j+1)+'</em>'}<span>${item.title}</span></a>`).join('')}</details>`).join('')).join('')}`
}
const mark=l=>`${icon('bookmark',19)} ${state.saved.includes(l.id)?'已收藏':'收藏'}`
function plate(l){
  const {title,art,caption}=l.plate
  return `<figure class="plate"><h3>${icon('search')} ${title}</h3><div>${art}</div><figcaption>${caption}</figcaption></figure>`
}
// 目录已经有标题、节号和收藏状态。正文抵达时不动读者正在使用的导航。
function openReader(l){
  main.innerHTML=`<div class="wrap reader" style="--tint:${l.ch.color}"><aside class="toc">${sideNav(l)}</aside>
  <article>
  <div class="read-head"><button data-do="toc" class="chapter-tag">${icon('list',17)}${pad(l.ch.n)}　${l.ch.title}　/　${pad(l.j+1)}</button>
  <button data-do="mark" class="mark" aria-pressed="${state.saved.includes(l.id)}">${mark(l)}</button></div>
  <h1>${l.title}</h1></article></div>`
  const currentLink=$('.toc a[aria-current]',main)
  if(currentLink.offsetTop>$('.toc').clientHeight-60)$('.toc').scrollTop=currentLink.offsetTop-180
  return $('article',main)
}
function waitingPage(article,insight){
  article.insertAdjacentHTML('beforeend',`<div class="lesson-wait">
    <div class="intro outlines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="pending">${flip}
      <p>正在载入${insight?'词条和图解':'本节图解和正文'}…</p>
      <div><button type="button" data-do="retry" hidden>重新加载</button>${insight?'<a href="#home">返回首页</a>':'<a href="#chapters">返回目录</a>'}</div>
    </div>
    <div class="outlines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  </div>`)
  return $('.lesson-wait',article)
}
function read(l,article){
  const pos=classes.indexOf(l), prev=classes[pos-1], next=classes[pos+1]
  const terms=window.terms.filter(t=>t[3]===l.id)
  const links=insightIndex.filter(row=>row[4]===l.id)
  article.insertAdjacentHTML('beforeend',`<p class="intro">${l.intro}</p>
  <figure><div id="demo">${l.figure}</div><figcaption><b>图 ${l.id}</b> ${l.caption}</figcaption></figure>
  <div class="words">${l.sections.map(([head,body],i)=>`<section><h2><i>${pad(i+1)}</i>${head}</h2><p>${body}</p></section>${i===1?plate(l):''}`).join('')}</div>
  ${terms.length?`<div class="related">${terms.map(t=>`<button data-term="${window.terms.indexOf(t)}">${t[0]} ${icon('arrow',13)}</button>`).join('')}</div>`:''}
  ${links.length?`<div class="related more-terms"><b>Insight</b>${links.map(([id,zh])=>`<a href="#insight/${id}">${zh} ${icon('arrow',13)}</a>`).join('')}</div>`:''}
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
  ${next?`<p class="upnext">接下来　${next.ch!==l.ch?topicFor(next.ch.topic).title+' · '+next.ch.title+'　':''}${next.title}</p>`:''}`)
  if(l.mount) unmount=l.mount($('#demo'),flip)
  if(state.answers[l.id]!==undefined)answer(state.answers[l.id])
  $('#note').addEventListener('input',e=>{
    const val=e.target.value
    if(val.trim())state.notes[l.id]=val
    else delete state.notes[l.id]
    save();$('#hint').textContent=persist?'已保存到本机浏览器':'笔记仅暂存，请及时导出'
  })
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
  const group=topicFor(indexTopic)?.chapters||chapters
  const terms=window.terms.filter(t=>indexChapter?t[3].startsWith(indexChapter+'-'):!indexTopic||lesson(t[3]).ch.topic===indexTopic)
  main.innerHTML=`<div class="wrap inner">${head('知识索引',terms.length+' 个课内术语，点击跳到对应图解。',1)}
  <div class="filters topics">${[{id:'',title:'全部课文'},...topics].map(t=>`<button data-topic="${t.id}" aria-pressed="${t.id===indexTopic}">${t.title}</button>`).join('')}<a href="#insight">Insight · ${insightIndex.length} 个词 ${icon('arrow',15)}</a></div>
  <div class="filters">${[{n:0,title:'全部章节'},...group].map(c=>`<button data-filter="${c.n}" aria-pressed="${c.n===indexChapter}">${c.title}</button>`).join('')}</div>
  <div class="terms">${terms.map(termCard).join('')}</div>${foot()}</div>`
}
function library(notes){
  const rows=classes.filter(l=>notes?state.notes[l.id]:state.saved.includes(l.id))
  main.innerHTML=`<div class="wrap inner library">${head(notes?'我的笔记':'我的收藏',`全书已读 ${state.done.length} / ${classes.length} 节　·　答对 ${classes.filter(l=>l.quiz.answer===state.answers[l.id]).length} 道题`,6)}
   <div class="filters"><a href="#saved" aria-pressed="${!notes}">收藏 ${state.saved.length}</a><a href="#notes" aria-pressed="${notes}">笔记 ${Object.keys(state.notes).length}</a>
   ${notes&&rows.length?`<button data-do="export">${icon('download',17)}导出笔记</button>`:''}</div>
   ${rows.length?rows.map(l=>`<div class="shelf-item"><a href="#${l.id}"><small>${slug(l)}　${l.ch.title}</small><h3>${l.title}</h3>${notes?`<p>${safe(state.notes[l.id])}</p>`:''}</a>
    ${!notes?`<button aria-label="取消收藏 ${l.title}" data-remove="${l.id}">${icon('bookmark')}</button>`:''}</div>`).join(''):`<div class="empty">${icon(notes?'note':'bookmark',35)}<p>${notes?'在每节的「动手练一练」里写下第一条笔记吧。':'读到喜欢的内容时，点一下标题上方的「收藏」。'}</p><a href="#chapters" class="action">去逛目录 ${icon('right')}</a></div>`}
   <p class="muted">${persist?'学习进度、所选答案、收藏清单和笔记正文只保存在当前浏览器。':'本浏览器未开启本地存储，记录会在刷新后消失。'}</p>${foot()}</div>`
}
// 中英文名称、别名优先。省略空格和连字符也能查，正文可用几个场景词合查。
function insightScore([id,zh,en,aliases,,field],query){
  const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g,'')
  const q=fold(query)
  if(!q)return -1
  const names=[zh,en,...aliases.split('、')].map(fold)
  if(names.includes(q))return 0
  if(names.some(s=>s.includes(q)))return 1
  const scope='insight/'+id
  const body=window.insightBook?.text[scope]||window.searchText?.[scope]||''
  if(fold(body.split('\n',1)[0]).includes(q))return 2
  const context=fold('Insight '+field+' '+body)
  if(context.includes(q))return 3
  const all=names.join(' ')+context
  return query.trim().split(/\s+/).every(w=>all.includes(fold(w)))?4:-1
}
let stopSearch
panel.addEventListener('close',()=>{if(!panel.open)stopSearch?.()})
function modal(title,body){
  player?.pause()
  stopSearch?.()
  panel.innerHTML=`<div class="dialog-head"><h2 id="panel-title">${title}</h2>${themePicker()}<button aria-label="关闭" data-do="close">${icon('close')}</button></div>${body}`
  syncTheme()
  panel.showModal()
}
function search(){
  modal('搜索全书',`<label class="field">${icon('search')}<input id="filter" type="search" autocomplete="off" aria-label="搜索知识点" placeholder="搜索章节、术语或案例" value="${safe(searchTerm)}" autofocus></label>
    <div id="results"><div class="search-info"><p class="muted" role="status"></p><button type="button" hidden>重试</button></div><div class="hits"></div></div>`)
  const input=$('#filter'), info=$('.search-info'), hits=$('.hits')
  const message=$('p',info), retry=$('button',info)
  let timer, revision=0, previous
  stopSearch=()=>{
    clearTimeout(timer)
    revision++
    panel.replaceChildren()
    stopSearch=null
  }
  function update(failed=false,immediate=false){
    clearTimeout(timer)
    const visit=++revision
    searchTerm=input.value
    const q=searchTerm.trim().toLowerCase()
    const partial=q && !window.searchText && (!window.insightBook||chapters.some(ch=>ch.scripts))
    const score=l=>{
      const t=topicFor(l.ch.topic)
      const list=[l.title,window.terms.filter(term=>term[3]===l.id).flat().join(' '),l.ch.title,
        [t.title,t.alias,l.ch.part,l.ch.desc].join(' ')]
      if(window.searchText?.[l.id])list.push(window.searchText[l.id])
      else if(l.mount)list.push([l.intro,...l.sections.flat(),l.task,l.caption,l.plate.title,l.plate.caption,l.quiz.q,...l.quiz.options,l.quiz.why].join(' ').replace(/<[^>]+>/g,''))
      return list.findIndex(s=>s.toLowerCase().includes(q))
    }
    const res=q?[
      ...classes.map(l=>({id:l.id,title:l.title,label:slug(l),score:score(l)})),
      ...insightIndex.map(row=>({id:'insight/'+row[0],title:row[1]+' · '+row[2],label:'Insight',score:insightScore(row,q)}))
    ].filter(hit=>hit.score>=0).sort((a,b)=>a.score-b.score):[]
    const pending=partial&&!failed
    if(pending && !$('.flip',info))info.insertAdjacentHTML('afterbegin',flip)
    if(!pending)$('.flip',info)?.remove()
    retry.hidden=!(failed&&partial)
    if(!q)message.textContent='试试这些关键词'
    else if(pending)message.textContent=res.length?'正在搜索全文，已找到的结果可以先看。':'正在搜索全文…'
    else if(partial)message.textContent='部分正文未载入，可重试或查看已有结果。'
    else message.textContent=res.length?'找到 '+res.length+' 条结果':'没有匹配的内容，试试「色彩」或「土狼时间」。'
    // 补载只追加新命中，保留已显示链接的焦点和点击目标。
    if(q!==previous)hits.replaceChildren()
    previous=q
    if(!q){
      hits.innerHTML=`<div class="filters">${['视觉层级','对比度','Figma','智能体','上下文','Skill','工作流','土狼时间','乐观更新'].map(s=>`<button data-query="${s}">${s}</button>`).join('')}</div>`
      return
    }
    const shown=new Set([...hits.children].map(a=>a.hash))
    hits.insertAdjacentHTML('beforeend',res.filter(l=>!shown.has('#'+l.id)).map(l=>`<a class="result" href="#${l.id}"><small>${l.label}</small>${l.title}${icon('right',16)}</a>`).join(''))
    if(!pending)return
    const src='search-text.js'
    async function fetchText(){
      if(visit!==revision||!panel.open)return
      try{await loadResource(src)}catch{ /* 保留标题、术语和已载入的课文 */ }
      if(!classes.every(l=>typeof window.searchText?.[l.id]==='string') ||
         !insightIndex.every(([id])=>typeof window.searchText?.['insight/'+id]==='string')){
        delete window.searchText
        requests.delete(src)
      }
      if(visit===revision && panel.open)update(!window.searchText)
    }
    if(immediate||requests.has(src))fetchText()
    else timer=setTimeout(fetchText,300)
  }
  retry.onclick=()=>{input.focus({preventScroll:true});update(false,true)}
  update();input.focus();input.select()
  input.oninput=()=>update()
  input.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==='Enter')$('.result',hits)?.click()
    if(e.key==='Escape'){e.preventDefault();panel.close()}
  }
}
let navigation=0, player
function offerPlayer(){
  const button=document.createElement('button')
  button.className='listen'
  button.innerHTML='<span aria-hidden="true">▶</span> 播放'
  button.title='从这里开始朗读'
  $('.tools').prepend(button)
  // 在按下或键盘聚焦时开始枚举音色。真正点击前不发声，也不取播放器资源。
  button.onpointerdown=button.onfocus=()=>{try{window.speechSynthesis?.getVoices()}catch{}}
  button.onclick=async()=>{
    button.disabled=true
    try{
      const load=!player&&$('#book-sources')
      // 等脚本或音色会离开点击栈。此时先用空白激活合成器，立即清空，不占用正文队列。
      try{
        const synth=window.speechSynthesis
        if(synth&&!synth.speaking&&!synth.pending&&
          (load||!synth.getVoices().some(v=>/^(zh|cmn)(-|_|$)/i.test(v.lang)))){
          const wake=new SpeechSynthesisUtterance(' ')
          wake.lang='zh-CN'
          synth.speak(wake)
          synth.cancel()
        }
      }catch{} // 语音不可用时仍可打开静音跟读。
      if(load)await Promise.all(['player.css','player.js'].map(loadResource))
      if(!button.isConnected||panel.open||document.hidden)return
      player??=window.createPlayer({main,icon,toast,lessons:classes.map(l=>l.id),entries:insightIndex.map(([id])=>'insight/'+id)})
      player.start()
    }catch{
      player?.exit()
      requests.delete('player.js')
      toast('播放器未能打开，请再试一次')
    }finally{button.disabled=false}
  }
  player?.ready()
}
async function route(){
  const visit=++navigation
  player?.leave(location.hash.slice(1).split('?')[0])
  delete main.dataset.page
  if(panel.open)panel.close()
  if(typeof unmount==='function')unmount()
  unmount=null
  const reading=$('#reading-state')
  reading.textContent=''
  const page=location.hash.slice(1)||'home'
  const insight=/^insight(?:[/?]|$)/.test(page)
  current=lesson(page)
  shelfTopic=null
  topbar(insight?'insight':page==='notes'?'saved':page)
  const title=insight?'Insight':current?.title||topicFor(page)?.title||({chapters:'章节目录',index:'知识索引',saved:'我的收藏',notes:'我的笔记'})[page]
  document.title=title?title+' · 小百科':'小百科 · 设计、智能体与 Insight'
  window.scrollTo(0,0)
  main.focus({preventScroll:true})
  if(current||insight){
    if(insight)main.innerHTML='<div class="wrap ix" style="--tint:#c1f1da"></div>'
    const article=insight?main.firstElementChild:openReader(current)
    if(insight ? !insightReady : !current.mount){
      const subject=insight?'Insight':current.title
      $('#meter').style.width='0'
      const active=()=>visit===navigation && location.hash==='#'+page
      // 只推迟占位，绝不推迟请求或显示正文。
      let waiting
      const delay=setTimeout(()=>{
        if(!active())return
        article.setAttribute('aria-busy','true')
        waiting=waitingPage(article,insight)
        reading.textContent='正在载入《'+subject+'》的图解和正文。'
      },110)
      unmount=()=>clearTimeout(delay)
      try{await (insight?loadInsight():loadChapter(current.ch))}
      catch{
        if(!active())return
        player?.exit()
        waiting??=waitingPage(article,insight)
        waiting.classList.add('failed')
        article.removeAttribute('aria-busy')
        reading.textContent=$('.pending p',waiting).textContent=(insight?'Insight ':'本节')+'没能加载，请检查网络后重试。'
        $('button',waiting).hidden=false
        return
      }finally{clearTimeout(delay)}
      if(!active())return
      if(waiting?.contains(document.activeElement))main.focus({preventScroll:true})
      waiting?.remove()
      article.removeAttribute('aria-busy')
      if(waiting)reading.textContent='已载入《'+subject+'》。'
    }
    if(insight){
      window.renderInsight({page,root:article,icon,foot,safe,lesson,pad,score:insightScore})
    }else{
      state.last=current.id;state.recent[current.ch.topic]=current.id;save();read(current,article)
    }
  }
  else if(page==='index')index()
  else if(page==='saved'||page==='notes')library(page==='notes')
  else if(page==='chapters'||topicFor(page))catalog(topicFor(page))
  else home()
  updateMeter()
  // 只标记已经成功显示的页面。排除搜索参数、无效词条和未加载完成的小节。
  if(insight){
    const path=page.split('?',1)[0]
    if(path==='insight'||insightIndex.some(([id])=>path==='insight/'+id))main.dataset.page=path
  }else if(current)main.dataset.page=current.id
  else if(page==='notes'||page==='saved')main.dataset.page='library'
  else main.dataset.page=topicFor(page)?.id||(['chapters','index'].includes(page)?page:'home')
  if(current||$('.ix-entry',main))offerPlayer()
  else player?.exit()
}
function updateMeter(){
  $('#meter').style.width=(current?.mount?Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))*100:0)+'%'
}
const actions={
  theme:()=>window.bookTheme.select(document.documentElement.dataset.theme==='dark'?'light':'dark'),
  autoTheme:()=>window.bookTheme.select(window.bookTheme.choice==='system'?document.documentElement.dataset.theme:'system'),
  close:()=>panel.close(),search,retry:route,up:()=>window.scrollTo(0,0),
  cover:()=>{
    const box=$('.picture')
    box.classList.replace('failed','art-wait')
    const img=$('img',box)
    img.src=img.src
  },
  menu:()=>modal('浏览小百科','<nav class="menu-links"><a href="#home">首页</a><a href="#design">设计小百科</a><a href="#agents">智能体小百科</a><a href="#insight">Insight · 术语图鉴</a><a href="#chapters">章节目录</a><a href="#index">知识索引</a><a href="#saved">我的收藏</a><a href="#notes">我的笔记</a></nav>'),
  toc:()=>modal('全书目录',`<div class="toc pop">${sideNav(current)}</div>`),
  random:()=>{const rows=shelfTopic?.lessons||classes;location.hash=rows[Math.floor(Math.random()*rows.length)].id},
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
      modal('走到最后一页啦！',`<div class="end">${spot(6)}<p>已读完 ${state.done.length} 节，留下 ${Object.keys(state.notes).length} 条笔记。</p><p>挑一个你最喜欢的实验，换个条件让朋友先猜一猜。哪一处变化最出乎你们的意料？</p><div class="actions"><a class="action primary" href="#${left?.id||'home'}">${left?'补读未读章节':'回到首页'}</a><a class="action" href="#notes">我的笔记</a></div></div>`)
      $('.reader .toc').innerHTML=sideNav(current)
    }
  },
  export:()=>{
    const body=classes.filter(l=>state.notes[l.id]).map(l=>'## '+slug(l)+' '+l.title+'\n\n'+state.notes[l.id]).join('\n\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['# 小百科 · 我的笔记\n\n'+body],{type:'text/plain;charset=utf-8'}))
    a.download='小百科笔记.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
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
    el.innerHTML=shelf()
    document.querySelectorAll('.switcher button').forEach(btn=>btn.setAttribute('aria-pressed',btn===b))
  }else if(d.do&&Object.hasOwn(actions,d.do)) actions[d.do]()
  else if(b.matches('.choices button[data-choice]'))answer(Number(d.choice))
  else if(b.matches('.related button'))modal('知识索引',termCard(window.terms[d.term]))
  else if(b.matches('.inner [data-topic]')){indexTopic=d.topic;indexChapter=0;index();$(`[data-topic="${indexTopic}"]`).focus({preventScroll:true})}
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
