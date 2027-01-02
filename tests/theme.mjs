// 用本地书稿拦截网页请求，断网测试直接打开同一份构建出的 HTML。
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { output } from '../build.mjs'

const root=new URL('../',import.meta.url)
const web='http://book.test/ui-intro/'
const file=new URL(output,root).href
const browser=await chromium.launch({channel:'chrome'})
const themeKey='guide:theme'

function controls(page,scope='#bar'){
  const root=page.locator(scope)
  return {
    toggle:root.getByRole('switch',{name:'暗色模式'}),
    follow:root.getByRole('button',{name:/跟随系统/})
  }
}

async function open(width,offline=false){
  const mobile=width<=420
  const page=await browser.newPage({viewport:{width,height:820},isMobile:mobile,hasTouch:mobile,
    colorScheme:'dark',reducedMotion:mobile?'reduce':'no-preference'})
  page.setDefaultTimeout(6000)
  const errors=[],requests=[],gates=new Map()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url().slice(web.length))})
  await page.route('**/*',async route=>{
    const url=route.request().url()
    if(url.startsWith('file:'))return route.continue()
    if(offline || !url.startsWith(web))return route.abort()
    const path=url.slice(web.length), gate=gates.get(path)
    gates.delete(path)
    const result=await gate
    if(result==='fail')return route.abort()
    if(result==='empty')return route.fulfill({contentType:'text/css',body:''})
    await route.fulfill({path:fileURLToPath(new URL(path,root))})
  })
  await page.context().setOffline(offline)
  const hold=path=>{
    const gate=Promise.withResolvers()
    gates.set(path,gate.promise)
    return gate.resolve
  }
  const visit=hash=>page.goto((offline?file:web+'index.html')+'#'+hash,{waitUntil:'commit'})
  const go=async hash=>{
    await visit(hash)
    await page.waitForSelector('#content[data-page="'+hash+'"]')
  }
  const close=async()=>{
    if(offline)assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    await page.close()
  }
  return {page,go,visit,hold,requests,close}
}

async function theme(page,expected,choice){
  await page.waitForFunction(mode=>document.documentElement.dataset.theme===mode,expected)
  const info=await page.evaluate(()=>{
    const html=document.documentElement
    const style=getComputedStyle(html)
    return [style.colorScheme,style.backgroundColor, getComputedStyle(document.body).backgroundColor,
      document.querySelector('meta[name=theme-color]').content,style.getPropertyValue('--paper').trim(),html.scrollWidth<=innerWidth]
  })
  assert.equal(info[0],expected)
  assert.equal(info[1],info[2])
  assert.equal(info[3],info[4])
  assert.equal(info[5],true,'页面不应横向滚动')
  const rgb=info[1].match(/\d+/g).map(Number)
  assert(rgb.every(n=>expected==='dark'?n<64:n>225),info[1])
  if(choice){
    assert.equal(await page.evaluate(()=>window.bookTheme.choice),choice)
    // 模态框使页顶不可聚焦，但背景和弹窗中的开关都应立即更新。
    const buttons=await page.locator('#bar,dialog[open]').evaluateAll(roots=>roots.map(root=>[
      root.querySelector('.theme-picker [role=switch]')?.getAttribute('aria-checked'),
      root.querySelector('.theme-picker [aria-pressed]')?.getAttribute('aria-pressed')
    ]))
    for(const pair of buttons)assert.deepEqual(pair,[String(expected==='dark'),String(choice==='system')])
  }
}

