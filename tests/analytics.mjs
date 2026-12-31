// 只拦截本地书稿。即使项目已经上线，也不向远程数据库发送样本。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { output } from '../build.mjs'
import { validEvent } from '../supabase/functions/book-event/handler.mjs'

const root = new URL('../',import.meta.url)
const ref = 'abcdefghijklmnopqrst'
const site = 'https://ui.czk.ai/'
const endpoint = 'https://' + ref + '.supabase.co/functions/v1/book-event'
const preference = 'guide:analytics:v1'
const browser = await chromium.launch({ channel:'chrome' })
const html = readFileSync(new URL('index.html',root),'utf8')
const offline = readFileSync(new URL(output,root),'utf8')
assert(!offline.includes('bookAnalyticsRef') && !offline.includes('analytics.js') && !offline.includes('supabase.co'))
const config = value => html.replace(/const bookAnalyticsRef = '[a-z0-9]*'/, "const bookAnalyticsRef = '" + value + "'")
const cors = { 'Access-Control-Allow-Origin':site.slice(0,-1), 'Access-Control-Allow-Headers':'Content-Type' }
const wait = async (page, count) => page.waitForFunction(count => window.posted >= count, count)

async function open({ width=1280, hash='home', project=ref, base=site, init, failFirst=false }={}) {
  const ctx = await browser.newContext({ viewport:{ width,height:840 } })
  const events = [], errors = [], assets = [], gates = new Map()
  await ctx.addInitScript(() => {
    window.posted = 0
    const send = window.fetch
    window.fetch = async (...args) => {
      const response = await send(...args)
      window.posted++
      return response
    }
  })
  if (init) await ctx.addInitScript(init)
  ctx.on('page', page => {
    page.setDefaultTimeout(5000)
    page.on('pageerror', err => errors.push(err.message))
  })
  await ctx.route('**/*', async route => {
    const req = route.request(), url = req.url()
    if (url === endpoint) {
      if (req.method()==='OPTIONS') return route.fulfill({ status:204, headers:cors })
      const body = req.postDataJSON()
      events.push({ body, headers:req.headers(), method:req.method() })
      return route.fulfill({ status:failFirst && events.length===1 ? 503 : 204, headers:cors })
    }
    if (!url.startsWith(base)) { errors.push('意外的外部请求 ' + url); return route.abort() }
    const file = url.slice(base.length).split('?')[0]
    assets.push(file)
    if (file==='index.html') return route.fulfill({ contentType:'text/html', body:config(project) })
    const gate = gates.get(file)
    gates.delete(file)
    if (await gate) return route.abort()
    await route.fulfill({ path:fileURLToPath(new URL(file,root)) })
  })
  const page = await ctx.newPage()
  const go = hash => page.goto(base+'index.html?private=DO_NOT_SEND#'+hash)
  await go(hash)
  await page.waitForSelector('#content[data-page]')
  const hold = file => {
    const gate = Promise.withResolvers()
    gates.set(file,gate.promise)
    return gate.resolve
  }
  const close = async () => {
    await ctx.close()
    assert.deepEqual(errors,[])
    for (const { body, headers, method } of events) {
      assert.equal(method,'POST')
      assert.equal(headers.origin,site.slice(0,-1))
      assert(!headers.referer && !headers.authorization && !headers.cookie && !headers.apikey)
      assert(!JSON.stringify(body).includes('DO_NOT_SEND'))
      assert(validEvent(body),JSON.stringify(body))
    }
  }
  return { ctx, page, events, assets, go, hold, close }
}

