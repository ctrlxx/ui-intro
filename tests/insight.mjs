// 可选的浏览器检查。与 loading.mjs 一样，从本机拦截测试域名，绝不访问部署站点。
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { output } from '../build.mjs'

const web='http://book.test/ui-intro/'
const root=new URL('../',import.meta.url)
const file=new URL(output,root).href
const browser=await chromium.launch({channel:'chrome'})
const original={
  'Coyote Time':['土狼时间','离地宽容时间','郊狼时间'],
  Hitstop:['顿帧','打击停顿'], 'Impact Frame':['冲击帧','爆发帧'],
  'Perceived Latency':['感知延迟'], 'Optimistic UI':['乐观式界面','乐观更新'],
  'Graceful Degradation':['优雅降级'], 'Progressive Disclosure':['渐进式披露'],
  'Information Scent':['信息气味','信息线索'], Liveness:['活性'],
  'Deadlock Freedom':['无死锁性'], Linearizability:['可线性化'],
  'Vacuously True':['空真','真空真','Vacuous Truth']
}
const saved={last:'7-6',notes:{'7-6':'<旧笔记>'},done:['1-1'],answers:{'1-1':1},saved:['1-1']}

async function open(width,offline=false,reduce=false){
  const page=await browser.newPage({viewport:{width,height:830},reducedMotion:reduce?'reduce':'no-preference'})
  page.setDefaultTimeout(6000)
  const errors=[], requests=[], gates=new Map()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url().slice(web.length))})
  await page.addInitScript(data=>{
    if(!localStorage.getItem('guide:v1'))localStorage.setItem('guide:v1',JSON.stringify(data))
  },saved)
  await page.route('**/*',async route=>{
    const url=route.request().url()
    if(url.startsWith('file:'))return route.continue()
    if(offline||!url.startsWith(web))return route.abort()
    const src=url.slice(web.length), gate=gates.get(src)
    gates.delete(src)
    const action=await gate
    if(action==='fail')return route.abort()
    if(action==='empty')return route.fulfill({body:'',contentType:src.endsWith('.js')?'text/javascript':'text/css'})
    await route.fulfill({path:fileURLToPath(new URL(src,root))})
  })
  await page.context().setOffline(offline)
  const go=hash=>page.goto((offline?file:web+'index.html')+'#'+hash,{waitUntil:'domcontentloaded'})
  const hold=src=>{
    const gate=Promise.withResolvers()
    gates.set(src,gate.promise)
    return gate.resolve
  }
  async function close(){
    if(offline)assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    await page.close()
  }
  return {page,requests,hold,go,close}
}