async function loading(){
  const {page:p,hold,visit,go,requests,close}=await open(375)
  const css=hold('style.css')
  await visit('home')
  await p.waitForSelector('#opening')
  await theme(p,'dark')
  assert.equal(await p.locator('.flip-page').evaluate(el=>el.getAnimations().length),0)
  css('fail')
  await p.waitForSelector('#opening.failed')
  await theme(p,'dark')
  const empty=hold('style.css')
  await Promise.all([p.waitForEvent('framenavigated'),p.locator('#opening button').press('Enter')])
  empty('empty')
  await p.waitForSelector('#opening.failed')
  await theme(p,'dark')
  await p.locator('#opening button').press('Enter')
  await p.waitForSelector('.volume')
  // 浅色系统里手选暗色，刷新时首帧也应直接使用已保存的偏好。
  await p.emulateMedia({colorScheme:'light'})
  await theme(p,'light','system')
  await controls(p).toggle.tap()
  await theme(p,'dark','dark')
  const resume=hold('style.css')
  await p.reload({waitUntil:'commit'})
  await p.waitForSelector('#opening')
  await theme(p,'dark')
  resume()
  await p.waitForSelector('.volume')
  await theme(p,'dark','dark')
  await p.emulateMedia({colorScheme:'dark'})
  await controls(p).follow.tap()
  await go('chapters')
  assert(!requests.some(f=>/^(agents|labs)\.css$/.test(f)))
  for(const [path,hash,result] of [['agents.css','14-6','empty'],['labs.css','2-3','fail']]){
    const release=hold(path)
    await visit(hash)
    await p.waitForSelector('.lesson-wait .pending')
    await theme(p,'dark','system')
    release(result)
    await p.waitForSelector('.failed [data-do=retry]')
    assert.notEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('guide:v1')).last),hash)
    await p.click('[data-do=retry]')
    await p.waitForSelector('#demo')
    assert.equal(requests.filter(src=>src===path).length,2)
    await theme(p,'dark','system')
  }
  await close()
  console.log('暗色开场、减少动态效果、骨架、样式失败与重试通过')
}

async function motion(offline){
  const {page:p,go,close}=await open(390,offline)
  const {toggle,follow}=controls(p)
  const orb=toggle.locator('.theme-orb')
  const idle=()=>toggle.evaluate(el=>el.getAnimations({subtree:true}).length===0)
  const settle=()=>p.waitForFunction(()=>!document.querySelector('#bar [role=switch]').getAnimations({subtree:true}).length)
  await go('home')
  const sky=await toggle.locator('.theme-sky').boundingBox()
  const moon=await orb.boundingBox()
  await toggle.tap()
  await theme(p,'light','light')
  assert(await idle(),'减少动态效果时应直接到达终点')
  const sun=await orb.boundingBox()
  assert(sun.x>=sky.x && sun.x+sun.width<sky.x+sky.width/2)
  assert(moon.x>sky.x+sky.width/2 && moon.x+moon.width<=sky.x+sky.width)

  await p.emulateMedia({reducedMotion:'no-preference'})
  // 直接取过渡的中间帧，避免依赖机器帧率。在同一帧反向，检查起点没有跳到终点。
  const {mid,reverse,stars}=await toggle.evaluate(el=>{
    const x=()=>el.querySelector('.theme-orb').getBoundingClientRect().x
    el.click()
    for(const a of el.getAnimations({subtree:true}))a.currentTime=210
    const mid=x(), stars=Number(getComputedStyle(el.querySelector('.theme-stars')).opacity)
    el.click()
    return {mid,reverse:x(),stars}
  })
  assert(mid>sun.x && mid<moon.x && stars>0 && stars<1)
  assert(Math.abs(mid-reverse)<1,'反向应从当前位置开始')
  await theme(p,'light','light')
  await settle()
  assert.deepEqual(await orb.boundingBox(),sun)
  await toggle.tap()
  await theme(p,'dark','dark')
  await settle()
  assert.deepEqual(await orb.boundingBox(),moon)
  assert.deepEqual(await toggle.locator('.theme-sky').boundingBox(),sky)

  await follow.tap()
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),themeKey),'system')
  await p.reload()
  await theme(p,'dark','system')
  assert(await idle(),'刷新时不应从浅色滑到暗色')
  await follow.tap()
  await p.emulateMedia({colorScheme:'light'})
  await theme(p,'dark','dark')
  await close()
  console.log((offline?'断网单文件':'网页')+' · 轻触、日月位置、途中反向、减少动态效果与跟随系统记忆通过')
}

