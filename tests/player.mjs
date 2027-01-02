// 浏览器真实布局、触摸和计时。语音事件可控，便于重放取消后的迟到回调，不要求 CI 安装音色。
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from 'playwright-core'
import { output } from '../build.mjs'

const root=new URL('../',import.meta.url)
const web='http://book.test/ui-intro/'
const engine=process.env.PLAYER_BROWSER||'chrome'
assert(['chrome','webkit','firefox'].includes(engine),'PLAYER_BROWSER 仅支持 chrome、webkit 或 firefox')
const browser=engine==='chrome'?
  await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{channel:'chrome'}):
  await ({webkit,firefox})[engine].launch()
const button=name=>'[data-play="'+name+'"]'
const word=page=>page.evaluate(()=>CSS.highlights.get('read-word')?.values().next().value.toString())

// WebKit 的自动滚入视口会把已可见的顶栏再滚动一次，进而触发正文跳段。
async function clickTool(page,selector){
  const box=await page.locator(selector).boundingBox()
  assert(box&&box.y>=0&&box.y+box.height<=page.viewportSize().height)
  await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
}

function fakeSpeech(){
  const synth=Object.assign(new EventTarget(),{
    calls:[],mode:'normal',overlap:false,gestures:[],paused:false,
    getVoices(){
      if(this.mode==='empty')return []
      if(this.mode==='regional')return [
        {lang:'en-US',default:true,localService:true},{lang:'zh-TW',localService:true},
        {lang:'zh-CN',localService:false},{lang:'cmn_Hans_CN',localService:true}
      ]
      if(this.mode==='local')return [{lang:'zh-CN',localService:false},{lang:'zh-TW',localService:true}]
      return this.mode==='english'?[{lang:'en-US'}]:[{lang:'en-US'},{lang:'zh-TW'},{lang:'zh-CN',localService:true}]
    },
    resume(){this.paused=false},
    speak(u){
      if(this.active)this.overlap=true
      this.active=u
      this.gestures.push({text:u.text,event:window.event?.type})
      if(!u.text.trim())return
      this.calls.push(u)
      if(this.mode==='blocked')return u.onerror({error:'not-allowed'})
      if(this.mode==='broken'&&u.voice?.lang==='zh-CN')return u.onerror({error:'voice-unavailable'})
      if(this.mode==='silent')return u.onend()
      if(this.mode==='stalled'||this.paused)return
      u.onstart()
      if(this.mode==='instant')u.onend({elapsedTime:0})
    },
    cancel(){
      const previous=this.active
      this.active=null
      previous?.onerror?.({error:'interrupted'})
    },
    end(){
      const current=this.active
      this.active=null
      current.onend()
    },
    late(){
      for(const old of this.calls){
        if(old===this.active)continue
        old.onstart()
        old.onboundary({charIndex:9})
        old.onerror({error:'interrupted'})
        old.onend()
      }
    }
  })
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(text){this.text=text}}})
  Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true})
}
async function open({width=1280,height=850,offline=false,motion=false}={}){
  const mobile=width<=450
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile&&engine!=='firefox',
    reducedMotion:motion?'no-preference':'reduce',colorScheme:mobile?'dark':'light'})
  page.setDefaultTimeout(6000)
  const requests=[],errors=[],gates=new Map()
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(fakeSpeech)
  await page.route('**/*',async route=>{
    const url=route.request().url()
    if(url.startsWith('file:'))return route.continue()
    const path=url.slice(web.length)
    requests.push(path)
    if(offline||!url.startsWith(web))return route.abort()
    const gate=gates.get(path)
    gates.delete(path)
    if(await gate==='fail')return route.abort()
    await route.fulfill({path:fileURLToPath(new URL(path,root))})
  })
  const hold=path=>{
    const gate=Promise.withResolvers()
    gates.set(path,gate.promise)
    return gate.resolve
  }
  await page.context().setOffline(offline)
  const ready=id=>page.waitForSelector('#content[data-page="'+id+'"]')
  async function go(id){
    await page.goto((offline?new URL(output,root).href:web+'index.html')+'#'+id)
    await ready(id)
  }
  const tap=selector=>mobile?page.tap(selector):page.click(selector)
  const key=name=>tap(button(name))
  async function start(){
    if(mobile)await tap('.listen')
    else await clickTool(page,'.listen')
    await page.waitForSelector('.player')
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  }
  async function close(){
    if(offline)assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    assert(!await page.evaluate(()=>speechSynthesis?.overlap))
    await page.close()
  }
  return {page,ready,go,key,start,close,hold,requests}
}

