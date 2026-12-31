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
const picker='.theme-picker select'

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
  if(choice)assert.equal(await page.inputValue('#bar '+picker),choice)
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
  await p.selectOption('#bar '+picker,'dark')
  await p.emulateMedia({colorScheme:'light'})
  const resume=hold('style.css')
  await p.reload({waitUntil:'commit'})
  await p.waitForSelector('#opening')
  await theme(p,'dark')
  resume()
  await p.waitForSelector('.volume')
  await theme(p,'dark','dark')
  await p.emulateMedia({colorScheme:'dark'})
  await p.selectOption('#bar '+picker,'system')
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

async function reading(width,offline){
  const {page:p,go,close}=await open(width,offline)
  const top=p.locator('#bar').getByRole('combobox',{name:'外观模式'})
  const choose=value=>top.selectOption(value)
  const state=()=>p.evaluate(()=>localStorage.getItem('guide:v1'))
  const system=colorScheme=>p.emulateMedia({colorScheme})
  await go('home')
  await theme(p,'dark','system')
  assert.deepEqual(await top.locator('option').allTextContents(),['跟随系统','浅色','暗色'])
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),themeKey),null)
  await system('light')
  await theme(p,'light','system')
  await system('dark')
  await theme(p,'dark','system')
  await p.locator('.saved').focus()
  await p.keyboard.press('Tab')
  assert(await top.evaluate(el=>el===document.activeElement&&el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none'))
  // 原生下拉框支持按首字选择，不依赖操作系统弹出的菜单。
  const session=await p.context().newCDPSession(p)
  await session.send('Input.dispatchKeyEvent',{type:'char',key:'浅',text:'浅'})
  await theme(p,'light','light')
  assert(await top.evaluate(el=>el===document.activeElement))
  await p.reload()
  await theme(p,'light','light')
  await choose('dark')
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
  await choose('light')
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
  await p.selectOption('#panel '+picker,'dark')
  assert.equal(await p.inputValue('#filter'),'跳跃太难')
  assert(await hit.isVisible())
  await p.keyboard.press('Escape')
  await theme(p,'dark','dark')
  assert.equal(await state(),before)
  await go('insight')
  await p.fill('#ix-query','土狼时间')
  const url=p.url()
  await choose('system')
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
    await p.selectOption('#panel '+picker,'light')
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
    await choose(await top.inputValue()==='light'?'dark':'light')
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
  await p.selectOption(picker,'light')
  await p.fill('#note','仅暂存')
  assert.match(await p.innerText('#hint'),/暂存/)
  await go('index')
  await theme(p,'light','light')
  await go('1-1')
  assert.equal(await p.inputValue('#note'),'仅暂存')
  await p.selectOption(picker,'system')
  await theme(p,'dark','system')
  await close()
  console.log((offline?'断网单文件':'网页')+' · 禁用存储后切换、翻页与暂存通过')
}

try{
  await loading()
  for(const offline of [false,true]){
    for(const width of [1280,320])await reading(width,offline)
    await noStorage(offline)
  }
}finally{await browser.close()}
