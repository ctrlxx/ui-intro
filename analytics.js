// 仅正式网页版加载。只传固定操作名和已出版的页面编号，不传输入值、URL 或学习存档。
const preference = 'guide:analytics:v1'
const lifetime = 90 * 86400000
const maxVisibleMs = 86400000
const checkpointMs = 60000
const detailOnly = new Set(['dwell','theme','suggestion','up','close','export','other'])
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const controls = [
  ['.result', 'search_result'], ['.hero .primary,.topic-intro .primary', 'start'],
  ['.turn a', 'previous'], ['.cover,.line,.toc details a,.ix-course,.shelf-item a', 'lesson'],
  ['.term,[data-term]', 'term'], ['.ix-card,.ix-scene,.ix-pairs a,.ix-nav div a,.more-terms a,.ix-turn [href^="#insight/"]', 'insight_entry'],
  ['.ix-back,.ix-category,.ix-turn a', 'nav_insight'], ['.toc summary', 'toc'],
  ['.ix-request button', 'copy'], ['.sources a,.sources summary', 'sources'],
  ['.choices [data-choice]', 'quiz'], ['#demo *,.ix-lab *', 'experiment'],
  ['[data-ix-field],[data-topic],[data-filter]', 'filter'], ['.switcher button', 'switch_view'],
  ['[data-do="next"]', 'finish'], ['[data-do="mark"],[data-remove]', 'bookmark'],
  ['.theme-picker button', 'theme'], ['[data-query],.ix-suggest button', 'suggestion']
]
const navigation = ['home','design','agents','insight','chapters','index']

function actionFor(button) {
  if (['random','search','toc','menu','up','close','export'].includes(button.dataset.do)) return button.dataset.do
  for (const [selector, action] of controls) if (button.matches(selector)) return action
  if (button.matches('.saved,[href="#notes"],[href="#saved"]')) return 'nav_library'
  for (const name of navigation) if (button.matches('[href="#' + name + '"]')) return 'nav_' + name
  return 'other'
}

function targetFor(control) {
  if (!control.matches('a[href^="#"]') || typeof control.hash !== 'string') return null
  const code = control.hash.slice(1).split('?', 1)[0]
  if (code === 'notes' || code === 'saved') return 'library'
  if (navigation.includes(code) || /^([1-9]|1[0-5])-[1-6]$/.test(code)) return code
  return window.insightIndex.some(([id]) => code === 'insight/' + id) ? code : null
}

function privacyPanel() {
  const box = document.createElement('details')
  box.id = 'book-privacy'
  box.className = 'wrap'
  box.innerHTML = `
    <summary></summary>
    <div>
      <p>小百科默认用随机编号关联这个浏览器的访问、点击和回访，记录每页的可见停留时间和最远滚动进度。
        编号每 90 天更换，明细在 Supabase 保留 90 天。不会上传搜索词、笔记或答案。关闭后仍可正常阅读。</p>
      <button type="button"></button>
    </div>`
  const style = document.createElement('style')
  style.textContent = `
    #book-privacy{font-size:14px;line-height:1.65;padding:14px 0;color:var(--grey)}
    #book-privacy summary{width:fit-content;margin:auto;cursor:pointer;padding:6px}
    #book-privacy[open]{border-top:1px solid var(--rule);color:var(--ink)}
    #book-privacy[open] summary{font-weight:700;margin:0;padding-left:0}
    #book-privacy>div{display:flex;align-items:center;gap:10px 24px;flex-wrap:wrap}
    #book-privacy p{flex:1 1 480px}
    #book-privacy button{padding:8px 12px;border:1px solid var(--ink);border-radius:10px;min-width:88px;min-height:42px}
    #book-privacy button:hover{color:var(--blue);border-color:currentColor}`
  document.head.append(style)
  return box
}