async function speech(offline){
  const {page:p,go,key,start,close,requests}=await open({offline})
  await go('1-1')
  assert(!requests.includes('player.js')&&!requests.includes('player.css'))
  await p.fill('#note','我的私密笔记 <不能朗读>')
  await p.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)})
  await start()
  const current=()=>p.evaluate(()=>speechSynthesis.active?.text)
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('guide:v1')))
  const highlighted=()=>p.evaluate(()=>CSS.highlights.get('read-along')?.values().next().value.toString())
  const title=await p.innerText('article h1')
  assert.equal(await current(),title)
  assert.equal(await highlighted(),title)
  assert.equal(await word(p),'UI')
  assert.equal(await p.evaluate(()=>speechSynthesis.gestures[0].event),'click')
  assert.equal(await p.evaluate(()=>speechSynthesis.active.volume),1)
  assert.equal(await p.evaluate(()=>speechSynthesis.active.voice.lang),'zh-CN')
  assert(await p.isDisabled(button('back'))&&await p.isDisabled(button('prev')))
  await p.evaluate(()=>{
    speechSynthesis.active.onboundary({charIndex:5,charLength:3})
    document.querySelector('[data-play=pause]').click()
    speechSynthesis.late()
  })
  assert.equal(await current(),undefined)
  assert.equal(await word(p),'UE','词界含标点时只标出单词，暂停后保留原词')
  assert.equal(await p.getAttribute(button('pause'),'aria-label'),'继续播放')
  await key('pause')
  assert.equal(await current(),title.slice(5))
  await p.evaluate(()=>{
    const u=speechSynthesis.active
    u.onboundary({name:'word',charIndex:5,charLength:0})
    u.onboundary({name:'sentence',charIndex:0,charLength:u.text.length})
    u.onboundary({name:'word',charIndex:97})
  })
  assert.equal(await word(p),'哪里','接读的词界使用句中偏移，忽略句界和越界事件')
  await p.evaluate(()=>speechSynthesis.end())
  assert.equal(await current(),'欢迎来到星星面包房。')
  assert.equal(await word(p),'欢迎')
  await p.evaluate(()=>speechSynthesis.end())
  const sentence=await current()
  await p.evaluate(()=>speechSynthesis.active.onboundary({charIndex:4,charLength:2}))
  await p.selectOption('.player select','1.5')
  assert.equal(await p.evaluate(()=>speechSynthesis.active.rate),1.5)
  assert.equal(await current(),sentence.slice(4))
  assert.equal(await word(p),'分钟')
  await key('sound')
  assert.equal(await current(),undefined)
  await p.waitForFunction(()=>CSS.highlights.get('read-word').values().next().value.toString()==='想')
  await key('sound')
  assert((await current()).length<sentence.length-4&&sentence.endsWith(await current()))
  assert.equal(await highlighted(),sentence)
  const spoken=await current()
  await p.evaluate(()=>speechSynthesis.late())
  assert.equal(await current(),spoken)
  await p.evaluate(()=>{while(speechSynthesis.active)speechSynthesis.end()})
  assert(await p.isVisible('figure.reading-now'))
  assert.equal(await word(p),undefined)
  const aligned=()=>p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    const box=rect('article>figure')
    return Math.abs(box.top+box.bottom-rect('.top').bottom-rect('.player').top)<3
  })
  assert(await aligned())
  await p.click('.lv-pick button:last-child')
  await p.click('.lv-buy')
  assert.match(await p.innerText('.lv-msg'),/下单成功/)
  assert.equal(await current(),undefined)
  await key('pause')
  assert.equal(await current(),'看得见、碰得到的部分')
  await p.evaluate(()=>speechSynthesis.end())
  const old=await current()
  await clickTool(p,'.theme-switch')
  assert.equal(await current(),old)
  await p.keyboard.press('Control+k')
  await p.waitForSelector('#filter')
  assert.equal(await current(),undefined)
  await p.keyboard.press('Escape')
  await key('pause')
  await p.keyboard.press('ArrowDown')
  assert.equal(await current(),'从进店到吃上第一口')
  await p.keyboard.press('ArrowUp')
  assert.equal(await current(),'看得见、碰得到的部分')
  await p.keyboard.press('Escape')
  await p.evaluate(()=>speechSynthesis.late())
  assert.equal(await p.locator('.reading-now,.player').count(),0)
  assert.equal(await highlighted(),undefined)
  assert.equal(await word(p),undefined)
  assert.equal(await current(),undefined)
  assert.equal(await p.evaluate(()=>document.activeElement.matches('.listen')),true)
  assert.match(await p.innerText('.lv-msg'),/下单成功/)
  assert.deepEqual((await state()).done,[])
  assert.equal((await state()).notes['1-1'],'我的私密笔记 <不能朗读>')
  // 已读到很后面再开播，测试起点和再次滚动都按实际视口决定。
  await p.evaluate(()=>document.querySelector('.words section:last-child p').scrollIntoView({block:'center'}))
  await start()
  assert(await p.isVisible('.words section:last-child .reading-now'))
  await p.evaluate(()=>document.querySelector('.words section:first-child p').scrollIntoView({block:'center'}))
  await p.waitForSelector('.words section:first-child .reading-now')
  assert((await p.innerText('.words section:first-child')).includes(await current()))
  const now=await current()
  await p.evaluate(()=>speechSynthesis.late())
  assert.equal(await current(),now)
  await p.fill('#note','测试继续编辑')
  assert.equal(await current(),undefined)
  await p.click('.saved')
  await p.waitForSelector('.collection-head')
  await p.evaluate(()=>speechSynthesis.late())
  assert(!await p.locator('.listen,.player').count())
  assert.equal(await p.evaluate(()=>speechSynthesis.calls.some(u=>/笔记|不能朗读/.test(u.text))),false)
  await close()
  console.log(offline?'断网单文件':'网页','· 声音接续、迟到事件、图解、定位、主题、搜索与退出通过')
}
async function quiet(){
  const {page:p,go,start,key,ready,close}=await open({width:375,height:730,offline:true})
  await go('7-6')
  await p.evaluate(()=>speechSynthesis.mode='blocked')
  await start()
  assert.match(await p.innerText('.player-status'),/受限.*静音/)
  assert.equal(await p.getAttribute(button('sound'),'aria-label'),'重试朗读')
  await p.selectOption('.player select','2')
  await p.waitForSelector('.intro.reading-now')
  await key('pause')
  const text=()=>p.evaluate(()=>CSS.highlights.get('read-along').values().next().value.toString())
  const before=await text()
  const frozen=await word(p)
  await p.waitForTimeout(900)
  assert.equal(await text(),before)
  assert.equal(await word(p),frozen)
  await p.evaluate(()=>speechSynthesis.mode='local')
  await key('sound')
  assert(!await p.evaluate(()=>speechSynthesis.active))
  await key('pause')
  assert(before.endsWith(await p.evaluate(()=>speechSynthesis.active.text)))
  assert.equal(await p.evaluate(()=>speechSynthesis.active.voice.localService),true)
  await key('sound')
  await key('forward')
  await ready('8-1')
  assert(await p.isVisible('h1.reading-now'))
  assert.match(await p.innerText('.player-status'),/静音跟读/)
  assert.equal(await p.inputValue('.player select'),'2')
  await p.waitForSelector('.intro.reading-now')
  await p.evaluate(()=>speechSynthesis.mode='english')
  await key('sound')
  await p.waitForFunction(()=>document.querySelector('.player-status').textContent.includes('无中文语音'))
  await p.evaluate(()=>speechSynthesis.mode='stalled')
  await key('sound')
  await p.waitForFunction(()=>document.querySelector('.player-status').textContent.includes('语音未启动'),null,{timeout:9000})
  await p.evaluate(()=>speechSynthesis.late())
  assert.equal(await p.getAttribute(button('sound'),'aria-pressed'),'true')
  await key('exit')
  await p.evaluate(()=>Object.defineProperty(window,'speechSynthesis',{value:null}))
  await start()
  await p.waitForFunction(()=>document.querySelector('.player-status').textContent.includes('语音不可用'))
  await key('exit')
  await close()
  console.log('断网单文件 · 浏览器拦截、语音缺失、超时、重试及无声跨章推进通过')
}