async function activeTransitions(offline){
  const {page:p,go,close}=await open(1280,offline)
  await go('1-3')
  await p.getByText('拉回原位',{exact:true}).waitFor()
  const result=await p.evaluate(async()=>{
    const price=document.querySelector('.lv-rack span')
    const notice=document.querySelector('#notice')
    const toggle=document.querySelector('#bar .theme-switch')
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    await frame()
    await frame()
    Array.from(document.querySelectorAll('#demo button')).find(b=>b.textContent.trim()==='拉回原位').click()
    document.querySelector('.mark').click()
    const running=[price,notice].map(el=>el.getAnimations().find(a=>a.transitionProperty==='transform'))
    const ends=running.map(a=>a.finished.then(()=>a.playState,()=>'cancelled'))
    await frame()
    await frame()
    toggle.click()
    return Promise.all(ends)
  })
  assert.deepEqual(result,['finished','finished'],'价签和收藏提示应自然结束')
  await p.waitForSelector('#notice:not(.show)',{state:'attached'})
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('#notice')).opacity==='0')
  await close()
}

async function animationIsolation(offline){
  const {page:p,go,close}=await open(1280,offline)
  await go('home')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.waitForTimeout(1300)
  const {outside,total}=await p.evaluate(async()=>{
    document.querySelector('#bar .theme-switch').click()
    await new Promise(resolve=>setTimeout(resolve,160))
    const animations=document.getAnimations()
    return {
      total:animations.length,
      outside:animations.filter(animation=>{
        const target=animation.effect?.target
        return target instanceof Element && !target.closest('.theme-picker')
      }).map(animation=>{
        const target=animation.effect.target
        return (target.id?'#'+target.id:target.tagName.toLowerCase()+'.'+[...target.classList].join('.'))+
          ' · '+animation.transitionProperty
      })
    }
  })
  assert(total>0,'主题切换应保留开关内动画')
  assert.deepEqual(outside,[],'主题切换不应带动开关之外的过渡')
  await close()
  console.log((offline?'断网单文件':'网页')+' · 主题切换只保留开关内动效通过')
}

