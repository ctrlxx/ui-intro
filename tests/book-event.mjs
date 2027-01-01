// Node.js 22，无网络。覆盖入口校验、服务端凭据隔离和当前全部出版页面。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { loadBook } from '../build.mjs'
import { createHandler, validEvent } from '../supabase/functions/book-event/handler.mjs'

const origin = 'https://ui.czk.ai'
const event = { id: crypto.randomUUID(), visitor: crypto.randomUUID(), page: 'home', action: 'view' }
const view = { ...event, session: crypto.randomUUID(), view: event.id, visibleMs: 0, scrollPct: 0, target: null }
const dwell = { ...view, id: crypto.randomUUID(), action: 'dwell', visibleMs: 13200, scrollPct: 68 }
const options = { url: 'https://db.invalid', secret: 'test-server-key', pepper: 'a'.repeat(64) }
function request(body = event, { method='POST', headers, query='' } = {}) {
  return new Request('https://test.invalid/functions/v1/book-event' + query, {
    method, headers: { origin, 'Content-Type':'application/json', ...headers },
    body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined
  })
}

test('网页目录与服务端的页面白名单一致', () => {
  const book = loadBook(readFileSync(new URL('../index.html',import.meta.url),'utf8'))
  const published = [
    ...book.chapters.flatMap(ch=>ch.lessons.map((_,i)=>ch.n+'-'+(i+1))),
    ...book.insightIndex.map(([id])=>'insight/'+id)
  ]
  for (const page of published) {
    assert(validEvent({ ...event,page }),page)
    assert(validEvent({ ...dwell,page }),page)
    assert(validEvent({ ...dwell,action:'search_result',target:page }),page)
  }
})

test('新版明细仅传固定字段和脱敏访客编号，旧客户端仍发四字段', async () => {
  const calls = []
  const handle = createHandler(options,async (url,init)=>{
    assert.equal(url,options.url+'/rest/v1/rpc/record_book_event')
    assert(!init.body.includes(view.visitor))
    calls.push(JSON.parse(init.body))
    return Response.json(true)
  })
  const click = { ...dwell, id:crypto.randomUUID(), action:'insight_entry', target:'insight/coyote-time' }
  for (const item of [event,view,dwell,click]) {
    assert.equal((await handle(request(item))).status,204)
  }
  const visitor = calls[0].p_visitor
  assert.match(visitor,/^[a-f0-9]{64}$/)
  assert.equal(Object.keys(calls[0]).length,4)
  for (const [i,item] of [view,dwell,click].entries()) {
    assert.deepEqual(calls[i+1],{
      p_id:item.id, p_visitor:visitor, p_page:'home', p_action:item.action, p_session:view.session,
      p_view:view.id, p_target:item.target, p_visible_ms:item.visibleMs, p_scroll_pct:item.scrollPct
    })
  }
  for (const action of ['theme','suggestion','up','close','export','other']) {
    assert(validEvent({...click, action, target:null}))
  }
  assert(validEvent({...dwell,visibleMs:86400000,scrollPct:100}))
})

test('明细拒绝夹带隐私字段、非法关联、非整数或越界的时间和滚动数据', async () => {
  let writes=0
  const handle=createHandler(options,()=>{writes++})
  const click={...dwell, action:'lesson',target:'2-2'}
  for (const bad of [
    {...event,action:'dwell'}, {...event,view:view.id}, {...view,id:dwell.id}, {...view,scrollPct:1},
    {...view,target:'home'}, {...view,visibleMs:1}, {...click,view:click.id}, {...click,session:click.view},
    {...click,view:click.visitor}, {...click,id:click.visitor}, {...click,session:click.visitor},
    {...click,target:'https://example.org'}, {...click,target:'insight/not-in-book'},
    {...click,target:'home?note=private'}, {...click,target:'16-1'}, {...click,target:undefined},
    {...click,target:['home']}, {...click,note:'private'}, {...click,page:'library?secret'},
    {...dwell,visibleMs:0}, {...dwell,visibleMs:86400001}, {...dwell,visibleMs:0.5},
    {...dwell,visibleMs:-1}, {...dwell,visibleMs:'1000'}, {...dwell,scrollPct:101},
    {...dwell,scrollPct:-1}, {...dwell,scrollPct:1.1}, {...dwell,scrollPct:null},
    {...dwell,target:'library'}, {...dwell,session:'bad'}, {...dwell,view:[]}
  ]) assert.equal((await handle(request(bad))).status,400,JSON.stringify(bad))
  assert.equal((await handle(request(dwell,{headers:{'Sec-GPC':'1'}}))).status,204)
  assert.equal((await handle(request(click,{headers:{DNT:'1'}}))).status,204)
  assert.equal(writes,0)
})