async function startup(offline){
  const {page:p,go,start,key,close}=await open({width:390,height:844,offline})
  await go('1-1')
  const mode=value=>p.evaluate(value=>{
    speechSynthesis.mode=value
    speechSynthesis.dispatchEvent(new Event('voiceschanged'))
  },value)
  const voices=()=>p.evaluate(()=>speechSynthesis.calls.map(u=>u.voice?.lang))
  const sound=()=>p.getAttribute(button('sound'),'aria-label')
  await mode('empty')
  await p.evaluate(()=>speechSynthesis.paused=true)
  await start()
  assert.equal(await p.evaluate(()=>speechSynthesis.gestures[0].event),'click')
  await mode('english')
  assert.deepEqual(await voices(),[])
  assert.match(await p.innerText('.player-status'),/启动/)
  assert.equal(await sound(),'静音')
  await mode('regional')
  await mode('normal')
  assert.deepEqual(await voices(),['cmn_Hans_CN'])
  assert(!await p.evaluate(()=>speechSynthesis.paused))
  assert.match(await p.innerText('.player-status'),/朗读中/)
  await p.evaluate(()=>speechSynthesis.active.onboundary({charIndex:5,charLength:2}))
  await key('retry')
  assert.equal(await p.evaluate(()=>speechSynthesis.active.text),'UE，差在哪里？')
  assert.equal(await p.evaluate(()=>speechSynthesis.gestures.at(-1).event),'click')
  assert.equal((await voices()).at(-1),'zh-TW')
  assert.equal(await word(p),'UE')
  await key('exit')

  // 正在等音色时静音或退出，后来出现的中文音色不能擅自开声。
  await mode('empty')
  await start()
  await key('sound')
  await mode('normal')
  assert.equal(await sound(),'开启声音')
  assert(!await p.evaluate(()=>speechSynthesis.active))
  await key('exit')

  // 缓存脚本与单文件都可能先列出外语。此时仍须在本次点击内激活，再等中文到达。
  await mode('english')
  const clicks=()=>p.evaluate(()=>speechSynthesis.gestures.filter(g=>g.event==='click').length)
  const before=await clicks()
  await start()
  assert.equal(await clicks(),before+1)
  assert(!await p.evaluate(()=>speechSynthesis.active))
  await mode('regional')
  assert.equal(await p.evaluate(()=>speechSynthesis.active?.voice.lang),'cmn_Hans_CN')
  await key('exit')
  await mode('english')
  await start()
  await key('exit')
  await mode('regional')
  assert(!await p.evaluate(()=>speechSynthesis.active))
  assert.equal(await word(p),undefined)

  // 一直没有枚举列表的浏览器仍可按 lang 合成，后面的句子不必重复等音色。
  await mode('empty')
  await start()
  await p.waitForFunction(()=>speechSynthesis.active?.lang==='zh-CN')
  await p.evaluate(()=>speechSynthesis.end())
  assert.equal(await p.evaluate(()=>speechSynthesis.active.text),'欢迎来到星星面包房。')
  await key('sound')
  await key('sound')
  assert.equal(await p.evaluate(()=>speechSynthesis.active?.lang),'zh-CN')
  assert.equal(await p.evaluate(()=>speechSynthesis.gestures.at(-1).event),'click')
  await key('exit')

  await mode('broken')
  await start()
  assert.deepEqual((await voices()).slice(-2),['zh-CN','zh-TW'])
  assert.equal(await sound(),'静音','首选音色失效后自动换声，不误入静音')
  await key('exit')
  for(const failure of ['silent','instant']){
    const before=(await voices()).length
    await mode(failure)
    await start()
    assert.equal((await voices()).length,before+2,'未启动或零时长结束时只自动重试一次')
    assert.equal(await sound(),'重试朗读')
    if(failure==='silent')await key('exit')
  }
  await mode('normal')
  await key('sound')
  assert.equal(await sound(),'静音')
  assert.equal((await voices()).at(-1),'zh-CN')
  await p.evaluate(()=>speechSynthesis.late())
  assert.equal(await p.evaluate(()=>speechSynthesis.active.text),await p.innerText('article h1'))
  await key('exit')
  await close()
  console.log(offline?'断网单文件':'网页','· 首次手势、延迟音色、切换音色、失败重试与手选静音通过')
}

