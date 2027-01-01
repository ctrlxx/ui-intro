// 只取出版的正文。保留原节点和链接，图解、答题反馈、表单和笔记都不交给语音引擎。
(() => {
'use strict'
function readingOrder(article){
  const cues=[]
  function addText(block,el){
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
    const nodes=[]
    let text=''
    while(walker.nextNode()){
      const node=walker.currentNode
      if(node.parentElement.closest('svg,i,small,.mini,[aria-hidden=true]'))continue
      nodes.push({node,start:text.length})
      text+=node.data
    }
    // 一句话可能跨过粗体、代码或链接。用 Range 标出同一句，避免重建段落。
    function point(offset,end=false){
      const {node,start}=nodes.findLast(n=>end?n.start<offset:n.start<=offset)
      return [node,offset-start]
    }
    for(const match of text.matchAll(/[^。！？；…\n]+[。！？；…]*[”’」』）]?/gu)){
      const line=match[0]
      let from=0
      while(from<line.length){
        let to=line.length
        if(to-from>38){
          const part=line.slice(from,from+34)
          const split=Math.max(part.lastIndexOf('，'),part.lastIndexOf('：'),part.lastIndexOf(' '))
          to=from+(split>=12?split+1:part.length)
        }
        const phrase=line.slice(from,to)
        if(phrase.trim()){
          const range=document.createRange()
          range.setStart(...point(match.index+from))
          range.setEnd(...point(match.index+to,true))
          cues.push({block,el,range,text:phrase})
        }
        from=to
      }
    }
  }
  for(const el of article.children){
    if(el.matches('h1,.intro,.ix-alias,h2,.ix-body'))addText(el,el)
    else if(el.matches('figure'))cues.push({block:el,el,lab:true})
    else if(el.matches('.words,.quiz,.task,section')){
      const blocks=el.matches('.words')?el.children:[el]
      for(const block of blocks){
        if(block.matches('.plate')){
          for(const part of block.querySelectorAll(':scope > h3,:scope > figcaption'))addText(block,part)
        }else if(block.querySelector(':scope > p')){
          for(const part of block.querySelectorAll(':scope > h2,:scope > p')){
            // 标题跟第一段一起跳。词条里的「留意一下」等后续段落仍可单独定位。
            addText(part.matches('p + p')?part:block,part)
          }
        }
      }
    }
  }
  return cues
}

// 一次只保留一句的计时器或朗读。换速、暂停、静音共用字符位置，不依赖引擎实现 pause/resume。
function narrate(text,offset,rate,muted,done,failed){
  const first=Math.floor(offset)
  const interval=Math.max(205,850/text.length)/rate
  let since=null,position=offset,limit=text.length,utterance,timer,live=true
  function cursor(){
    const elapsed=since===null?0:performance.now()-since
    return Math.min(text.length-.01,limit,position+elapsed/interval)
  }
  function stop(){
    const at=cursor()
    if(live){
      live=false
      clearTimeout(timer)
      // cancel 有可能同步触发旧的 error，也可能在下一句话的 start 之后才回调。
      if(utterance)try{window.speechSynthesis.cancel()}catch{}
    }
    return at
  }
  function finish(){
    if(!live)return
    live=false
    clearTimeout(timer)
    done()
  }
  function fail(reason){
    if(live)failed(reason,stop())
  }
  if(muted||!/[\p{L}\p{N}]/u.test(text.slice(first))){
    since=performance.now()
    timer=setTimeout(finish,(text.length-offset)*interval)
  }else{
    try{
      const synth=window.speechSynthesis
      if(!synth||!window.SpeechSynthesisUtterance)throw Error()
      const voices=synth.getVoices()
      const chinese=voices.filter(v=>/^(zh|cmn)(-|_|$)/i.test(v.lang))
      const voice=chinese.find(v=>v.localService&&/CN|Hans/i.test(v.lang))||
        chinese.find(v=>v.localService)||chinese.find(v=>/CN|Hans/i.test(v.lang))||chinese[0]
      // 有的浏览器第一次查询尚未列出语音，此时允许系统按 lang 选择。
      if(voices.length&&!voice){fail('无中文语音');return stop}
      utterance=new SpeechSynthesisUtterance(text.slice(first))
      if(voice)utterance.voice=voice
      utterance.lang=voice?.lang||'zh-CN'
      utterance.rate=rate
      utterance.onstart=()=>{
        if(!live)return
        since=performance.now()
        clearTimeout(timer)
        timer=setTimeout(()=>fail('朗读超时'),6000+utterance.text.length*interval*2)
      }
      utterance.onboundary=e=>{
        if(!live||!Number.isInteger(e.charIndex))return
        // 英文缩写等常比同样字数的中文念得慢。有词长时，估算不越过当前词。
        position=Math.max(position,first+e.charIndex)
        limit=e.charLength>0?Math.max(position,first+e.charIndex+e.charLength):text.length
        since=performance.now()
      }
      utterance.onend=finish
      utterance.onerror=e=>fail(e.error==='not-allowed'?'朗读受限':'语音不可用')
      timer=setTimeout(()=>fail('语音未启动'),3500)
      synth.speak(utterance)
    }catch{fail('语音不可用')}
  }
  return stop
}

const shape=path=>`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`
const play=shape('<path d="M6 4 20 12 6 20Z"/>')
const pauseIcon=shape('<rect x="5" y="4" width="4" height="16" rx="1"/><rect x="15" y="4" width="4" height="16" rx="1"/>')
const next=shape('<path d="M4 5 15 12 4 19Z"/><path d="M19 5v14" stroke-width="2.5"/>')
const speaker='<path d="M3 9h4l5-4v14l-5-4H3Z"/>'
const on=shape(speaker+'<path d="M16 9q3 3 0 6m3-9q6 6 0 12" fill="none"/>')
const off=shape(speaker+'<path d="m16 10 5 5m0-5-5 5" fill="none"/>')

window.createPlayer=({main,icon,lessons,entries})=>{
  const root=document.documentElement
  const dock=document.createElement('section')
  dock.className='player'
  dock.setAttribute('aria-label','跟读播放器')
  function button(action,label,inside,shortcut=''){
    return `<button type="button" data-play="${action}" aria-label="${label}" title="${label}" ${shortcut?'aria-keyshortcuts="'+shortcut+'"':''}>${inside}</button>`
  }
  dock.innerHTML=`<div class="player-top">
    <span class="player-status" role="status"></span>
    ${button('back','上一节',icon('left',15)+'上节','ArrowLeft')}
    ${button('forward','下一节','下节'+icon('right',15),'ArrowRight')}
    ${button('exit','退出播放',icon('close',19),'Escape')}
  </div>
  <div class="player-keys">
    ${button('sound','静音',on)}
    ${button('prev','上一段',next,'ArrowUp')}
    ${button('pause','暂停',pauseIcon,'Space')}
    ${button('next','下一段',next,'ArrowDown')}
    <label class="player-speed"><select aria-label="播放倍速">${[.75,1,1.25,1.5,1.75,2].map(n=>`<option value="${n}">${n}×</option>`).join('')}</select>${icon('down',14)}</label>
  </div>`
  const key=name=>dock.querySelector(`[data-play="${name}"]`)
  const status=dock.querySelector('.player-status'),speed=dock.querySelector('select')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const rate=()=>boost?2:Number(speed.value)
  const cue=()=>cues[index]
  let session,article,cues=[],pages,page,index,offset,playback
  let paused,muted,reason,boost,ended,marked
  let frame,ownY,settling,gesture,holdTimer,swipe,turning,slide
  speed.value='1'

  function setButton(name,label,content){
    const control=key(name)
    if(control.title===label)return
    control.title=label
    control.setAttribute('aria-label',label)
    control.innerHTML=content
  }
  function message(){
    if(!cue())return '正在翻页…'
    if(cue().lab)return '试一试 · 上滑继续'
    if(ended)return '已读到最后'
    if(paused)return '已暂停'
    if(boost)return '快读中 · 2×'
    if(reason)return reason+' · 静音中'
    const last=cue().block===cues.at(-1).block
    const hint=last&&pages[page+1]?'上滑换节':index===0?'上滑跳段':'长按 2×'
    return (muted?'静音跟读':'朗读中')+' · '+hint
  }
  function render(){
    const lab=cue()?.lab
    const label=message()
    if(status.textContent!==label)status.textContent=label
    dock.classList.toggle('is-lab',!!lab)
    dock.classList.toggle('is-boost',boost)
    dock.classList.toggle('is-retry',!!reason)
    setButton('pause',lab?'继续阅读':ended?'重读本节':paused?'继续播放':'暂停',lab?play+'继续':paused?play:pauseIcon)
    setButton('sound',muted?reason?'重试朗读':'开启声音':'静音',muted?off:on)
    key('sound').setAttribute('aria-pressed',String(muted))
    key('back').disabled=!cue()||page===0
    key('forward').disabled=!cue()||page===pages.length-1
    key('prev').disabled=!cue()||index===0
    key('next').disabled=!cue()||cue().block===cues.at(-1).block&&page===pages.length-1
    key('pause').disabled=!cue()
  }

  function viewport(){
    const top=document.querySelector('.top').getBoundingClientRect().bottom+12
    const bottom=dock.getBoundingClientRect().top-12
    return {top,bottom,height:bottom-top,center:(top+bottom)/2}
  }
  function layout(){
    if(!article)return
    const rect=article.getBoundingClientRect()
    dock.style.left=rect.left+rect.width/2+'px'
    root.style.setProperty('--player-space',Math.ceil(innerHeight-dock.getBoundingClientRect().top+14)+'px')
  }
  function nearest(){
    if(scrollY<8)return 0
    const {center}=viewport()
    let distance=Infinity,match=0
    cues.forEach((item,i)=>{
      const rect=(item.range||item.el).getBoundingClientRect()
      const d=item.lab?Math.max(0,rect.top-center,center-rect.bottom):Math.abs((rect.top+rect.bottom)/2-center)
      if(d<distance){distance=d;match=i}
    })
    return match
  }
  function center(manual=false){
    cancelAnimationFrame(frame)
    const {top,height,center:middle}=viewport()
    const {block,range,lab}=cue()
    const box=block.getBoundingClientRect()
    const rect=lab||block.matches('.plate')&&box.height<=height?box:range.getBoundingClientRect()
    if(manual&&lab&&box.height>height&&box.top<=top)return
    // 读者可以继续向下看笔记、参考资料和书末按钮，不把末段强拉回屏幕中央。
    if(manual&&block===cues.at(-1).block&&rect.bottom<middle)return
    const delta=rect.height>height?rect.top-top:rect.top+rect.height/2-middle
    const y=scrollY, start=performance.now()
    const target=Math.max(0,Math.min(root.scrollHeight-innerHeight,y+delta))
    if(Math.abs(target-y)<2)return
    function move(){
      const t=reduced.matches?1:Math.min(1,(performance.now()-start)/260)
      window.scrollTo(0,y+(target-y)*(1-(1-t)**3))
      ownY=scrollY
      if(t<1)frame=requestAnimationFrame(move)
    }
    move()
  }
  // 图解展开、重试或横竖屏切换后，仍然装得下才重新居中。
  const labSize=new ResizeObserver(()=>{
    if(!cue()?.lab||gesture||settling||cue().el.querySelector('input:focus,textarea:focus'))return
    if(cue().el.getBoundingClientRect().height<=viewport().height)center()
  })
  function unmark(){
    labSize.disconnect()
    CSS.highlights?.delete('read-along')
    marked?.classList.remove('reading-now')
    marked=null
  }
  function highlight(){
    unmark()
    marked=cue().el
    marked.classList.add('reading-now')
    if(cue().lab)labSize.observe(marked)
    if(cue().range&&CSS.highlights)CSS.highlights.set('read-along',new Highlight(cue().range))
  }
  function silence(){
    if(playback)offset=playback.stop()
    playback=null
  }
  function speak(){
    if(!cue()||paused||cue().lab||settling)return
    // 部分引擎在 speak 返回前就报错，静音接手后不能被旧句的返回值覆盖。
    const current=playback={}
    current.stop=narrate(cue().text,offset,rate(),muted,()=>{
      playback=null
      if(index+1<cues.length)seek(index+1)
      else if(pages[page+1])turn(1)
      else{ended=paused=true;render()}
    },(message,at)=>{
      playback=null
      offset=at
      muted=true
      reason=message
      render()
      speak()
    })
  }
  function seek(i,manual=false){
    silence()
    slide?.cancel()
    clearTimeout(settling)
    settling=swipe=null
    index=i
    offset=0
    ended=false
    render()
    highlight()
    center(manual)
    speak()
  }
  function turn(direction){
    if(!cue()||!pages[page+direction])return
    silence()
    turning=direction
    location.hash=pages[page+direction]
  }
  function step(direction){
    if(!cue())return
    let i=index
    while(cues[i]&&cues[i].block===cue().block)i+=direction
    if(!cues[i]){
      if(direction<0)seek(0)
      else if(pages[page+1])turn(1)
      return
    }
    while(i>0&&cues[i-1].block===cues[i].block)i--
    seek(i)
  }
  function pause(){
    if(!session)return
    silence()
    paused=true
    clearTimeout(settling)
    settling=swipe=null
    release()
    render()
  }
  function toggle(){
    if(!cue())return
    if(cue().lab){paused=false;step(1)}
    else if(ended){paused=false;seek(0)}
    else if(paused){paused=false;render();center();speak()}
    else pause()
  }
  function changeSpeed(){
    silence()
    render()
    speak()
  }
  speed.onchange=changeSpeed
  dock.onclick=e=>{
    const action=e.target.closest('button')?.dataset.play
    if(action==='exit')exit()
    if(action==='pause')toggle()
    if(action==='sound'){
      muted=!muted
      reason=''
      changeSpeed()
    }
    if(action==='prev'||action==='next')step(action==='prev'?-1:1)
    if(action==='back'||action==='forward')turn(action==='back'?-1:1)
  }

  // 让浏览器处理普通拖动和惯性。只在松手且停止滚动后，按可用视口重找句子。
  function settle(){
    clearTimeout(settling)
    settling=setTimeout(()=>{
      if(gesture)return
      settling=null
      const from=swipe
      swipe=null
      const i=nearest()
      if(from && (from.step||cues[i].block===cue().block))step(1)
      else seek(i,true)
    },170)
  }
  function scroll(){
    if(!cue()||Math.abs(scrollY-ownY)<1||document.querySelector('dialog[open],textarea:focus,input:focus:not([type=range])'))return
    ownY=scrollY
    slide?.cancel()
    cancelAnimationFrame(frame)
    silence()
    settle()
  }
  const controls='a,button,input,select,textarea,summary,label,canvas,video,[role=button],[role=slider],[contenteditable],.toc,.ix-nav'
  function release(){
    clearTimeout(holdTimer)
    gesture=null
    if(boost){
      boost=false
      changeSpeed()
    }
    if(settling)settle()
  }
  function press(e){
    if(e.touches?.length>1)return release()
    if(!cue()||e.target.closest(controls))return
    const point=e.touches?.[0]||e
    clearTimeout(holdTimer)
    gesture={x:point.clientX,y:point.clientY}
    if(cue().lab||paused||settling||e.target.closest('#demo,.ix-lab'))return
    holdTimer=setTimeout(()=>{
      gesture.held=true
      boost=true
      changeSpeed()
    },410)
  }
  function drag(e){
    if(!gesture)return
    const point=e.touches?.[0]||e
    const dx=Math.abs(point.clientX-gesture.x),up=gesture.y-point.clientY
    if(Math.max(dx,Math.abs(up))<9)return
    clearTimeout(holdTimer)
    if(e.touches&&Math.abs(up)>dx)cancelAnimationFrame(frame)
    if(boost){
      boost=false
      changeSpeed()
    }
    if(!e.touches||!cue())return
    if(gesture.held)return
    if(up>dx*1.25){
      const last=cue().block===cues.at(-1).block&&pages[page+1]
      const visible=cue().lab&&cue().el.getBoundingClientRect().bottom<=viewport().bottom+3
      // 完整看过图解才能上滑离开。特长的图解中间仍然能原生滚动。
      if((last||visible)&&e.cancelable){
        e.preventDefault()
        gesture.step=true
      }
    }
  }
  function lift(e){
    if(!gesture)return
    const point=e.changedTouches?.[0]
    if(point&&cue()&&!gesture.held){
      const dy=gesture.y-point.clientY,dx=Math.abs(gesture.x-point.clientX)
      if(dy>Math.max(40,dx*1.35)&&!key('next').disabled){
        const box=cue().el.getBoundingClientRect(),view=viewport()
        if(!cue().lab||gesture.step||box.height<=view.height||box.bottom<view.center){
          swipe={step:gesture.step||cue().lab}
          silence()
          settle()
        }
      }
    }
    release()
  }
  function keyboard(e){
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!cue()||document.querySelector('dialog[open]'))return
    if(e.target.closest('select,input,textarea,[contenteditable],#demo,.ix-lab'))return
    if(e.key==='Escape'){e.preventDefault();exit();return}
    if(!dock.contains(e.target)&&e.target.closest(controls))return
    if(e.key===' '&&e.target.closest('button'))return
    const action={ArrowDown:()=>step(1),ArrowUp:()=>step(-1),ArrowRight:()=>turn(1),ArrowLeft:()=>turn(-1),' ':toggle}
    if(Object.hasOwn(action,e.key)){
      e.preventDefault()
      if(!e.repeat)action[e.key]()
    }
  }

  function clearPage(){
    silence()
    unmark()
    slide?.cancel()
    slide=null
    cancelAnimationFrame(frame)
    clearTimeout(settling)
    clearTimeout(holdTimer)
    gesture=settling=swipe=article=null
    boost=false
    cues=[]
  }
  function leave(path){
    if(!session)return
    if(!lessons.includes(path)&&!entries.includes(path))return exit()
    clearPage()
    render()
  }
  function ready(initial=false){
    if(!session)return
    article=main.querySelector('article')
    pages=article.matches('.ix-entry')?entries:lessons
    page=pages.indexOf(main.dataset.page)
    cues=readingOrder(article)
    const term=pages===entries
    setButton('back',term?'上一个词条':'上一节',icon('left',15)+(term?'上个':'上节'))
    setButton('forward',term?'下一个词条':'下一节',(term?'下个':'下节')+icon('right',15))
    layout()
    ownY=scrollY
    seek(initial?nearest():0,initial)
    if(turning&&!reduced.matches){
      slide=article.animate([{transform:`translateY(${turning*32}vh)`},{transform:'none'}],
        {duration:280,easing:'cubic-bezier(.18,.8,.3,1)'})
    }
    turning=0
  }
  function exit(){
    if(!session)return
    session.abort()
    session=null
    clearPage()
    turning=0
    dock.remove()
    root.classList.remove('playing')
    root.style.removeProperty('--player-space')
    document.querySelector('.listen')?.focus({preventScroll:true})
  }
  function start(){
    if(session)return
    session=new AbortController()
    const listen=(target,event,fn,passive=true)=>target.addEventListener(event,fn,{passive,signal:session.signal})
    paused=muted=boost=ended=false
    reason=''
    document.body.append(dock)
    root.classList.add('playing')
    ready(true)
    key('pause').focus({preventScroll:true})
    listen(window,'scroll',scroll)
    listen(window,'wheel',e=>{
      if(!cue()||!main.contains(e.target)||e.target.closest(controls))return
      cancelAnimationFrame(frame)
      if(e.deltaY>0&&cue().block===cues.at(-1).block&&scrollY+innerHeight>=root.scrollHeight-1)turn(1)
    })
    listen(main,'touchstart',press)
    listen(main,'touchmove',drag,false)
    listen(window,'touchend',lift)
    listen(window,'touchcancel',release)
    listen(main,'pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)press(e)})
    listen(window,'pointermove',e=>{if(e.pointerType==='mouse')drag(e)})
    listen(window,'pointerup',e=>{if(e.pointerType==='mouse')release()})
    listen(window,'pointercancel',e=>{if(e.pointerType==='mouse')release()})
    listen(window,'blur',release)
    listen(window,'pagehide',pause)
    listen(document,'visibilitychange',()=>{if(document.hidden)pause()})
    listen(main,'focusin',e=>{
      if(!cue()?.lab&&e.target.matches('textarea,input:not([type=range]),[contenteditable]'))pause()
    })
    listen(document,'keydown',keyboard,false)
    listen(window,'resize',()=>{
      if(!cue())return
      layout()
      if(!settling&&!gesture&&!paused)center(true)
    })
  }
  return {start,exit,leave,ready,pause}
}
})()
