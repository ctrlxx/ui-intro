// 只供正式网页版按需加载。用固定的操作名，不读输入框、正文、链接地址或学习存档。
const preference = 'guide:analytics:v1'
const lifetime = 90 * 86400000
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const controls = [
  ['.result', 'search_result'], ['.hero .primary,.topic-intro .primary', 'start'],
  ['.turn a', 'previous'], ['.cover,.line,.toc details a,.ix-course', 'lesson'],
  ['.term,[data-term]', 'term'], ['.ix-card,.ix-scene,.ix-pairs a,.ix-nav div a,.more-terms a', 'insight_entry'],
  ['.ix-request button', 'copy'], ['.sources a,.sources summary', 'sources'],
  ['.choices [data-choice]', 'quiz'], ['#demo button,.ix-lab button', 'experiment'],
  ['[data-ix-field],[data-topic],[data-filter]', 'filter'], ['.switcher button', 'switch_view'],
  ['[data-do="next"]', 'finish'], ['[data-do="mark"]', 'bookmark']
]
const navigation = ['home','design','agents','insight','chapters','index']

function actionFor(button) {
  if (['random','search','toc','menu'].includes(button.dataset.do)) return button.dataset.do
  for (const [selector, action] of controls) if (button.matches(selector)) return action
  if (button.matches('.saved,[href="#notes"],[href="#saved"]')) return 'nav_library'
  for (const name of navigation) if (button.matches('[href="#' + name + '"]')) return 'nav_' + name
}

function privacyPanel() {
  const box = document.createElement('details')
  box.id = 'book-privacy'
  box.className = 'wrap'
  box.innerHTML = `
    <summary></summary>
    <div>
      <p>小百科默认统计页面访问、按钮点击和回访。这个浏览器会保存一个随机编号，90 天后更换。
        统计数据在 Supabase 保留 90 天，不含搜索词、笔记或答案。关闭后仍可正常阅读。</p>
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
  let viewed = false
  let unavailable = false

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
      controller.abort()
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

  async function record(action) {
    const page = main.dataset.page
    const { signal } = controller
    if (signal.aborted || !page || !action || blocked() || document.hidden) return
    let visitor = choice()
    if (visitor === null) {
      try {
        visitor = navigator.locks
          ? await navigator.locks.request(preference, () => identify(signal))
          : identify(signal)
      } catch { return }
    }
    if (!visitor || visitor === 'off') return
    const body = JSON.stringify({ id: crypto.randomUUID(), visitor, page, action })
    // 网络中断或服务端临时错误只重试一次，沿用同一事件编号。统计不阻塞跳转。
    for (let attempt = 0; attempt < 2; attempt++) {
      if (signal.aborted || blocked() || visitor !== choice()) return
      try {
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
          credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', keepalive: true,
          signal: AbortSignal.any ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : signal
        })
        if (response.status < 500) return
      } catch { /* 超时、断网和拦截均不影响阅读 */ }
      if (!attempt) await new Promise(resolve => setTimeout(resolve, 1000))
    }
  }
  function view() {
    if (viewed || controller.signal.aborted || document.hidden || !main.dataset.page) return
    viewed = true
    record('view')
  }
  function refresh() {
    if (unavailable) return
    const off = choice() === 'off' || blocked()
    summary.textContent = off ? '访问统计已关闭 · 设置' : '访问统计已开启 · 设置'
    button.value = off ? 'on' : 'off'
    button.textContent = off ? '开启统计' : '关闭统计'
    box.open = false
    if (off) {
      controller.abort()
      viewed = false
      return
    }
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
    viewed = false
    view()
  }).observe(main, { attributes: true, attributeFilter: ['data-page'] })
  window.addEventListener('pageshow', e => {
    if (e.persisted) { viewed = false; refresh() }
  })
  document.addEventListener('visibilitychange', view)
  document.addEventListener('click', event => {
    if (!event.isTrusted || document.hidden || box.contains(event.target)) return
    const button = event.target.closest('a,button,summary')
    if (button) record(actionFor(button))
  }, true)
  refresh()
}