async function tracking(){
  const {page:p,go,start,key,close}=await open({width:375,height:730})
  await go('1-1')
  const source=await p.evaluate(()=>{
    const intro=document.querySelector('article .intro')
    intro.innerHTML='欢迎来到星<strong>星面</strong><a href="#1-2">包房</a>。'
    return intro.innerHTML
  })
  await start()
  await p.evaluate(()=>speechSynthesis.end())
  assert.equal(await word(p),'欢迎')
  await p.waitForFunction(()=>CSS.highlights.get('read-word').values().next().value.toString()==='来到')
  await p.evaluate(()=>{
    const u=speechSynthesis.active
    u.onboundary({name:'word',charIndex:4,charLength:2})
    u.onboundary({name:'word',charIndex:9,charLength:1}) // 句号
  })
  assert.equal(await word(p),'星星')
  assert(await p.evaluate(()=>{
    const words=CSS.highlights.get('read-word')
    const range=words.values().next().value
    return range.startContainer!==range.endContainer&&words.priority>CSS.highlights.get('read-along').priority
  }))
  await p.waitForTimeout(500)
  assert.equal(await word(p),'星星','收到原生词界后不抢跑')
  await p.waitForFunction(()=>CSS.highlights.get('read-word').values().next().value.toString().startsWith('面包'))
  await key('pause')
  await p.selectOption('.player select','1.5')
  await key('pause')
  assert.equal(await p.evaluate(()=>speechSynthesis.active.text),'面包房。')
  await key('exit')
  assert.equal(await p.innerHTML('article .intro'),source)
  await close()
  console.log('网页 · 无词界与中途丢事件的计时、跨粗体和链接的词、暂停后接读通过')
}

