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
    // 句子和词都可能跨过粗体、代码或链接。用同一份 UTF-16 偏移表，不重建段落。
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
          const base=match.index+from
          const rangeFor=(start,end)=>{
            const range=document.createRange()
            range.setStart(...point(base+start))
            range.setEnd(...point(base+end,true))
            return range
          }
          cues.push({block,el,range:rangeFor(0,phrase.length),rangeFor,text:phrase})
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

// 只为正在读的短句分词。老浏览器保留英文单词和数字，汉字按字推进。
let segmenter
function wordsOf(text){
  if(typeof Intl.Segmenter==='function'){
    segmenter??=new Intl.Segmenter('zh-CN',{granularity:'word'})
    // 有的引擎把标点前的汉字也标为 isWordLike=false，例如「项目，入口。」。
    return Array.from(segmenter.segment(text)).filter(w=>/[\p{L}\p{N}]/u.test(w.segment))
      .map(w=>({start:w.index,end:w.index+w.segment.length}))
  }
  return Array.from(text.matchAll(/[\p{Script=Latin}\p{N}]+|\p{L}/gu),m=>({start:m.index,end:m.index+m[0].length}))
}

// 原生词界有时包含逗号，有时只报起点。句界、空白和标点都不应点亮整句。
function boundaryWord({text,words},first,e){
  const start=first+e.charIndex
  if(e.name==='sentence'||!Number.isInteger(e.charIndex)||e.charIndex<0||start>=text.length)return
  const token=words.find(w=>w.start<=start&&start<w.end)
  // 逐字回调也显示所在的词。若是从词中接读，保留引擎实际给出的起点。
  if(e.charLength===1&&token&&token.start>=first)return token
  if(Number.isInteger(e.charLength)&&e.charLength>0&&start+e.charLength<=text.length){
    const part=text.slice(start,start+e.charLength)
    const body=part.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'')
    if(!body)return
    const at=start+part.indexOf(body)
    if(words.length<2||at>words[0].start||at+body.length<words.at(-1).end)return {start:at,end:at+body.length}
  }
  return token
}

function chineseVoices(synth){
  const voices=synth.getVoices()
  const score=v=>(v.localService?4:0)+(/(?:^|[-_])(CN|Hans|SG)(?:[-_]|$)/i.test(v.lang)?2:0)+(v.default?1:0)
  return {listed:voices.length,choices:voices.filter(v=>/^(zh|cmn)(-|_|$)/i.test(v.lang))
    .sort((a,b)=>score(b)-score(a))}
}

