// 插画、词表和词条共用一个入口。只在浏览词条时读这份脚本。
(() => {
const ink='#191a1b', blue='#365ff4', sun='#ffdb39', coral='#ff896d', cream='#fffdf3'
const drawing=(box,content,weight=3.4)=>`<svg viewBox="0 0 ${box}" aria-hidden="true" fill="${cream}" stroke="${ink}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`
const star=(x,y,r=1)=>`<path transform="translate(${x} ${y}) scale(${r})" fill="${sun}" d="M0-15Q1-2 13 0Q2 2 0 15Q-2 1-13 0Q-2-2 0-15Z"/>`
const eyes=`<path stroke-width="5" d="M-8-3v4m16-4v4"/><path fill="none" d="M-4 7q4 6 8 0"/>`
const stamps={
  game:`<g transform="rotate(-14 52 52)">
    <path d="M50 32q-5-12 6-14t13-8" fill="none"/>
    <path d="M12 79q-1-10 6-34t29-16h13q19-6 26 17l7 29q2 18-12 14L64 73H40L24 88q-11 4-12-9Z" fill="${blue}"/>
    <path d="M11 74q-1-10 6-34t29-16h13q19-6 26 17l7 29q2 18-12 14L63 68H39L23 83q-11 4-12-9Z"/>
    <path fill="${blue}" d="M28 35h9v8h8v9h-8v8h-9v-8h-8v-9h8Z"/>
    <circle cx="73" cy="40" r="7" fill="${coral}"/><circle cx="60" cy="53" r="7" fill="${sun}"/>
    <path d="M50 32h6" stroke-width="4"/>
  </g><path d="m9 23 9 5m4-16 4 9"/>${star(89,14,.64)}`,
  ux:`<g transform="rotate(12 51 52)">
    <path d="M28 17Q25 36 45 51Q23 67 28 86H76Q81 68 60 51Q80 36 76 17Z"/>
    <path fill="${sun}" d="M34 32q18 3 36-1-3 9-17 18-1 1-3 0-13-9-16-17ZM32 82q19-26 40 0Z"/>
    <path d="M52 55v5"/><rect x="20" y="10" width="64" height="12" rx="6" fill="${blue}"/>
    <rect x="20" y="81" width="64" height="12" rx="6" fill="${blue}"/>
    <path d="M29 15h15m-15 71h15" stroke="#bad5ff"/>
  </g>${star(17,29,.78)}<path d="M84 61l8 6m-8-16 13 1"/>`,
  interaction:`<g transform="rotate(-8 51 51)">
    <rect x="43" y="6" width="13" height="90" rx="5" fill="#ffb488"/>
    <path d="M21 17h48V9l25 21-25 21v-9H21Z" fill="${sun}"/>
    <path d="M84 53H31v-8L7 66l24 20v-8h53Z" fill="${blue}"/>
    <path d="M34 30h30m-7-7 7 7-7 7" fill="none"/>
    <path d="M65 65H32m7-7-7 7 7 7" stroke="white" fill="none"/>
  </g><path d="M10 17l7 4m-2-15 7 7"/><path fill="white" d="M64 58l32 17-13 4 7 11-8 5-7-12-9 9Z"/>`,
  logic:`<g transform="rotate(10 52 52)">
    <path fill="none" stroke-width="5" d="M36 9v86M52 9v86M68 9v86M9 36h86M9 52h86M9 68h86"/>
    <rect x="18" y="18" width="68" height="68" rx="13" fill="${blue}"/>
    <rect x="29" y="29" width="46" height="46" rx="8"/>
    <g transform="translate(52 50) scale(1.32)">${eyes}</g>
    <path d="M37 24h12" stroke="#a3cbff"/>
  </g>${star(88,17,.86)}${star(13,84,.58)}`
}

// 小蓝书的手、鞋和折角在封面和跳跃示意里使用同一套墨线。
const runner=`<g fill="none" stroke-width="7">
  <path d="M49 99Q39 126 18 110M79 100q6 10 29-2M25 69Q4 80 8 58m84 8q31 5 27-21"/>
</g>
<path d="M13 50q-14 4-11 22l13-1q6-13-2-21Z" fill="${coral}"/>
<path d="M-1 56q-14-4-12-12 2-6 9-2-5-12 2-13 5-1 7 8 0-15 8-12 5 1 2 16 8-7 11-1 3 8-11 18Z"/>
<rect x="-1" y="54" width="19" height="8" rx="4" transform="rotate(6 8 58)"/>
<path d="M112 39q-13-8-9-16 3-5 10 3-4-16 3-17 6-2 7 12 4-12 10-8 5 4-3 16 10-6 12 0 3 8-13 13Z"/>
<rect x="109" y="38" width="20" height="9" rx="4" transform="rotate(12 119 42)"/>
<g transform="rotate(-12 62 60)">
  <rect x="22" y="15" width="76" height="89" rx="7" fill="${blue}"/>
  <path d="M29 19h63v81H29q-11 0-11-11V31Z"/>
  <path d="M26 27h62" stroke-width="2" stroke="#83796b"/>
  <path fill="${coral}" d="M51 26V4h14v22l-7-5Z"/>
  <path fill="${blue}" d="M17 26q1 6 11 6h57q6 0 6 6v70q0 5-6 5H27q-10 0-10-11Z"/>
  <path d="M27 43v55" stroke="#85bcff"/>
  ${[53,75].map(x=>`<ellipse cx="${x}" cy="60" rx="12.5" ry="18"/><ellipse cx="${x+4}" cy="58" rx="6" ry="11" fill="${ink}"/><circle cx="${x+6}" cy="54" r="3" stroke="none"/>`).join('')}
  <path d="M48 84q18 4 30-5-2 18-15 18-11 0-15-13Z" fill="${ink}"/>
  <path d="M54 92q10-6 18 0-11 9-18 0Z" fill="${coral}" stroke="none"/>
</g>
<g transform="rotate(42 14 115)">
  <path d="M4 100h18l2 12q23-4 23 14H1Z"/><path d="M1 121h45M27 112v5m7-4v4"/>
</g>
<g transform="rotate(-27 116 103)">
  <path d="M101 88h18v9q25-8 28 13l-48 4Z"/><path d="M99 108l47-4m-22-7v5m7-6v5"/>
</g>`
const scene=drawing('430 221',`
  <path d="M24 174C95 213 141-37 305 99Q373 144 389 177" fill="none" stroke-dasharray="5 10" stroke-width="2.8"/>
  <g fill="#ffb08c"><path d="M22 160h89v42H22Z"/><path d="M332 175h75v27h-75Z"/></g>
  <path d="M41 174h22v13H41zm46 13h19v15H87zm259 0h28v15h-28z" fill="#ffdcad" stroke-width="2.5"/>
  <rect x="15" y="151" width="104" height="23" rx="8" fill="#76dfb0"/><rect x="325" y="164" width="90" height="23" rx="8" fill="#76dfb0"/>
  <path d="M10 202h117m190 0h103M94 115l-12-10m29 0-4-16m-23 42-18-4m223-79 7-17m4 24 18-11"/>
  <g transform="translate(129 18) rotate(6 66 63) scale(1.12)">${runner}</g>
  ${star(352,72,1.42)}${star(56,49,.83)}${star(298,140,.84)}
  <path d="M128 167h12l-13 12 12 6-25 20 9-17-12-6Z" fill="${sun}"/>
  <g transform="rotate(7 378 108)">
    <path d="M361 117q-5-13 6-17 5-17 17-5 17-1 14 15 9 9-2 13h-34q-9 0-1-6Z"/>
  </g>`)

let lastList
window.renderInsight=({page,root,icon,foot,safe,lesson,pad,score})=>{
  const {fields,entries,refs}=window.insightBook
  const byId=id=>entries.find(e=>e.id===id)
  const inField=key=>entries.filter(e=>e.field===key)
  const stamp=key=>drawing('104 104',stamps[key],3.2)
  const fieldLabel=key=>fields[key].name.replace('与','<wbr>与')
  const $=sel=>root.querySelector(sel)
  const href=id=>'#insight/'+id
  const fieldLink=key=>'#insight?field='+key
  const [path,query]=page.split('?')
  const params=new URLSearchParams(query)
  if(path==='insight')return list()
  const entry=byId(path.slice('insight/'.length))
  if(entry)return detail(entry)
  root.innerHTML=`<div class="empty"><h1>没找到这个词条</h1><p>可以换用中文名、英文名或别名查找。</p><a class="action" href="#insight">回到 Insight</a></div>`

  function list(){
    let field=params.get('field')
    if(!Object.hasOwn(fields,field))field=''
    const topics=Object.keys(fields)
    root.innerHTML=`<section class="ix-hero">
      <div>
        <div class="eyebrow">${icon('star')} ${topics.length} 个领域 · ${entries.length} 个词</div>
        <h1><span>Insight</span> 术语图鉴</h1>
        <div class="field ix-field">${icon('search',22)}
          <input type="search" id="ix-query" autocomplete="off" aria-label="搜索 Insight 词条" placeholder="搜中文、英文、别名或场景" maxlength="100">
          <button type="button" hidden aria-label="清空搜索">${icon('close',18)}</button>
        </div>
        <div class="ix-suggest">试试 ${['跳早了','收藏回滚','找入口','空列表'].map(s=>`<button type="button">${s}</button>`).join('')}</div>
      </div>
      <a class="ix-scene" href="${href('coyote-time')}">${scene}<span>按晚了，还能跳吗？ ${icon('arrow',17)}</span></a>
    </section>
    <div class="ix-fields" role="group" aria-label="按领域筛选">
      ${topics.map(key=>`<button type="button" data-ix-field="${key}" style="--tint:${fields[key].color}">
        ${stamp(key)}<span><b>${fieldLabel(key)}</b><small>${inField(key).length} 个词</small></span>${icon('check',19)}</button>`).join('')}
    </div>
    <div class="ix-bar">
      <button type="button" data-ix-field="">全部领域</button>
      <span role="status" aria-atomic="true"></span>
    </div>
    <div class="ix-results"></div>${foot()}`
    const input=$('#ix-query'), clear=$('.ix-field button'), results=$('.ix-results')
    input.value=(params.get('q')||'').slice(0,input.maxLength)
    const buttons=[...root.querySelectorAll('[data-ix-field]')]
    // 过滤即时生效。浏览器限制短时间内改写历史的次数，连续输入只在停顿或离开时写一次。
    let timer
    function remember(){
      clearTimeout(timer)
      if(!root.isConnected || !/^#insight(?:\?|$)/.test(location.hash))return
      const next=new URLSearchParams()
      if(field)next.set('field',field)
      if(input.value.trim())next.set('q',input.value.trim())
      const hash='#insight'+(next.size?'?'+next:'')
      if(hash!==location.hash){
        try{history.replaceState(history.state,'',hash)}
        catch(error){if(error.name!=='SecurityError')throw error}
      }
      return hash
    }
    function render(mode='now'){
      const q=input.value.trim()
      if(mode==='typing'){
        clearTimeout(timer)
        timer=setTimeout(remember,180)
      }else if(mode==='now')remember()
      clear.hidden=!input.value
      buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.ixField===field))
      const matches=window.insightIndex.map((row,i)=>({e:entries[i],rank:q?score(row,q):0}))
        .filter(({e,rank})=>rank>=0&&(!field||field===e.field)).sort((a,b)=>a.rank-b.rank)
      $('.ix-bar span').textContent=(fields[field]?.name||'全领域')+' · '+matches.length+' 个词'
      const card=e=>`<a class="ix-card" href="${href(e.id)}" style="--tint:${fields[e.field].color}">
        <div>${q&&!field?`<small>${fields[e.field].name}</small>`:''}<h3>${e.zh}</h3>
          <span lang="en">${e.en}</span></div>${icon('arrow',18)}
        <p>${e.question}</p></a>`
      if(!matches.length){
        results.innerHTML=`<div class="empty"><h2>没找到相符的词</h2>
          <p>${field?'可以保留关键词，换到全部领域查一查。':'换个叫法试试，比如「离地宽容时间」或「乐观更新」。'}</p>
          <button type="button" class="action">${field?'搜索全部领域':'清空搜索'}</button></div>`
        results.querySelector('button').onclick=()=>{if(field)field='';else input.value='';render();input.focus()}
      }else if(q){
        results.innerHTML=`<section><h2 class="ix-found">查找「${safe(q)}」</h2><div class="ix-grid">${matches.map(({e})=>card(e)).join('')}</div></section>`
      }else{
        results.innerHTML=(field?[field]:topics).map(key=>`<section style="--tint:${fields[key].color}">
          <h2><i>${pad(topics.indexOf(key)+1)}</i>${fields[key].name}</h2>
          <div class="ix-grid">${inField(key).map(card).join('')}</div>
        </section>`).join('')
      }
    }
    buttons.forEach(b=>b.onclick=()=>{field=b.dataset.ixField===field?'':b.dataset.ixField;render()})
    root.querySelectorAll('.ix-suggest button').forEach(b=>b.onclick=()=>{
      field='';input.value=b.textContent;render();input.focus();input.select()
    })
    clear.onclick=()=>{input.value='';render();input.focus()}
    input.oninput=e=>{if(!e.isComposing)render('typing')}
    input.oncompositionend=()=>render('typing')
    input.onchange=remember
    input.onkeydown=e=>{
      if(e.isComposing)return
      if(e.key==='Enter')$('.ix-card')?.click()
      if(e.key==='Escape' && input.value){e.preventDefault();clear.click()}
    }
    root.onclick=e=>{
      const a=e.target.closest('a')
      if(a?.hash.startsWith('#insight/'))lastList={url:remember(),focus:a.hash,y:scrollY,hero:a.classList.contains('ix-scene')}
    }
    render('initial')
    if(lastList?.url===location.hash){
      const target=lastList.hero?$('.ix-scene'):$('a.ix-card[href="'+lastList.focus+'"]')
      target?.focus({preventScroll:true})
      window.scrollTo(0,lastList.y)
    }
    lastList=null
  }

  function detail(e){
    const field=fields[e.field], siblings=inField(e.field), chapter=lesson(e.lesson)
    const link=t=>`<a href="${href(t.id)}">${t.zh} ${icon('arrow',16)}<small lang="en">${t.en}</small></a>`
    document.title=e.zh+' · '+e.en+' · Insight · 小百科'
    root.style.setProperty('--tint',field.color)
    root.innerHTML=`<div class="ix-layout">
      <nav aria-label="同领域词条" class="ix-nav">
        <a class="ix-back" href="${safe(lastList?.url||'#insight')}">${icon('left',19)} 返回词表</a>
        <a class="ix-category" href="${fieldLink(e.field)}">${stamp(e.field)}<b>${fieldLabel(e.field)}</b>${icon('arrow',17)}</a>
        <div>${siblings.map(t=>`<a href="${href(t.id)}" ${t===e?'aria-current="page"':''}><small>${pad(t.n)}</small> ${t.zh}</a>`).join('')}</div>
      </nav>
      <article class="ix-entry">
        <div class="eyebrow">${icon('star',18)} INSIGHT　/　${pad(e.n)} OF ${pad(siblings.length)}</div>
        <h1>${e.zh} <span lang="en">${e.en}</span></h1>
        ${e.aliases.length?`<p class="ix-alias">也叫　${e.aliases.join('、')}</p>`:''}
        <h2>${e.question}</h2>
        <p class="ix-body">${safe(e.meaning)}</p>
        <figure class="ix-lab"></figure>
        <section><h2>${icon('book')} 举个例子</h2><p class="ix-body">${safe(e.example)}</p>
          <p class="ix-body"><strong>留意一下</strong>　${safe(e.note)}</p></section>
        <section class="ix-request"><h2>${icon('note',22)} 写进需求</h2>
          <p class="ix-body" tabindex="-1">${safe(e.request)}</p>
          <div><button type="button">${icon('stack',16)} 复制需求句</button><small role="status"></small></div></section>
        <section><h2>${icon('stack')} 放在一起看</h2>
          <div class="ix-pairs">${e.see.map(id=>link(byId(id))).join('')}</div>
          <a class="ix-course" href="#${e.lesson}">${icon('book')} <span>${safe(e.connect)}
            <small>图 ${e.lesson} · ${chapter.title}</small></span> ${icon('right',18)}</a>
        </section>
        <details class="sources"><summary>参考资料与延伸阅读 <small>${e.refs.length}</small>${icon('down',18)}</summary>
          ${e.refs.map(key=>`<a target="_blank" rel="noopener noreferrer" href="${safe(refs[key][1])}">${safe(refs[key][0])} ${icon('arrow',16)}</a>`).join('')}
        </details>
        <div class="ix-turn"><a href="${safe(lastList?.url||'#insight')}">${icon('left',18)} 返回词表</a>
          ${e.n<siblings.length?`<a href="${href(siblings[e.n].id)}">下一个 · ${siblings[e.n].zh} ${icon('right',18)}</a>`:
          `<a href="${fieldLink(e.field)}">浏览本领域 ${icon('right',18)}</a>`}</div>
      </article>
    </div>${foot()}`
    const nav=$('.ix-nav'), active=$('.ix-nav [aria-current]')
    if(active.offsetHeight)nav.scrollTop=Math.max(0,active.offsetTop+active.offsetHeight+10-nav.clientHeight)
    const copy=$('.ix-request button'), status=$('.ix-request small'), sentence=$('.ix-request p')
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(e.request)
        status.textContent='已复制'
      }catch{
        if(!sentence.isConnected)return
        sentence.focus({preventScroll:true})
        const range=document.createRange(), selection=window.getSelection()
        range.selectNodeContents(sentence)
        selection.removeAllRanges()
        selection.addRange(range)
        status.textContent='已选中，请用系统复制功能。'
      }
    }
    window.insightLab($('.ix-lab'),e,{drawing,runner,star,stamp,eyes,icon,safe,ink,blue,sun,coral,cream})
  }
}
})()
