const origin = 'https://ui.czk.ai'
const cors = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Expose-Headers': 'X-Book-Events',
  'X-Book-Events': '2',
  'Access-Control-Max-Age': '3600',
  'Cache-Control': 'no-store',
  'Vary': 'Origin'
}
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const actions = new Set([
  'view','nav_home','nav_design','nav_agents','nav_insight','nav_chapters','nav_index','nav_library',
  'start','random','lesson','previous','finish','bookmark','quiz','experiment','sources',
  'search','search_result','filter','term','insight_entry','copy','toc','menu','switch_view'
])
const detailActions = new Set([...actions, 'dwell','theme','suggestion','up','close','export','other'])
const pages = new Set(['home','design','agents','chapters','index','library','insight'])
// 只接受已出版词条。不能用用户提交的任意英文短语、URL 或搜索词充当词条。
const entries = `
  coyote-time input-buffering variable-jump-height hitstop impact-frame hitstun hitbox hurtbox
  invincibility-frames startup-frames active-frames recovery-frames
  perceived-latency optimistic-ui graceful-degradation progressive-enhancement response-time
  pessimistic-update skeleton-screen layout-shift empty-state visibility-of-system-status
  error-prevention error-recovery progressive-disclosure information-scent information-foraging-theory
  signifier breadcrumbs faceted-navigation tabs accordion modal-dialog focus-order autocomplete
  inline-validation liveness safety deadlock-freedom deadlock livelock starvation fairness
  linearizability sequential-consistency race-condition vacuously-true existential-quantification
  anticipation affordance semantic-zoom backpressure hysteresis goodput
`
for (const id of entries.trim().split(/\s+/)) pages.add('insight/' + id)

const validId = value => typeof value === 'string' && uuid.test(value)
const validPage = value => typeof value === 'string' && (pages.has(value) || /^([1-9]|1[0-5])-[1-6]$/.test(value))
const bounded = (value, max) => Number.isInteger(value) && value >= 0 && value <= max

export function validEvent(data) {
  if (!data || typeof data !== 'object' || !validId(data.id) || !validId(data.visitor) || data.id === data.visitor ||
      !validPage(data.page)) return false
  // 已缓存的旧网页只能继续写原有汇总。明细必须字段齐全，拒绝任意附加数据。
  const size = Object.keys(data).length
  if (size === 4) return actions.has(data.action)
  if (size !== 9 || !detailActions.has(data.action) || !validId(data.session) || !validId(data.view) ||
      !bounded(data.visibleMs, 86400000) || !bounded(data.scrollPct, 100)) return false
  if (data.session === data.visitor || data.view === data.visitor ||
      data.session === data.view || data.session === data.id) return false
  if (data.action === 'view') {
    return data.id === data.view && data.visibleMs === 0 && data.scrollPct === 0 && data.target === null
  }
  if (data.id === data.view) return false
  if (data.action === 'dwell') return data.visibleMs > 0 && data.target === null
  return data.target === null || validPage(data.target)
}

const maxBytes = 512
async function readEvent(req) {
  if (!req.body) return null
  let bytes = 0, text = ''
  const decoder = new TextDecoder('utf-8', { fatal: true })
  for await (const chunk of req.body) {
    bytes += chunk.length
    if (bytes > maxBytes) throw new RangeError()
    text += decoder.decode(chunk, { stream: true })
  }
  return JSON.parse(text + decoder.decode())
}

const encoder = new TextEncoder()
const hmac = { name: 'HMAC', hash: 'SHA-256' }
async function visitorKey(url, secret, pepper) {
  // 已有独立密钥时保持原有统计口径。配置损坏时停止写入。
  if (pepper !== undefined) {
    if (typeof pepper !== 'string' || !/^[a-f0-9]{64}$/.test(pepper)) return null
    return crypto.subtle.importKey('raw', encoder.encode(pepper), hmac, false, ['sign'])
  }
  // 托管环境只用新版服务端密钥派生不可导出的统计子密钥，按项目和用途隔离。
  if (!url || typeof secret !== 'string' || !/^sb_secret_[A-Za-z0-9_-]{20,}$/.test(secret)) return null
  const source = await crypto.subtle.importKey('raw', encoder.encode(secret), 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey({
    name: 'HKDF', hash: 'SHA-256', salt: encoder.encode(url),
    info: encoder.encode('ui-intro/book-event/visitor/v1')
  }, source, { ...hmac, length: 256 }, false, ['sign'])
}

async function pseudonym(key, visitor) {
  const digest = await crypto.subtle.sign('HMAC', key, encoder.encode('book:v1:' + visitor))
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('')
}

export function createHandler({ url, secret, pepper }, send = fetch) {
  const key = visitorKey(url, secret, pepper).catch(() => null)
  return async function handle(req) {
    if (req.headers.get('origin') !== origin) return new Response(null, { status: 403 })
    const reply = status => new Response(null, { status, headers: cors })
    if (req.method === 'OPTIONS') return reply(204)
    if (req.method !== 'POST') return reply(405)
    if (req.headers.get('sec-gpc') === '1' || req.headers.get('dnt') === '1') return reply(204)
    const signingKey = await key
    if (!url || !secret || !signingKey) return reply(503)
    if (new URL(req.url).search) return reply(400)
    if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415)
    if (Number(req.headers.get('content-length')) > maxBytes) return reply(413)
    let data
    try {
      data = await readEvent(req)
    } catch (error) {
      return reply(error instanceof RangeError ? 413 : 400)
    }
    if (!validEvent(data)) return reply(400)

    try {
      // 不转发浏览器的请求头、凭据、地址或附加字段。只调用固定的写入函数。
      const headers = { apikey: secret, 'Content-Type': 'application/json' }
      if (secret.startsWith('eyJ')) headers.Authorization = 'Bearer ' + secret
      const payload = {
        p_id: data.id, p_visitor: await pseudonym(signingKey, data.visitor),
        p_page: data.page, p_action: data.action
      }
      if (data.view) Object.assign(payload, {
        p_session: data.session, p_view: data.view, p_target: data.target,
        p_visible_ms: data.visibleMs, p_scroll_pct: data.scrollPct
      })
      const response = await send(url + '/rest/v1/rpc/record_book_event', {
        method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(5000),
        body: JSON.stringify(payload)
      })
      if (!response.ok) return reply(503)
      const accepted = await response.json()
      return reply(accepted === true ? 204 : accepted === false ? 429 : 503)
    } catch {
      return reply(503)
    }
  }
}