const choose = (page,value) => page.click('#book-privacy [value="'+value+'"]')
const current = page => page.evaluate(key => localStorage.getItem(key),preference)
async function permissionAndRoutes(width) {
  const { page:p, events, go, hold, close } = await open({ width })
  await p.waitForSelector('#book-privacy[open]')
  assert.equal(await current(p),null)
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await p.click('.volume[href="#design"]')
  await p.waitForSelector('#content[data-page="design"]')
  await choose(p,'off')
  await p.reload()
  await p.waitForSelector('#book-privacy:not([open])')
  assert.equal(await current(p),'off')
  assert.deepEqual(events,[])
  await p.click('#book-privacy summary')
  await choose(p,'on')
  await wait(p,1)
  const id = JSON.parse(await current(p)).id
  assert.equal(events[0].body.visitor,id)
  await p.click('#book-privacy summary')
  await choose(p,'on')
  assert.equal(JSON.parse(await current(p)).id,id)
  await p.click('.actions .primary')
  await p.waitForSelector('#demo')
  await wait(p,3)
  assert.deepEqual(events.map(e=>[e.body.page,e.body.action]).sort(),
    [['design','view'],['design','start'],['1-1','view']].sort())
  await p.fill('#note','<DO_NOT_SEND>这是一条笔记')
  await p.locator('[data-choice]').first().click()
  await p.click('[data-do=mark]')
  await p.click('.search')
  await p.fill('#filter','DO_NOT_SEND 搜索')
  await p.keyboard.press('Escape')
  await wait(p,6)
  assert.deepEqual(events.slice(3).map(e=>e.body.action).sort(),['bookmark','quiz','search'])
  await go('insight?q=DO_NOT_SEND')
  await p.waitForSelector('#ix-query')
  await wait(p,7)
  assert.equal(events.at(-1).body.page,'insight')
  await p.fill('#ix-query','土狼时间')
  await p.click('.ix-card[href="#insight/coyote-time"]')
  await p.waitForSelector('.ix-entry')
  await wait(p,9)
  assert.equal(events.filter(e=>e.body.action==='insight_entry').length,1)
  assert.equal(events.filter(e=>e.body.page==='insight/coyote-time'&&e.body.action==='view').length,1)
  await go('insight/not-a-real-id')
  await p.waitForSelector('.ix .empty')
  const delayed = hold('chapters/gear.js')
  await go('9-1')
  await p.waitForSelector('.lesson-wait')
  await go('home')
  await wait(p,10)
  delayed(false)
  await p.waitForFunction(()=>!!window.book.gear)
  const fail = hold('chapters/radio.js')
  await go('15-1')
  await p.waitForSelector('.lesson-wait')
  fail(true)
  await p.waitForSelector('.failed [data-do=retry]')
  assert.equal(events.length,10)
  await p.click('[data-do=retry]')
  await wait(p,11)
  assert.equal(events.at(-1).body.page,'15-1')
  await p.reload()
  await wait(p,1)
  assert.equal(events.length,12)
  assert(events.every(e=>e.body.visitor===id))
  assert.equal(new Set(events.map(e=>e.body.id)).size,events.length)
  await p.click('#book-privacy summary')
  await choose(p,'off')
  await go('notes')
  await p.waitForSelector('.library')
  assert.equal(await current(p),'off')
  assert.match(await p.locator('.shelf-item p').innerText(),/DO_NOT_SEND/)
  assert.equal(events.length,12)
  await close()
  console.log(width+' px · 主动同意、拒绝与撤销、跳转与点击、加载失败、重复访问、笔记及查词隐私通过')
}

async function privacy() {
  for (const opts of [
    { project:'' }, { project:'untrusted' }, { base:'http://ui.czk.ai/' }, { base:'https://mirror.invalid/' },
    { init:()=>Object.defineProperty(navigator,'doNotTrack',{value:'1'}) },
    { init:()=>Object.defineProperty(navigator,'globalPrivacyControl',{value:true}) },
    { init:()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('storage denied')}}) }
  ]) {
    const {page,events,assets,go,close} = await open(opts)
    await go('agents')
    await page.waitForSelector('#content[data-page="agents"]')
    if (!opts.init) assert(!assets.includes('analytics.js'))
    assert.deepEqual(events,[])
    await close()
  }
  const { page, events, close } = await open({ init:()=>{
    if (location.origin==='https://ui.czk.ai') localStorage.setItem('guide:analytics:v1',
      JSON.stringify({ id:crypto.randomUUID(), until:Date.now()-1000 }))
  } })
  await page.waitForSelector('#book-privacy[open]')
  assert.equal(await current(page),null)
  assert.deepEqual(events,[])
  await close()
  console.log('配置缺失、镜像、非 HTTPS、隐私信号、本地存储不可用和编号过期均不发送')
}

async function retryAndRevoke() {
  const { ctx, page, events, close } = await open({ failFirst:true })
  await choose(page,'on')
  await wait(page,2)
  assert.deepEqual(events[0].body,events[1].body)
  const tab = await ctx.newPage()
  await tab.goto(site+'index.html#chapters')
  await wait(tab,1)
  assert.equal(events[2].body.visitor,events[0].body.visitor)
  await tab.click('#book-privacy summary')
  await choose(tab,'off')
  await page.locator('#book-privacy summary').filter({hasText:'已关闭'}).waitFor()
  await page.click('.volume[href="#agents"]')
  await page.waitForSelector('#content[data-page="agents"]')
  assert.equal(events.length,3)
  await close()
  console.log('失败重试沿用事件编号，同站多标签页共享撤回选择')
}

try {
  await permissionAndRoutes(1280)
  await permissionAndRoutes(320)
  await privacy()
  await retryAndRevoke()
} finally { await browser.close() }