async function reading(width,offline){
  const {page:p,go,close}=await open(width,offline)
  const {toggle,follow}=controls(p)
  const dialog=controls(p,'#panel')
  const state=()=>p.evaluate(()=>localStorage.getItem('guide:v1'))
  const system=colorScheme=>p.emulateMedia({colorScheme})
  await go('home')
  await theme(p,'dark','system')
  assert.equal(await p.locator('.theme-picker select').count(),0)
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),themeKey),null)
  await system('light')
  await theme(p,'light','system')
  await system('dark')
  await theme(p,'dark','system')
  await p.locator('.saved').focus()
  await p.keyboard.press('Tab')
  const focused=button=>button.evaluate(el=>el===document.activeElement&&el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none')
  assert(await focused(toggle))
  await p.keyboard.press('Space')
  await theme(p,'light','light')
  assert(await focused(toggle))
  await p.keyboard.press('Tab')
  assert(await focused(follow))
  await p.reload()
  await theme(p,'light','light')
  await toggle.press('Enter')
  await system('light')
  await theme(p,'dark','dark')
  await go('14-6')
  await p.reload()
  await p.waitForSelector('.ag-maker')
  await theme(p,'dark','dark')
  await p.click('.mark')
  await p.click('.ag-maker fieldset button')
  const draft=p.locator('.ag-maker textarea').first()
  await draft.fill('我的未提交草稿')
  await p.fill('#note','笔记 <保留原文>')
  await p.click('[data-choice="1"]')
  const before=await state(), y=await p.evaluate(()=>scrollY)
  assert(y>0)
  const original=await draft.elementHandle()
  // locator.click() 会在按下前滚动页面来对齐吸顶元素。直接点当前视口里的开关。
  const box=await toggle.boundingBox()
  const center=[box.x+box.width/2,box.y+box.height/2]
  if(width<=420)await p.touchscreen.tap(...center)
  else await p.mouse.click(...center)
  await theme(p,'light','light')
  assert.equal(await p.evaluate(()=>scrollY),y)
  assert(await original.evaluate(el=>el.isConnected&&el.value==='我的未提交草稿'))
  assert.equal(await p.inputValue('#note'),'笔记 <保留原文>')
  assert.equal(await p.getAttribute('.mark','aria-pressed'),'true')
  assert.equal(await p.getAttribute('[data-choice="1"]','aria-pressed'),'true')
  assert.equal(await state(),before)
  await p.click('.search')
  await p.fill('#filter','跳跃太难')
  const hit=p.locator('.result[href="#insight/coyote-time"]')
  await hit.waitFor()
  await dialog.toggle.click()
  await theme(p,'dark','dark')
  await dialog.follow.press('Enter')
  await theme(p,'light','system')
  await system('dark')
  await theme(p,'dark','system')
  await system('light')
  await theme(p,'light','system')
  await dialog.toggle.click()
  assert.equal(await p.inputValue('#filter'),'跳跃太难')
  assert(await hit.isVisible())
  await p.keyboard.press('Escape')
  await theme(p,'dark','dark')
  await p.click('.saved')
  await p.waitForSelector('.shelf-item [href="#14-6"]')
  await toggle.click()
  await theme(p,'light','light')
  await p.click('.filters a[href="#notes"]')
  await p.waitForSelector('.shelf-item p')
  await toggle.click()
  assert.equal(await p.innerText('.shelf-item p'),'笔记 <保留原文>')
  assert.equal(await state(),before)
  await go('insight')
  await p.fill('#ix-query','土狼时间')
  await p.waitForURL(url=>url.hash==='#insight?q='+encodeURIComponent('土狼时间'))
  const url=p.url()
  await follow.press('Enter')
  await theme(p,'light','system')
  assert.equal(p.url(),url)
  assert.equal(await p.inputValue('#ix-query'),'土狼时间')
  await p.click('.ix-card')
  const range=p.locator('.ix-controls input')
  await range.press('ArrowRight')
  const value=await range.inputValue()
  await system('dark')
  await theme(p,'dark','system')
  assert.equal(await range.inputValue(),value)
  assert.equal(await state(),before)
  if(width<=420){
    await p.click('.menu')
    await dialog.toggle.tap()
    await theme(p,'light','light')
    await p.click('.menu-links [href="#design"]')
    await p.waitForSelector('.topic-intro')
    await theme(p,'light','light')
  }
  for(const [id,selector] of [['2-3','.lv-sample'],['3-5','.ux-ticket'],['4-2','.sys-chip']]){
    await go(id)
    if(id==='4-2')await p.click('.sys-pick button:last-child')
    const colors=()=>p.locator(selector).evaluate(el=>(el.matches('.ux-ticket')?[el,el.parentElement]:[el]).map(n=>{
      const s=getComputedStyle(n)
      return [s.color,s.backgroundColor]
    }))
    const old=await colors()
    await toggle.click()
    assert.deepEqual(await colors(),old,id+' · 教学示例配色不随页面改变')
  }
  await close()
  console.log(width+' px · '+(offline?'断网单文件':'网页')+' · 系统与手选、键盘、直链刷新、草稿、笔记、检索和教学色通过')
}

async function noStorage(offline){
  const {page:p,go,close}=await open(320,offline)
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('禁用','SecurityError')}}))
  await go('1-1')
  await theme(p,'dark','system')
  await controls(p).toggle.tap()
  await p.fill('#note','仅暂存')
  assert.match(await p.innerText('#hint'),/暂存/)
  await go('index')
  await theme(p,'light','light')
  await go('1-1')
  assert.equal(await p.inputValue('#note'),'仅暂存')
  await controls(p).follow.tap()
  await theme(p,'dark','system')
  await close()
  console.log((offline?'断网单文件':'网页')+' · 禁用存储后切换、翻页与暂存通过')
}

try{
  await loading()
  for(const offline of [false,true]){
    await activeTransitions(offline)
    await animationIsolation(offline)
    await motion(offline)
    for(const width of [1280,320])await reading(width,offline)
    await noStorage(offline)
  }
}finally{await browser.close()}