async function legacy(){
  const {page:p,go,start,key,close}=await open({width:320,height:568,offline:true})
  await go('1-1')
  await p.evaluate(()=>{
    Object.defineProperty(CSS,'highlights',{value:undefined})
    Object.defineProperty(Intl,'Segmenter',{value:undefined})
  })
  const title=await p.innerHTML('article h1')
  await start()
  const cursor=p.locator('article h1 .reading-cursor').first()
  const first=await cursor.boundingBox()
  await p.evaluate(()=>speechSynthesis.active.onboundary({charIndex:5}))
  assert((await cursor.boundingBox()).x>first.x)
  assert.equal(await cursor.evaluate(el=>getComputedStyle(el).pointerEvents),'none')
  await key('pause')
  await p.setViewportSize({width:390,height:770})
  await key('exit')
  assert.equal(await p.innerHTML('article h1'),title)
  assert(!await p.locator('.reading-cursor').count())
  await close()
  console.log('断网单文件 · 无分词器和自定义高亮时的词标记、原文保留与退出清理通过')
}

async function loading(){
  const {page:p,go,start,hold,ready,requests,key,close}=await open()
  await go('home')
  assert(!await p.locator('.listen').count())
  await go('7-6')
  assert(!requests.some(src=>src.startsWith('player.')))
  const missing=hold('player.js')
  await p.click('.listen')
  missing('fail')
  await p.waitForSelector('#notice.show')
  assert(!await p.locator('.player').count())
  assert(!await p.evaluate(()=>speechSynthesis.active))
  const late=hold('player.js')
  await p.click('.listen')
  await p.evaluate(()=>location.hash='chapters')
  await ready('chapters')
  late()
  await p.waitForFunction(()=>typeof window.createPlayer==='function')
  assert(!await p.locator('.player').count())
  await p.evaluate(()=>location.hash='7-6')
  await ready('7-6')
  await start()
  const slow=hold('chapters/agent.js')
  await key('forward')
  await p.waitForSelector('.lesson-wait')
  assert(!await p.evaluate(()=>speechSynthesis.active))
  assert(await p.isDisabled(button('pause')))
  await p.evaluate(()=>location.hash='1-1')
  await ready('1-1')
  slow()
  await p.waitForFunction(()=>window.book.agent)
  await p.evaluate(()=>speechSynthesis.late())
  assert.equal(await p.evaluate(()=>speechSynthesis.active.text),await p.innerText('article h1'))
  const fail=hold('chapters/gear.js')
  await p.evaluate(()=>location.hash='9-1')
  await p.waitForSelector('.pending')
  fail('fail')
  await p.waitForSelector('.failed [data-do=retry]')
  assert(!await p.locator('.player').count())
  await p.click('[data-do=retry]')
  await ready('9-1')
  await start()
  assert.equal(requests.filter(src=>src==='player.css').length,1)
  assert.equal(requests.filter(src=>src==='player.js').length,2)
  await close()
  console.log('网页 · 播放器按需加载、失败重试、慢速切章与迟到响应通过')
}