async function catalog(width,offline){
  const {page:p,go,requests,close}=await open(width,offline,width===320)
  await go('home')
  await p.locator('.volume[href="#insight"]').waitFor()
  assert.equal(await p.locator('.volume').count(),3)
  assert(!requests.some(s=>s.startsWith('insight/')||s.startsWith('chapters/')))
  const state=()=>p.evaluate(()=>localStorage.getItem('guide:v1'))
  const before=await state()
  await p.locator('.volume[href="#insight"]').press('Enter')
  await p.waitForSelector('.ix-card')
  const entries=await p.evaluate(()=>window.insightBook.entries)
  assert.equal(entries.length,48)
  for(const [english,aliases] of Object.entries(original)){
    const e=entries.find(e=>e.en===english)
    assert(e,english)
    for(const name of aliases)assert([e.zh,...e.aliases].includes(name),name)
  }
  for(const field of ['game','ux','interaction','logic']){
    await p.locator(`[data-ix-field="${field}"]`).press('Space')
    assert.equal(await p.locator('.ix-card').count(),12)
  }
  await p.click('[data-ix-field=""]')
  const local=p.locator('#ix-query')
  await local.fill('<b>没有这个词</b>')
  assert.equal(await p.locator('.ix-card,.ix-results b').count(),0)
  await p.click('.ix-results .empty button')
  for(const [word,id] of [['跳早了','input-buffering'],['收藏回滚','optimistic-ui'],['找入口','information-scent'],
    ['空列表 every','vacuously-true'],['cOyOtE-tImE','coyote-time'],['并发读写','linearizability']]){
    await local.fill(word)
    assert.equal(await p.locator('.ix-card').first().getAttribute('href'),'#insight/'+id,word)
  }
  await local.press('Escape')
  await p.click('[data-ix-field=logic]')
  await local.fill('Vacuous Truth')
  await p.waitForURL(/#insight\?field=logic&q=Vacuous\+Truth$/)
  const back=await p.evaluate(()=>location.href)
  await local.press('Enter')
  await p.waitForSelector('.ix-lab')
  await p.goBack()
  await p.waitForSelector('#ix-query')
  assert.equal(p.url(),back)
  assert.equal(await local.inputValue(),'Vacuous Truth')
  assert.equal(await p.locator('[data-ix-field=logic]').getAttribute('aria-pressed'),'true')
  await p.locator('.ix-card').first().press('Enter')
  await p.locator('.ix-back').press('Enter')
  await p.waitForURL(back)
  await p.click('[data-ix-field=""]')
  await local.fill('')

  // 两个搜索入口里的全部中英文名和别名，都应指向同一个稳定地址。
  const terms=entries.flatMap(e=>[e.zh,e.en,...e.aliases].map(q=>[q,'#insight/'+e.id]))
  async function checkTerms(selector,hit){
    const wrong=await p.evaluate(({selector,hit,terms})=>{
      const input=document.querySelector(selector)
      return terms.filter(([q,target])=>{
        input.value=q;input.dispatchEvent(new Event('input'))
        return document.querySelector(hit)?.hash!==target
      })
    },{selector,hit,terms})
    assert.deepEqual(wrong,[],selector+' · 有名称未排在第一位 '+JSON.stringify(wrong))
  }
  await checkTerms('#ix-query','.ix-card')
  await p.keyboard.press('Control+k')
  await checkTerms('#filter','.result')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  await local.fill('')
  for(const e of entries){
    await go('insight/'+e.id)
    await p.waitForFunction(en=>document.querySelector('.ix-entry h1 span')?.textContent===en,e.en)
    const ok=await p.evaluate(e=>{
      const node=sel=>document.querySelector(sel)
      const links=sel=>[...document.querySelectorAll(sel)].map(a=>a.hash)
      const lab=node('.ix-board')
      return lab?.querySelector('[role=status]')?.textContent.length>0 && lab.querySelector('.ix-reset') &&
        node('.ix-request p').textContent===e.request && node('.ix-course').hash==='#'+e.lesson &&
        node('.ix-course').textContent.includes(e.connect) &&
        (!lab.querySelector('.ix-stage>svg')||!!lab.querySelector('.ix-stage[role=img][aria-label]')) &&
        e.see.every(id=>links('.ix-pairs a').includes('#insight/'+id)) &&
        document.querySelectorAll('.sources a').length===e.refs.length &&
        document.documentElement.scrollWidth<=innerWidth && !lab.querySelector('.flip')
    },e)
    assert.equal(ok,true,e.id)
  }
  assert(!requests.some(s=>s.startsWith('chapters/')))
  assert.equal(await state(),before,'查词不改原有学习记录')
  await go('7-6')
  await p.waitForSelector('#note')
  assert.equal(await p.inputValue('#note'),'<旧笔记>')
  await p.click('[data-do=next]')
  await p.waitForSelector('.reader a[aria-current][href="#8-1"]',{state:'attached'})
  await p.waitForSelector('.more-terms a[href="#insight/pessimistic-update"]')
  await p.click('.more-terms a[href="#insight/pessimistic-update"]')
  await p.click('.ix-course')
  await p.waitForSelector('#note')
  const after=JSON.parse(await state())
  assert.deepEqual(after.done,['1-1','7-6'])
  assert.deepEqual(after.notes,saved.notes)
  assert.deepEqual(after.saved,saved.saved)
  assert.deepEqual(after.answers,saved.answers)
  assert.equal(after.last,'8-1')
  await close()
  console.log(width+' px · '+(offline?'断网单文件':'网页')+' · 12/12 原词、48 条图解、'+terms.length+' 个中英文名和别名、课文互链与旧存档通过')
}

async function slowPage(reduce){
  const {go,hold,requests,page:p,close}=await open(reduce?360:1210,false,reduce)
  const missing=hold('insight/terms.js')
  await go('insight/linearizability')
  const loading=p.locator('.lesson-wait .flip-page')
  await loading.waitFor()
  assert.equal(await loading.evaluate(el=>!!el.getAnimations().length),!reduce)
  assert.equal(await p.getAttribute('.ix','aria-busy'),'true')
  missing('fail')
  await p.waitForSelector('.failed [data-do=retry]')
  assert.equal(await loading.evaluate(el=>el.getAnimations().length),0)
  const stale=hold('insight/terms.js')
  await p.locator('[data-do=retry]').press('Enter')
  await loading.waitFor()
  await go('1-1')
  await p.waitForSelector('#demo')
  stale()
  await p.waitForFunction(()=>window.insightBook)
  assert.equal(await p.locator('.reader h1').count(),1)
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('guide:v1')).last),'1-1')
  await go('insight')
  await p.waitForSelector('.ix-card')
  await p.click('.ix-scene')
  await p.waitForSelector('.ix-entry')
  assert.equal(requests.filter(f=>f==='insight/terms.js').length,2)
  assert.equal(requests.filter(f=>f==='insight/labs.js').length,1)
  assert(!requests.some(f=>f.includes('guide')||f.includes('chapters.webp')))
  for(const name of ['insight/style.css','insight/reader.js']){
    const empty=hold(name)
    await p.reload({waitUntil:'domcontentloaded'})
    await loading.waitFor()
    empty('empty')
    await p.click('.failed [data-do=retry]')
    await p.waitForSelector('.ix-entry')
    assert.equal(await p.locator('.lesson-wait').count(),0)
  }
  await go('home')
  await p.reload()
  const count=requests.length
  const retry=hold('search-text.js')
  await p.click('.search')
  await p.fill('#filter','郊狼时间')
  await p.waitForSelector('.search-info .flip')
  const target=p.locator('.result[href="#insight/coyote-time"]')
  await target.focus()
  retry('fail')
  await p.waitForSelector('.search-info button:visible')
  assert(await target.evaluate(a=>a===document.activeElement))
  await p.fill('#filter','收藏回滚')
  await p.waitForSelector('.result[href="#insight/optimistic-ui"]')
  assert(!requests.slice(count).some(f=>f.startsWith('insight/')||f.startsWith('chapters/')))
  await p.keyboard.press('Enter')
  await p.waitForSelector('.ix-star')
  await go('insight/no-such-entry')
  await p.click('.empty a[href="#insight"]')
  await p.waitForSelector('#ix-query')
  await close()
  console.log('慢请求、失败重试、迟到响应、空资源、全书检索和无效直链通过 · '+(reduce?'减少动态效果':'正常动效'))
}