// 同一时刻只有一个有效的短句。语音边界优先，缺失时按词首计时，不逐帧改写正文。
function narrate(item,offset,rate,{quiet,alternate,waitForVoices,word,started,done,failed}){
  const {text,words}=item
  const first=Math.floor(offset)
  const interval=Math.max(205,850/text.length)/rate
  let since,position=offset,live=true,alarm,tick,synth,utterance
  function cursor(){
    const elapsed=since==null?0:performance.now()-since
    return Math.min(text.length-.01,position+Math.max(0,elapsed)/interval)
  }
  function estimate(advance=false){
    if(!live)return
    const at=cursor()
    if(advance)word(words.findLast(w=>w.start<=at)||words[0])
    const next=words.find(w=>w.start>at)
    if(next)tick=setTimeout(estimate,Math.ceil((next.start-at)*interval),true)
  }
  function stop(cancel=true){
    const at=cursor()
    if(live){
      live=false
      clearTimeout(alarm)
      clearTimeout(tick)
      synth?.removeEventListener?.('voiceschanged',voicesChanged)
      // cancel 可能同步触发旧 error，也可能在下一句话的 start 之后才回调。
      if(cancel&&utterance)try{synth.cancel()}catch{}
    }
    return at
  }
  function finish(){
    if(!live)return
    stop(false)
    done()
  }
  function fail(reason,retry=true){
    if(live)failed(reason,stop(),retry)
  }
  function begin(){
    if(!live||since!=null)return
    since=performance.now()
    clearTimeout(alarm)
    alarm=setTimeout(()=>fail('朗读超时'),6000+utterance.text.length*interval*2)
    started()
    estimate()
  }
  function boundary(e){
    if(!live)return
    const current=boundaryWord(item,first,e)
    if(!current||current.start<position)return
    begin()
    clearTimeout(tick)
    word(current)
    // 先给下一次原生边界留出余量，只有事件中断才从该词继续估算。
    position=current.start
    since=performance.now()+Math.max(650/rate,(current.end-current.start)*interval*.65)
    const next=words.find(w=>w.start>=current.end)
    if(next)tick=setTimeout(estimate,Math.ceil(since-performance.now()+(next.start-position)*interval),true)
  }
  function voicesChanged(){choose(false)}
  function choose(timeout){
    if(!live||utterance)return
    try{
      const {listed,choices}=chineseVoices(synth)
      if(!choices.length&&!timeout&&(listed||waitForVoices))return
      clearTimeout(alarm)
      synth.removeEventListener?.('voiceschanged',voicesChanged)
      if(listed&&!choices.length)return fail('无中文语音',false)
      // 换一个中文音色，只有一个或引擎不列出音色时交给系统按语言选择。
      const voice=choices[alternate?1:0]
      utterance=new SpeechSynthesisUtterance(text.slice(first))
      if(voice)utterance.voice=voice
      utterance.lang=voice?.lang||'zh-CN'
      utterance.rate=rate
      utterance.volume=1
      utterance.onstart=begin
      utterance.onboundary=boundary
      // 有的服务没有报错，直接用零时长结束。避免无声地跳过整段。
      const requested=performance.now()
      utterance.onend=e=>{
        if(since==null||e?.elapsedTime===0&&performance.now()-requested<80)fail('语音未启动')
        else finish()
      }
      utterance.onerror=e=>e.error==='not-allowed'?fail('朗读受限',false):fail('语音不可用')
      alarm=setTimeout(()=>fail('语音未启动'),3500)
      if(synth.paused)synth.resume()
      synth.speak(utterance)
    }catch{fail('语音不可用')}
  }
  if(quiet||!words.length){
    since=performance.now()
    estimate()
    alarm=setTimeout(finish,(text.length-offset)*interval)
  }else{
    try{
      synth=window.speechSynthesis
      if(!synth||!window.SpeechSynthesisUtterance)throw Error()
      // 首次枚举可能为空或只列出了外语。无事件时再查一次，不能一直等。
      synth.addEventListener?.('voiceschanged',voicesChanged)
      alarm=setTimeout(()=>choose(true),1400)
      choose(false)
    }catch{fail('语音不可用',false)}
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

window.createPlayer=({main,icon,toast,lessons,entries})=>{
  const root=document.documentElement
  const highlights=window.Highlight&&CSS.highlights
  const dock=document.createElement('section')
  dock.className='player'
  dock.setAttribute('aria-label','跟读播放器')
  function button(action,label,inside,shortcut=''){
    return `<button type="button" data-play="${action}" aria-label="${label}" title="${label}" ${shortcut?'aria-keyshortcuts="'+shortcut+'"':''}>${inside}</button>`
  }
  dock.innerHTML=`<div class="player-top">
    <span class="player-status" role="status"></span>
    ${button('retry','没声音？换个音色重试','没声音？')}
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
  let paused,muted,reason,boost,ended,marked,starting,alternate,activeWord,firstRequest
  const quiet=()=>muted||!!reason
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
    if(reason)return reason+' · 静音中'
    if(starting&&!muted)return '正在启动语音…'
    if(boost)return muted?'静音跟读 · 2×':'快读中 · 2×'
    return muted?'静音跟读':'朗读中'
  }
  function render(){
    const lab=cue()?.lab
    const label=message()
    if(status.textContent!==label)status.textContent=label
    const reading=cue()&&!lab&&!paused&&!boost&&!reason&&!starting
    const last=reading&&cue().block===cues.at(-1).block
    const hint=last&&pages[page+1]?'上滑换节':index===0?'上滑跳段':'长按 2×'
    status.dataset.hint=reading?hint:''
    dock.classList.toggle('is-lab',!!lab)
    dock.classList.toggle('is-boost',boost)
    dock.classList.toggle('is-retry',!!reason)
    setButton('pause',lab?'继续阅读':ended?'重读本节':paused?'继续播放':'暂停',lab?play+'继续':paused?play:pauseIcon)
    setButton('sound',reason?'重试朗读':muted?'开启声音':'静音',quiet()?off:on)
    key('sound').setAttribute('aria-pressed',String(quiet()))
    key('retry').hidden=!reading||muted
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
    highlights?.delete('read-along')
    highlights?.delete('read-word')
    if(!highlights)marked?.querySelectorAll('.reading-cursor').forEach(el=>el.remove())
    activeWord=null
    marked?.classList.remove('reading-now')
    marked=null
  }
  function markWord(word,force=false){
    if(!word||!force&&word.start===activeWord?.start&&word.end===activeWord.end)return
    activeWord=word
    const range=cue().rangeFor(word.start,word.end)
    if(highlights){
      const highlight=new Highlight(range)
      highlight.priority=1
      highlights.set('read-word',highlight)
    }else{
      // 老浏览器叠加不挡点击的色块，不拆开链接、粗体或原文节点。
      marked.querySelectorAll('.reading-cursor').forEach(el=>el.remove())
      const box=marked.getBoundingClientRect()
      for(const rect of range.getClientRects()){
        const cursor=document.createElement('span')
        cursor.className='reading-cursor'
        cursor.setAttribute('aria-hidden','true')
        cursor.style.cssText=`left:${rect.left-box.left-marked.clientLeft}px;top:${rect.top-box.top-marked.clientTop}px;width:${rect.width}px;height:${rect.height}px`
        marked.append(cursor)
      }
    }
  }
  function highlight(){
    unmark()
    const item=cue()
    marked=item.el
    marked.classList.add('reading-now')
    if(item.lab)return labSize.observe(marked)
    if(highlights)highlights.set('read-along',new Highlight(item.range))
    item.words??=wordsOf(item.text)
    markWord(item.words[0])
  }
  function silence(){
    if(playback)offset=playback.stop()
    playback=null
  }
  function speak(retried=false){
    if(!cue()||paused||cue().lab||settling)return
    // 重新发声从高亮词首接读。静音计时则保留小数进度，避免反复改速卡在同一个词。
    if(!quiet()&&offset>0&&activeWord)offset=activeWord.start
    // 永远不列出音色的设备只等一次。之后点重试或开声要在手势内直接按语言发声。
    const waitForVoices=firstRequest
    if(!quiet())firstRequest=false
    // 部分引擎在 speak 返回前就报错，静音接手后不能被旧句的返回值覆盖。
    const current=playback={}
    current.stop=narrate(cue(),offset,rate(),{
      quiet:quiet(),alternate,waitForVoices,word:markWord,
      started(){if(starting){starting=false;render()}},
      done(){
        playback=null
        if(index+1<cues.length)seek(index+1)
        else if(pages[page+1])turn(1)
        else{ended=paused=true;render()}
      },
      failed(message,at,retry){
        playback=null
        offset=at
        if(retry&&!retried){
          alternate=!alternate
          starting=true
          render()
          return speak(true)
        }
        reason=message
        starting=false
        render()
        speak()
      }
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
    if(action==='sound'||action==='retry'){
      if(action==='retry'){
        alternate=!alternate
        toast('请同时检查设备音量和静音开关')
      }
      if(reason)alternate=false
      muted=action==='sound'&&!quiet()
      reason=''
      starting=!muted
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
    paused=muted=boost=ended=alternate=false
    starting=firstRequest=true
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
      if(!highlights)markWord(activeWord,true)
      if(!settling&&!gesture&&!paused)center(true)
    })
  }
  return {start,exit,leave,ready,pause}
}
})()
