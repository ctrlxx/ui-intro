// 可选回归检查。用本机 Chrome 访问拦截的测试地址，不启动服务，也不请求线上站点。
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { output } from '../build.mjs'

const online='http://book.test/ui-intro/'
const offline=new URL('../'+output,import.meta.url).href
const book=new URL('../',import.meta.url)
const browser=await chromium.launch({channel:'chrome'})

// 挡住指定资源，直到断言完成。释放后，同一地址的重试正常通过。
function pause(gates,file,fail=false){
  const gate=Promise.withResolvers()
  gates.set(file,gate.promise)
  return ()=>gate.resolve(fail)
}

async function turning(page,selector,reduce){
  const leaf=page.locator(selector+' .flip-page')
  await leaf.waitFor({state:'visible'})
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  const moving=await leaf.evaluate(async el=>{
    const frame=()=>getComputedStyle(el).d+' '+getComputedStyle(el).transform
    const first=frame()
    if(!el.getAnimations().length)return false
    const until=performance.now()+1500
    while(performance.now()<until){
      await new Promise(requestAnimationFrame)
      if(el.isConnected && frame()!==first)return true
    }
    return false
  })
  assert.equal(moving,!reduce,selector+' · 翻页动画')
}

async function verify(width,reduce){
  const page=await browser.newPage({viewport:{width,height:800},reducedMotion:reduce?'reduce':'no-preference'})
  page.setDefaultTimeout(6000)
  const gates=new Map(), requests=[], errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',async route=>{
    const url=route.request().url()
    if(url.startsWith('file:'))return route.continue()
    if(!url.startsWith(online))return route.abort()
    const file=url.slice(online.length)
    requests.push(file)
    const gate=gates.get(file)
    gates.delete(file)
    if(await gate)return route.abort()
    await route.fulfill({path:fileURLToPath(new URL(file,book))})
  })
  const go=hash=>page.goto(online+'index.html#'+hash,{waitUntil:'commit'})
  const ready=id=>page.waitForFunction(id=>document.querySelector('.reader [aria-current]')?.hash==='#'+id &&
    document.querySelector('#demo') && !document.querySelector('.lesson-wait'),id)

  const broken=pause(gates,'style.css',true)
  const requested=page.waitForRequest(online+'style.css')
  await go('15-4')
  await requested
  broken()
  await page.waitForSelector('#opening.failed')
  assert.equal(await page.locator('#opening').evaluate(e=>e.getAnimations({subtree:true}).length),0)

  const styles=pause(gates,'style.css')
  const scripts=pause(gates,'app.js')
  const lesson=pause(gates,'chapters/radio.js')
  await Promise.all([page.waitForEvent('framenavigated'),page.locator('#opening button').press('Enter')])
  await turning(page,'#opening',reduce)
  const before=await page.locator('#opening .flip').boundingBox()
  styles()
  await page.waitForFunction(()=>!!window.chapters)
  assert.deepEqual(await page.locator('#opening .flip').boundingBox(),before)
  scripts()
  await turning(page,'.pending',reduce)
  assert.equal(requests.some(src=>src.startsWith('assets/guide')),false)
  await page.focus('.chapter-tag')
  lesson()
  await ready('15-4')
  assert.equal(await page.evaluate(()=>document.activeElement.matches('.chapter-tag')),true)
  const oldCount=requests.filter(src=>src==='chapters/radio.js').length
  await go('15-5')
  await ready('15-5')
  assert.equal(oldCount,1)
  assert.equal(requests.filter(src=>src==='chapters/radio.js').length,oldCount)

  const late=pause(gates,'chapters/gear.js')
  const fail=pause(gates,'chapters/plates.js',true)
  await go('9-1')
  await page.waitForSelector('.pending')
  await go('3-4')
  await turning(page,'.pending',reduce)
  fail()
  await page.waitForSelector('.failed [data-do=retry]')
  assert.equal(await page.locator('.pending').evaluate(e=>e.getAnimations({subtree:true}).length),0)
  await page.click('[data-do=retry]')
  await ready('3-4')
  late()
  await page.waitForFunction(()=>!!window.book.gear)
  await ready('3-4')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('guide:v1')).last),'3-4')

  const missing=pause(gates,'search-text.js',true)
  await page.click('.search')
  const searching=page.waitForRequest(online+'search-text.js')
  await page.fill('#filter','对比度')
  await searching
  await turning(page,'#results',reduce)
  const first=await page.locator('.result').first().elementHandle()
  await first.focus()
  missing()
  await page.waitForSelector('.search-info button:visible')
  assert.equal(await page.locator('#results .flip').count(),0)
  assert.equal(await first.evaluate(a=>document.activeElement===a),true)
  const index=pause(gates,'search-text.js')
  await page.locator('.search-info button').press('Enter')
  await turning(page,'#results',reduce)
  await first.focus()
  index()
  await page.waitForFunction(()=>window.searchText && !document.querySelector('#results .flip'))
  assert.equal(await first.evaluate(a=>document.activeElement===a),true)
  await page.keyboard.press('Escape')
  await page.waitForSelector('#panel',{state:'hidden'})

  await page.click('.ux-go')
  await turning(page,'.ux-symbol',reduce)
  await page.click('[data-ux-pick="1"]')
  assert.equal(await page.locator('#demo .flip').count(),0)

  const cover=pause(gates,width<=660?'assets/guide-small.webp':'assets/guide.webp',true)
  await go('home')
  await turning(page,'.picture',reduce)
  cover()
  await page.waitForSelector('.picture.failed')
  await page.locator('[data-do=cover]').press('Enter')
  await page.waitForSelector('.picture:not(.failed,.art-wait)')
  assert.equal(await page.locator('.picture .flip').count(),0)

  const count=requests.length
  await page.context().setOffline(true)
  await page.goto(offline+'#4-6')
  await ready('4-6')
  await page.click('.sys-do')
  await turning(page,'.sys-notice',reduce)
  await page.click('.sys-again')
  assert.equal(await page.locator('#demo .flip').count(),0)
  await page.click('.search')
  await page.fill('#filter','两人抄的是同一张收摊照片')
  await page.keyboard.press('Enter')
  await ready('15-4')
  assert.equal(requests.length,count)
  assert.deepEqual(errors,[])
  await page.close()
  console.log(width+' px · '+(reduce?'减少动态效果':'正常翻页')+' · 网页与断网单文件通过')
}

try{
  await verify(1280,false)
  await verify(320,false)
  await verify(375,true)
}finally{
  await browser.close()
}