export function start(ref) {
  const main = document.querySelector('#content')
  const blocked = () => navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1'
  if (!main || document.querySelector('#opening, #book-privacy') || blocked() || !crypto.randomUUID) return
  const endpoint = 'https://' + ref + '.supabase.co/functions/v1/book-event'
  const box = privacyPanel()
  const summary = box.querySelector('summary')
  const button = box.querySelector('button')
  main.after(box)
  let controller = new AbortController()
  let current, session, timer
  let leaving = false
  let unavailable = false
  let summariesOnly = false

  // null 表示尚无有效编号。旧版明确关闭的浏览器始终保留 off。
  function choice() {
    if (unavailable) return 'off'
    try {
      const stored = localStorage.getItem(preference)
      if (stored === 'off' || stored === null) return stored
      const { id, until } = JSON.parse(stored)
      if (typeof id !== 'string' || !uuid.test(id) || !Number.isSafeInteger(until)) return 'off'
      return until > Date.now() ? id : null
    } catch { return 'off' }
  }

  function save(enabled) {
    try {
      const value = enabled ? JSON.stringify({ id: crypto.randomUUID(), until: Date.now() + lifetime }) : 'off'
      localStorage.setItem(preference, value)
    } catch {
      unavailable = true
      discard()
      box.open = false
      summary.textContent = '无法保存设置，本页统计已关闭'
      button.hidden = true
    }
  }

  function identify(signal) {
    if (signal.aborted || blocked() || document.hidden) return 'off'
    // 首次同时打开多个标签页时，在锁内复查，避免各自生成编号或覆盖关闭设置。
    if (choice() === null) save(true)
    return choice()
  }

  async function record(action, target = null) {
    if (summariesOnly && detailOnly.has(action)) return
    const { visitor, id: view, page, scrollPct, elapsed, since } = current
    const { signal } = controller
    const id = action === 'view' ? view : crypto.randomUUID()
    const ms = elapsed + (since === null ? 0 : performance.now() - since)
    const visibleMs = action === 'view' ? 0 : Math.min(maxVisibleMs, Math.floor(ms))
    if (action === 'dwell' && !visibleMs) return
    const base = { id, visitor, page, action }
    const legacy = summariesOnly
    let body = JSON.stringify(legacy ? base :
      { ...base, session: session.id, view, target, visibleMs, scrollPct })
    // 网络中断或服务端临时错误只重试一次，沿用同一事件编号。统计不阻塞跳转。
    for (let attempt = 0; attempt < 2; attempt++) {
      if (signal.aborted || blocked() || visitor !== choice()) return
      try {
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
          credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', keepalive: true,
          signal: AbortSignal.any ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : signal
        })
        // 旧函数不识别九字段，返回 400 且无版本头。本次打开保留原有汇总，刷新后再探测。
        if (!attempt && !legacy && action === 'view' && response.status === 400 &&
            !response.headers.has('X-Book-Events')) {
          summariesOnly = true
          clearInterval(timer)
          body = JSON.stringify(base)
          continue
        }
        if (response.status < 500) return
      } catch { /* 超时、断网和拦截均不影响阅读 */ }
      if (!attempt) await new Promise(resolve => setTimeout(resolve, 1000))
    }
  }
  // 每次成功显示都拥有独立编号。所有快照用累计前台时长，网络乱序也能按最大值汇总。
  function pause() {
    if (!current || current.since === null) return
    clearInterval(timer)
    current.elapsed += performance.now() - current.since
    current.since = null
    record('dwell')
  }
  function discard() {
    clearInterval(timer)
    current = null
    session = null
    controller.abort()
  }
  async function view() {
    const { signal } = controller
    if (signal.aborted || blocked() || leaving || document.hidden || !main.dataset.page) return
    let visitor = choice()
    if (visitor === null) {
      try {
        visitor = navigator.locks
          ? await navigator.locks.request(preference, () => identify(signal))
          : identify(signal)
      } catch { return }
    }
    const page = main.dataset.page
    if (!visitor || visitor === 'off' || signal.aborted || blocked() || leaving ||
        document.hidden || !page || visitor !== choice()) return
    if (session?.visitor !== visitor) {
      clearInterval(timer)
      session = { visitor, id: crypto.randomUUID() }
      current = null
    }
    if (!current) {
      current = { id: crypto.randomUUID(), visitor, page, elapsed: 0, since: null, scrollPct: 0 }
      record('view')
    }
    if (current.since !== null) return
    current.since = performance.now()
    if (summariesOnly) return
    timer = setInterval(() => {
      if (document.hidden) return pause()
      if (blocked() || choice() !== current.visitor) return refresh()
      record('dwell')
      if (current.elapsed + performance.now() - current.since >= maxVisibleMs) clearInterval(timer)
    }, checkpointMs)
  }
  function refresh() {
    if (unavailable) return
    const off = choice() === 'off' || blocked()
    summary.textContent = off ? '访问统计已关闭 · 设置' : '访问统计已开启 · 设置'
    button.value = off ? 'on' : 'off'
    button.textContent = off ? '开启统计' : '关闭统计'
    box.open = false
    if (off || (session && session.visitor !== choice())) discard()
    if (off) return
    if (controller.signal.aborted) controller = new AbortController()
    view()
  }
  button.addEventListener('click', event => {
    if (!event.isTrusted || unavailable) return
    const enable = button.value === 'on'
    if (!enable || (choice() === 'off' && !blocked())) save(enable)
    refresh()
    summary.focus({ preventScroll: true })
  })
  window.addEventListener('storage', e => {
    if (e.key === preference || e.key === null) refresh()
  })
  new MutationObserver(() => {
    // 路由可能已清空或替换 data-page，仍按旧页面结算，不把加载等待计入下一页。
    pause()
    current = null
    view()
  }).observe(main, { attributes: true, attributeFilter: ['data-page'] })
  window.addEventListener('pagehide', () => {
    leaving = true
    pause()
    current = null
  })
  window.addEventListener('pageshow', e => {
    if (e.persisted) { leaving = false; refresh() }
  })
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : view())
  window.addEventListener('scroll', () => {
    if (!current || current.since === null || document.hidden) return
    const range = document.documentElement.scrollHeight - innerHeight
    if (range > 0) current.scrollPct = Math.max(current.scrollPct, Math.min(100, Math.round(100 * scrollY / range)))
  }, { passive: true })
  document.addEventListener('click', event => {
    if (!current || current.since === null || !event.isTrusted || document.hidden || box.contains(event.target)) return
    const control = event.target.closest('a,button,summary,input:is([type=range],[type=checkbox],[type=radio])')
    if (control) record(actionFor(control), targetFor(control))
  }, true)
  refresh()
}
