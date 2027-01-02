// 可选的浏览器检查。与 loading.mjs 一样，从本机拦截测试域名，绝不访问部署站点。
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { output } from '../build.mjs'

const web='http://book.test/ui-intro/'
const root=new URL('../',import.meta.url)
const file=new URL(output,root).href
const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox'] }:{channel:'chrome'})
const original={
  'Coyote Time':['土狼时间','离地宽容时间','郊狼时间'],
  Hitstop:['顿帧','打击停顿'], 'Impact Frame':['冲击帧','爆发帧'],
  'Perceived Latency':['感知延迟'], 'Optimistic UI':['乐观式界面','乐观更新'],
  'Graceful Degradation':['优雅降级'], 'Progressive Disclosure':['渐进式披露'],
  'Information Scent':['信息气味','信息线索'], Liveness:['活性'],
  'Deadlock Freedom':['无死锁性'], Linearizability:['可线性化'],
  'Vacuously True':['空真','真空真','Vacuous Truth']
}
// 场景只要求能找到相关词条，同一句话可能有多条线索。
const scenes=[
  ['跳跃太难','coyote-time'],['跳晚了','coyote-time'],
  ['轻飘飘','hitstop'],['打击感','hitstop','impact-frame'],
  ['暴击','impact-frame'],['不够震撼','impact-frame'],
  ['感觉很慢','perceived-latency'],['感觉慢','perceived-latency'],
  ['点赞','optimistic-ui'],['点赞要等','optimistic-ui'],
  ['网络不好','graceful-degradation'],['网络差','graceful-degradation'],
  ['选项太多','progressive-disclosure'],
  ['点哪里','information-scent'],['找不到入口','information-scent'],
  ['转圈','liveness'],['一直转圈','liveness'],
  ['互相卡住','deadlock-freedom','deadlock'],['互相等待','deadlock-freedom','deadlock'],
  ['同一个座位','linearizability'],['抢座','linearizability'],['重复预订','linearizability'],
  ['显示成功','vacuously-true'],['什么都没做','vacuously-true'],['空列表','vacuously-true','empty-state']
]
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

async function checkScenes(p,selector,hit){
  const missing=[]
  for(const [query,...ids] of scenes){
    await p.fill(selector,query)
    const links=await p.locator(hit).evaluateAll(items=>items.map(a=>a.hash))
    for(const id of ids)if(!links.includes('#insight/'+id))missing.push([query,id])
  }
  assert.deepEqual(missing,[],selector+' · 场景漏查')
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
  assert(entries.length>=57)
  assert.equal(new Set(entries.map(e=>e.id)).size,entries.length)
  for(const [english,aliases] of Object.entries(original)){
    const e=entries.find(e=>e.en===english)
    assert(e,english)
    for(const name of aliases)assert([e.zh,...e.aliases].includes(name),name)
  }
  for(const field of ['game','ux','interaction','logic']){
    await p.locator(`[data-ix-field="${field}"]`).press('Space')
    assert.equal(await p.locator('.ix-card').count(),entries.filter(e=>e.field===field).length)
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
  for(const [query] of scenes)assert(!terms.some(([name])=>name===query),'场景误作名称或别名 · '+query)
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
  await checkScenes(p,'#ix-query','.ix-card')
  await p.keyboard.press('Control+k')
  await checkTerms('#filter','.result')
  await checkScenes(p,'#filter','.result')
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
  console.log(width+' px · '+(offline?'断网单文件':'网页')+' · 12/12 原词、'+entries.length+' 条图解、'+terms.length+' 个中英文名和别名、'+scenes.length+' 个场景、课文互链与旧存档通过')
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
  // 首页尚未加载 Insight 书稿，场景命中必须来自补载的全文索引。
  const index=hold('search-text.js')
  const requested=p.waitForRequest(web+'search-text.js')
  await p.fill('#filter','跳跃太难')
  await requested
  await p.waitForSelector('.search-info .flip')
  assert.equal(await target.count(),0)
  index()
  await target.waitFor()
  await checkScenes(p,'#filter','.result')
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
  await start('anticipation')
  await range.press('ArrowRight')
  assert.match(await status(),/先下蹲/)
  await range.press('ArrowRight')
  await range.press('ArrowRight')
  assert.match(await status(),/同一帧起跳/)
  await start('affordance')
  await choose('已锁')
  await choose('尝试打开')
  assert.match(await status(),/右门被锁住/)
  await choose('没锁')
  assert.match(await status(),/两扇门都真的能开/)
  await start('semantic-zoom')
  await range.press('End')
  assert.match(await status(),/地域切换没有足够证据/)
  await choose('普通放大')
  assert.match(await status(),/没有新增场景证据/)
  await start('backpressure')
  assert.match(await status(),/11 项到达后被拒绝/)
  await choose('有额度才发')
  assert.match(await status(),/暂缓 11 项/)
  await start('hysteresis')
  assert.match(await status(),/A 开，B 开/)
  await choose('23→25')
  assert.match(await status(),/A 开，B 关/)
  await start('goodput')
  await choose('入口按反馈准入')
  assert.match(await status(),/少了 700 次\/秒下游调用；有效吞吐仍是 300 次\/秒/)
  await choose('重来')
  assert.match(await status(),/拒绝 700 次/)
  await start('squash-and-stretch')
  await range.first().press('ArrowRight')
  await range.first().press('ArrowRight')
  assert.match(await status(),/碰地时变宽、变矮/)
  await range.nth(1).press('Home')
  assert.match(await p.locator('.ix-stage').textContent(),/右球宽 34.0 · 高 34.0/)
  await start('stale-while-revalidate')
  assert.match(await status(),/先返回可容忍的旧版/)
  await range.nth(1).press('End')
  assert.match(await status(),/后续请求可以获取新版/)
  await choose('过期就等')
  await range.nth(1).press('Home')
  assert.match(await status(),/等待 3 秒/)
  await start('coordinated-omission')
  assert.match(await status(),/少发 5 个计划请求/)
  await choose('按计划独立到达')
  assert.match(await status(),/10 个计划到达；5 个等待超过 100 ms/)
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