async function touchControls(p){
  const cdp=await p.context().newCDPSession(p)
  const event=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:y==null?[]:[{x,y}]})
  async function swipe(x,y,dy){
    await event('Start',x,y)
    for(let i=1;i<=5;i++){
      await p.waitForTimeout(40)
      await event('Move',x,y-dy*i/5)
    }
    await event('End')
  }
  return {event,swipe}
}
async function gestures(offline){
  const {page:p,go,start,key,ready,close}=await open({width:390,height:844,offline,motion:!offline})
  const {event,swipe}=await touchControls(p)
  await go('1-1')
  await start()
  await key('next')
  await key('next')
  await p.waitForFunction(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    const fig=rect('figure.reading-now')
    return Math.abs(fig.top+fig.bottom-rect('.top').bottom-rect('.player').top)<3
  })
  await p.tap('.lv-pick button:last-child')
  await p.tap('.lv-buy')
  assert.match(await p.innerText('.lv-msg'),/下单成功/)
  await swipe(30,442,145)
  await p.waitForSelector('.words section:first-child h2.reading-now')
  await p.waitForTimeout(350)
  assert.equal(await p.evaluate(()=>speechSynthesis.active.text),'看得见、碰得到的部分')
  assert(await p.evaluate(()=>document.querySelector('h2.reading-now').contains(CSS.highlights.get('read-word').values().next().value.startContainer)))
  await swipe(25,509,105)
  await p.waitForSelector('.words section:nth-child(2) .reading-now')
  await p.waitForTimeout(350)
  await p.selectOption('.player select','1.25')
  const rate=()=>p.evaluate(()=>speechSynthesis.active?.rate)
  for(const end of ['End','Cancel','blur','Move']){
    await event('Start',22,395)
    await p.waitForSelector('.player.is-boost')
    assert.equal(await rate(),2)
    if(end==='blur')await p.evaluate(()=>dispatchEvent(new Event('blur')))
    else await event(end,22,end==='Move'?318:undefined)
    if(end==='blur'||end==='Move')await event('End')
    await p.waitForSelector('.player:not(.is-boost)')
    assert.equal(await p.inputValue('.player select'),'1.25')
    // 拖动时旧声音立即停止，要等手指离开、滚动停稳后才有新的朗读。
    if(end==='Move')await p.waitForFunction(()=>speechSynthesis.active?.rate===1.25)
    assert.equal(await rate(),1.25)
    assert(await p.evaluate(()=>speechSynthesis.active.text.includes(CSS.highlights.get('read-word').values().next().value.toString())))
    assert.equal(await p.evaluate(()=>location.hash),'#1-1')
  }
  await p.evaluate(()=>location.hash='7-6')
  await ready('7-6')
  await p.evaluate(()=>{
    for(let i=0;i<14&&!document.querySelector('.task .reading-now');i++)
      document.querySelector('[data-play=next]').click()
  })
  await p.waitForSelector('.task .reading-now')
  await p.waitForTimeout(350)
  await swipe(10,510,270)
  await ready('8-1')
  assert.equal(await rate(),1.25)
  assert.equal(await p.evaluate(()=>speechSynthesis.active.text),await p.innerText('article h1'))
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('guide:v1')).done),[])
  await p.waitForTimeout(350)
  await key('next')
  await key('next')
  await p.waitForTimeout(350)
  const bottom=()=>p.evaluate(()=>document.querySelector('figure').getBoundingClientRect().bottom)
  const top=await p.locator('.player').evaluate(el=>el.getBoundingClientRect().top)
  assert(await bottom()>top)
  await swipe(12,580,235)
  await p.waitForTimeout(510)
  assert(await bottom()<top&&await p.isVisible('figure.reading-now'))
  await swipe(12,480,100)
  await p.waitForSelector('.words section:first-child h2.reading-now')
  await p.evaluate(()=>location.hash='insight/coyote-time')
  await ready('insight/coyote-time')
  await p.waitForTimeout(350)
  await p.evaluate(()=>{while(speechSynthesis.active)speechSynthesis.end()})
  await p.waitForTimeout(350)
  const slider=p.locator('.ix-controls input[type=range]')
  const box=await slider.boundingBox()
  await event('Start',box.x+box.width*.62,box.y+box.height/2)
  await p.waitForTimeout(465)
  assert(!await p.locator('.is-boost').count())
  await event('Move',box.x+box.width*.15,box.y+box.height/2-16)
  await event('End')
  assert(Number(await slider.inputValue())<60)
  assert(await p.isVisible('.ix-lab.reading-now'))
  await key('pause')
  assert(await p.isVisible('.ix-entry section h2.reading-now'))
  await key('forward')
  await ready('insight/input-buffering')
  assert.equal(await rate(),1.25)
  // 新增的多滑块图解也必须隔离阅读器长按加速和翻页手势。
  await p.evaluate(()=>location.hash='insight/squash-and-stretch')
  await ready('insight/squash-and-stretch')
  await p.waitForTimeout(350)
  await p.evaluate(()=>{for(let i=0;i<20&&!document.querySelector('.ix-lab.reading-now');i++)document.querySelector('[data-play=next]').click()})
  await p.waitForSelector('.ix-lab.reading-now')
  await p.waitForTimeout(350)
  const frame=p.locator('.ix-controls input[type=range]').first()
  const frameBox=await frame.boundingBox()
  await event('Start',frameBox.x+frameBox.width*.62,frameBox.y+frameBox.height/2)
  await p.waitForTimeout(465)
  assert(!await p.locator('.is-boost').count())
  await event('Move',frameBox.x+frameBox.width*.93,frameBox.y+frameBox.height/2)
  await event('End')
  assert(Number(await frame.inputValue())>0)
  assert(await p.isVisible('.ix-lab.reading-now'))
  assert.equal(await p.evaluate(()=>location.hash),'#insight/squash-and-stretch')
  assert.equal(await p.inputValue('.player select'),'1.25')
  await key('exit')
  assert.equal(await word(p),undefined)
  await swipe(10,600,210)
  assert(await p.evaluate(()=>scrollY>0&&!speechSynthesis.active))
  await close()
  console.log(offline?'断网单文件':'网页','· 390 px 触摸、长按还原、图解滑块、上滑跳段和跨册续播通过')
}