async function examples(){
  const {go,page:p,close}=await open(375,true,true)
  const choose=name=>p.locator('.ix-board').getByRole('button',{name,exact:true}).press('Enter')
  const status=()=>p.locator('.ix-board [role=status]').innerText()
  const start=async id=>{
    await go('insight/'+id)
    await p.waitForFunction(id=>document.querySelector('.ix-nav a[aria-current]')?.hash==='#insight/'+id,id)
  }
  await start('coyote-time')
  const range=p.locator('.ix-board input[type=range]')
  for(let i=0;i<4;i++)await range.press('ArrowRight')
  assert.match(await status(),/100 毫秒.*可以跳/)
  await range.press('ArrowRight')
  assert.match(await status(),/已过期/)
  await choose('落地前按')
  assert.match(await status(),/已经失效/)
  await range.press('ArrowLeft')
  assert.match(await status(),/按键还有效/)
  await choose('重来')
  assert.equal(await range.inputValue(),'60')
  await start('hitstop')
  await choose('加入冲击帧')
  assert.match(await status(),/5 格.*星芒/)
  await choose('不停顿')
  assert.match(await status(),/3 格.*星芒/)
  await start('hitbox')
  assert.match(await status(),/还有距离/)
  await choose('靠近')
  assert.match(await status(),/两框重叠/)
  await choose('蹲下')
  assert.match(await status(),/只擦到铃顶/)
  await start('invincibility-frames')
  for(const [key,expected] of [['Home',/保护还没开始/],['ArrowRight',/第 2 帧.*还没开始/],
    ['ArrowRight',/第 3 帧.*不扣分/],['ArrowRight',/第 4 帧.*不扣分/],
    ['ArrowRight',/第 5 帧.*不扣分/],['ArrowRight',/第 6 帧.*已经结束/]]){
    await range.press(key)
    assert.match(await status(),expected)
  }
  await range.press('ArrowLeft')
  await choose('抓取')
  assert.match(await status(),/第 5 帧.*被抓住/)
  await start('optimistic-ui')
  await choose('收藏')
  await choose('明确失败')
  assert.match(await status(),/回滚/)
  await choose('重试')
  await choose('超时')
  assert.match(await status(),/不重复收藏/)
  await choose('查到成功')
  assert.match(await status(),/保存成功/)
  await start('progressive-disclosure')
  await choose('写「更多」')
  await choose('展开设置')
  assert.match(await status(),/展开后.*要猜/)
  await start('information-scent')
  await choose('写清用途')
  assert.match(await status(),/收起.*线索更具体/)
  await start('graceful-degradation')
  assert.match(await status(),/只有文字/)
  await choose('渐进增强')
  await choose('能显示地图')
  assert.match(await status(),/先做好文字页.*再加上地图/)
  await start('perceived-latency')
  assert.match(await status(),/100 毫秒/)
  await range.press('End')
  assert.match(await status(),/同时显示可用结果/)
  await start('tabs')
  await p.locator('#ix-intro').focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'ix-times')
  assert.equal(await p.getAttribute('#ix-intro','aria-selected'),'true')
  await p.keyboard.press('Space')
  await p.selectOption('#ix-calendar select','周日')
  await p.locator('#ix-intro').press('Enter')
  await p.locator('#ix-times').press('Enter')
  assert.equal(await p.inputValue('#ix-calendar select'),'周日')
  await start('modal-dialog')
  await choose('放弃座位')
  await p.waitForSelector('.ix-theater dialog[open]')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(()=>document.activeElement.value),'give-up')
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>document.activeElement.matches('.ix-give-up'))
  await start('liveness')
  await choose('只看 5 分钟')
  assert.match(await status(),/不能据此断定/)
  await choose('都借到')
  assert.match(await status(),/安全性反例/)
  await start('deadlock-freedom')
  await choose('互相等')
  assert.match(await status(),/没有人能继续/)
  await choose('一起让')
  assert.match(await status(),/完成数一直是零/)
  await choose('甲总先办')
  assert.match(await status(),/永远轮不到/)
  await start('linearizability')
  const chart=()=>p.locator('.ix-stage').textContent()
  assert.match(await chart(),/可线性化 · 可以/)
  await choose('写完再读')
  assert.match(await chart(),/可线性化 · 不行.*顺序一致 · 可以/s)
  await choose('读到 2')
  assert.match(await chart(),/顺序一致 · 不行/)
  await start('vacuously-true')
  assert.match(await chart(),/everytrue.*somefalse.*及格false/)
  await choose('都及格')
  assert.match(await chart(),/everytrue.*sometrue.*及格true/)
  await close()
  console.log('跳早跳晚、顿帧与冲击帧、收藏回滚、披露与入口、模态焦点、活性、读写时序和空真通过')
}

try{
  await catalog(1280,false)
  await catalog(320,true)
  await slowPage(false)
  await slowPage(true)
  await examples()
}finally{await browser.close()}