test('只接受本站 JSON POST。预检和浏览器隐私信号不写库', async () => {
  let writes = 0
  const handle = createHandler(options, () => { writes++ })
  for (const origin of ['null', 'http://ui.czk.ai', 'https://ui.czk.ai.example.org', '']) {
    const denied = await handle(request(event,{ headers:{ origin } }))
    assert.equal(denied.status,403)
    assert.equal(denied.headers.get('access-control-allow-origin'),null)
  }
  const preflight = await handle(request(event,{ method:'OPTIONS' }))
  assert.equal(preflight.status,204)
  assert.equal(preflight.headers.get('access-control-allow-origin'),origin)
  assert.equal(preflight.headers.get('access-control-allow-credentials'),null)
  const rejected=await handle(request({}))
  assert.equal(rejected.headers.get('access-control-expose-headers'),'X-Book-Events')
  assert.equal(rejected.headers.get('x-book-events'),'2')
  assert.equal((await handle(request(event,{ method:'GET' }))).status,405)
  assert.equal((await handle(request(event,{ headers:{ 'Content-Type':'text/plain' } }))).status,415)
  assert.equal((await handle(request(event,{ query:'?q=note' }))).status,400)
  for (const header of ['Sec-GPC','DNT']) {
    assert.equal((await handle(request(event,{ headers:{ [header]:'1' } }))).status,204)
  }
  assert.equal(writes,0)
})

test('畸形、超大、多余或伪造字段在接触数据库前拒绝', async () => {
  let writes = 0
  const handle = createHandler(options, () => { writes++ })
  const invalid = ['invalid','null',[],{}, { note:'内容' }, { timestamp:'2026-01-01' },
    { visitor:'123' }, { id:[event.id] }, { visitor:[event.visitor] }, { action:'test' },
    { action:'__proto__' }, { page:'0-1' }, { page:'15-7' }, { page:'insight/secret' },
    { page:'insight?q=abc' }, { page:'https://example.org' }, { page:['home'] }]
  for (const item of invalid) {
    const value = Object.keys(item).length && item.constructor === Object ? { ...event,...item } : item
    assert.equal((await handle(request(value))).status,400)
  }
  assert.equal((await handle(request('汉'.repeat(200)))).status,413)
  assert.equal((await handle(request(event,{ headers:{ 'Content-Length':'9999999' } }))).status,413)
  assert.equal(writes,0)
})

test('只调用固定 RPC，原始访客编号和浏览器请求头不进入数据库', async () => {
  const calls = []
  const send = async (url, init) => {
    assert.equal(url,options.url+'/rest/v1/rpc/record_book_event')
    assert.equal(init.method,'POST')
    assert.equal(init.redirect,'error')
    assert.deepEqual(init.headers,{ apikey:options.secret, 'Content-Type':'application/json' })
    assert(!init.body.includes(event.visitor))
    const payload = JSON.parse(init.body)
    assert.deepEqual(Object.keys(payload).sort(),['p_action','p_id','p_page','p_visitor'])
    assert.match(payload.p_visitor,/^[a-f0-9]{64}$/)
    assert.equal(payload.p_id,event.id)
    calls.push(payload)
    return Response.json(true)
  }
  const handle = createHandler(options,send)
  const response = await handle(request(event,{ headers:{ Authorization:'private', 'X-Forwarded-For':'127.0.0.1' } }))
  assert.equal(response.status,204)
  assert.equal(await response.text(),'')
  await handle(request({ ...event,action:'nav_design' }))
  await createHandler({ ...options,pepper:'b'.repeat(64) },send)(request())
  assert.equal(calls.length,3)
  assert.equal(calls[0].p_visitor,calls[1].p_visitor)
  assert.notEqual(calls[0].p_visitor,calls[2].p_visitor)
})

test('无法写入、配置缺失、达到限额均不泄露内部错误', async () => {
  let writes = 0
  for (const field of ['secret','url','pepper']) {
    const handler = createHandler({ ...options,[field]:undefined }, () => { writes++ })
    assert.equal((await handler(request())).status,503)
  }
  assert.equal(writes,0)
  for (const [send,status] of [
    [() => Response.json(false),429],
    [() => Response.json({error:'private'}),503],
    [() => new Response('private',{status:403}),503],
    [() => { throw new Error('private') },503]
  ]) {
    const result = await createHandler(options,send)(request())
    assert.equal(result.status,status)
    assert.equal(await result.text(),'')
  }
})

test('托管环境按项目和用途派生密钥，冷启动和重复请求保持访客编号稳定', async () => {
  const secret = 'sb_secret_' + 'x'.repeat(32)
  const runtime = { url:options.url, secret }
  const visitors = []
  const send = async (_, init) => {
    const { p_visitor } = JSON.parse(init.body)
    assert.match(p_visitor, /^[a-f0-9]{64}$/)
    assert(!init.body.includes(event.visitor) && !init.body.includes(secret))
    visitors.push(p_visitor)
    return Response.json(true)
  }
  const record = async (opts, body=event) => {
    const result = await createHandler(opts,send)(request(body))
    assert.equal(result.status,204)
    assert.equal(await result.text(),'')
    return visitors.at(-1)
  }
  const first = await record(runtime)
  assert.equal(await record(runtime, { ...event, id:crypto.randomUUID(), action:'start' }),first)
  assert.notEqual(await record(runtime, { ...event, visitor:crypto.randomUUID() }),first)
  assert.notEqual(await record({ ...runtime,url:'https://other.invalid' }),first)
  assert.notEqual(await record({ ...runtime,secret:secret+'x' }),first)
  const own = await record({ ...runtime,pepper:options.pepper })
  assert.equal(own,await record(options))
  assert.notEqual(own,first)
  const before = visitors.length
  for (const bad of [{ pepper:'' },{ pepper:'invalid' },{ secret:'sb_publishable_'+'x'.repeat(32) },
    { secret:'sb_secret_short' },{ secret:undefined },{ url:undefined }]) {
    assert.equal((await createHandler({ ...runtime,...bad },send)(request())).status,503)
  }
  assert.equal(visitors.length,before)
})