// 逐句触发结束事件，跨过每个图解，核对两条播放顺序和各自的末页。
async function completeBook(){
  const {page:p,go,start,key,close}=await open({width:320,height:568,offline:true})
  await go('1-1')
  const lists=await p.evaluate(()=>[
    chapters.flatMap(ch=>ch.lessons.map((_,i)=>ch.n+'-'+(i+1))),
    insightIndex.map(([id])=>'insight/'+id)
  ])
  for(const ids of lists){
    await go(ids[0])
    await start()
    for(const id of ids){
      await p.waitForSelector('#content[data-page="'+id+'"] h1.reading-now')
      const result=await p.evaluate(id=>{
        const q=s=>document.querySelector(s)
        const top=q('.top').getBoundingClientRect().bottom
        const bottom=q('.player').getBoundingClientRect().top
        let labs=0
        // 上限防止回归时无限循环。
        for(let n=0;n<150;n++){
          if(location.hash!=='#'+id||q('.player-status').textContent.includes('最后'))return labs
          if(q('figure.reading-now')){
            if(speechSynthesis.active)return '图解处未停音'
            if(CSS.highlights.has('read-word'))return '图解处仍有词高亮'
            labs++
            if(id==='14-6'){
              q('.ag-maker fieldset button').click()
              const field=q('.ag-maker textarea')
              field.value='私密任务草稿'
              field.dispatchEvent(new Event('input'))
              q('.ag-maker .ag-keep').click()
            }
            q('[data-play=pause]').click()
          }else{
            const range=CSS.highlights.get('read-along')?.values().next().value
            if(!range||range.toString()!==speechSynthesis.active?.text)return '句子与高亮不符'
            const word=CSS.highlights.get('read-word')?.values().next().value
            if(!word||!word.toString().trim()||!range.isPointInRange(word.startContainer,word.startOffset)
              ||!range.isPointInRange(word.endContainer,word.endOffset))return '当前词不在句内'
            const box=range.getBoundingClientRect()
            if(box.top<top||box.bottom>bottom)return '焦点被遮挡'
            speechSynthesis.end()
          }
        }
        return '没有到达末尾'
      },id)
      assert.equal(result,1,id)
    }
    assert(await p.isDisabled(button('forward'))&&await p.isDisabled(button('next')))
    assert.match(await p.innerText('.player-status'),/已读到最后/)
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.evaluate(()=>location.hash),'#'+ids.at(-1))
    const y=await p.evaluate(()=>scrollY)
    if(engine==='chrome'){
      const {swipe}=await touchControls(p)
      await swipe(8,390,230)
    }else await p.evaluate(()=>scrollBy(0,230))
    await p.waitForTimeout(400)
    assert(await p.evaluate(y=>scrollY>y+80&&!speechSynthesis.active,y),'书末可以继续向下查看资料')
    assert(!await p.evaluate(()=>speechSynthesis.calls.some(u=>u.text.includes('私密任务草稿'))))
    await key('exit')
  }
  const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('guide:v1')))
  assert.deepEqual(state.done,[])
  assert.match(state.notes['14-6'],/私密任务草稿/)
  await close()
  console.log('320 px · 断网单文件全书顺序、图解停留、逐句逐词高亮、首末边界和自动续播通过')
}

try{
  for(const offline of [false,true])await speech(offline)
  for(const offline of [false,true])await startup(offline)
  await tracking()
  await legacy()
  await loading()
  await quiet()
  // 上滑、长按与触摸取消由 Chrome DevTools Protocol 驱动。
  if(engine==='chrome')for(const offline of [false,true])await gestures(offline)
  await completeBook()
}finally{await browser.close()}
