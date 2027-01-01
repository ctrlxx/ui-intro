// 项目脚本会在 Node 中执行。仅检查可信源文件，不联网，不安装依赖。
import { readFileSync, statSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { Script, createContext } from 'node:vm'
import { bundle, output, loadBook, outline, searchIndex } from '../../../build.mjs'

const root = new URL('../../../', import.meta.url)
const read = name => readFileSync(new URL(name,root), 'utf8')
function requireThat(ok, msg) {
  if (!ok) throw new Error(msg)
}
const text = value => typeof value === 'string' && value.trim().length > 0
const vector = value => text(value) && /<svg\b[^>]*\bviewBox=/.test(value) && /<\/svg>/.test(value)
function squareCover(value) {
  if (!vector(value)) return false
  const box=value.match(/<svg\b[^>]*\bviewBox=["']([^"']+)["']/)?.[1].trim().split(/[\s,]+/).map(Number)
  return box?.length===4 && box.every(Number.isFinite) && box[2]>0 && box[2]===box[3]
}
// 仅检查加载媒体的常见字面量，保留读者主动打开的参考链接。
const remote = /<(?:img|image|source|video|audio|iframe|script)\b[^>]*\s(?:src|srcset|poster|href|xlink:href)\s*=\s*["']?(?:https?:)?\/\/|url\(\s*["']?(?:https?:)?\/\//i
const tuple = (value, len) => Array.isArray(value) && value.length === len && value.every(text)

function checkLesson(item,id) {
  const expect = (ok, msg) => requireThat(ok, id + ' · ' + msg)
  for (const prop of ['title','intro','caption','task','figure']) expect(text(item[prop]),'缺少 '+prop)
  expect(typeof item.mount === 'function','缺少 mount(root) 互动逻辑')
  expect(Array.isArray(item.sections) && item.sections.length >= 2 &&
    item.sections.every(p=>tuple(p,2)), 'sections 至少要有两组小标题和正文，插图显示在第二组之后')
  const {plate,quiz,sources} = item
  expect(text(plate?.title) && text(plate?.caption) && vector(plate?.art),'请补全 plate 标题、SVG 和图注')
  expect(!remote.test(item.figure+plate.art),'图解依赖远程资源，请改为内嵌图片或本地 assets 文件')
  expect(text(quiz?.q) && text(quiz?.why) && Array.isArray(quiz?.options) &&
    quiz.options.length>=2 && quiz.options.length<=6 && quiz.options.every(text) &&
    new Set(quiz.options).size===quiz.options.length, '请检查题干、选项和解析')
  expect(Number.isInteger(quiz.answer) && quiz.answer>=0 && quiz.answer<quiz.options.length,'quiz.answer 越界，答案从 0 起算')
  expect(Array.isArray(sources) && sources.length && sources.every(s=>tuple(s,2) &&
    URL.canParse(s[1]) && /^https?:\/\//.test(s[1])), '来源需要名称和完整网页地址')
}

// Insight 与数字章节分别计数，双向链接仍须能在同一本书中找到。
function checkInsight({insight,insightIndex,terms},routes,names) {
  const {fields,entries,refs,text:full}=insight
  const ids=new Set(entries.map(e=>e.id)), labels=new Map()
  requireThat(ids.size===entries.length && ids.size===insightIndex.length,'Insight 标识重复或目录不完整')
  for(const [i,e] of entries.entries()){
    const expect=(ok,msg)=>requireThat(ok,'Insight / '+e.id+' · '+msg)
    expect(/^[a-z][a-z0-9-]*$/.test(e.id) && fields[e.field]?.name,'无效地址或领域')
    expect(['zh','en','question','meaning','example','request','note','keys','lab'].every(k=>text(e[k])),'词条内容不完整')
    // 同名的课内概念可有独立 Insight 实验，但必须明确连接到同一英文名和原小节。
    const sameCourse = terms.some(([zh,en,,id])=>zh===e.zh && en===e.en && id===e.lesson)
    expect((!names.has(e.zh)||sameCourse) && routes.has(e.lesson),'与原书重名但未链接原词，或没有对应课文')
    expect(text(e.connect) && terms.some(([name,,,id])=>id===e.lesson && e.connect.includes('「'+name+'」')),
      '互链提示中的术语应来自对应课文')
    expect(e.aliases.every(text),'空别名')
    for(const value of [e.zh,e.en,...e.aliases]){
      const key=value.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g,'')
      expect(!labels.has(key)||labels.get(key)===e.id,'名称或别名重复 · '+value)
      labels.set(key,e.id)
    }
    expect(e.see.length && new Set(e.see).size===e.see.length &&
      e.see.every(id=>ids.has(id)&&id!==e.id),'检查对照词链接')
    expect(e.refs.length && e.refs.every(key=>tuple(refs[key],2) &&
      URL.canParse(refs[key][1]) && refs[key][1].startsWith('https://')),'缺少来源或链接无效')
    expect(insightIndex[i][0]===e.id && full['insight/'+e.id]?.includes(e.question),'查词索引不完整')
  }
  return Object.entries(fields).map(([key,f])=>f.name+' '+entries.filter(e=>e.field===key).length).join('，')
}

// 按冷启动路由估算原始字节。首页选一张封面，全书目录用整张拼图，不重复计数。
const bytes = name => statSync(new URL(name,root)).size
const size = n => (n/1024).toFixed(1)+' KiB'

// 逐章模拟从深链接进入。离线版一次执行全书，可能掩盖网页漏掉的依赖。
function checkOutline(book,manifest){
  const outlineWindow={}
  new Script(manifest,{filename:'outline.js'}).runInNewContext({window:outlineWindow},{timeout:3000})
  requireThat(outlineWindow.chapters.length===book.chapters.length,'网页目录章数不符')
  for(const [i,row] of outlineWindow.chapters.entries()){
    const ch=book.chapters[i]
    requireThat(['key','n','topic','part','title'].every(k=>row[k]===ch[k]),'网页目录与书稿不符 · '+ch.key)
    const window={book:{},addChapter({key,lessons}){window.book[key]=lessons}}
    const context=createContext({window,document:{createElement:()=>({}),head:{appendChild(){}}}})
    for(const src of row.scripts) new Script(read(src),{filename:src}).runInContext(context,{timeout:3000})
    const items=window.book[row.key]
    requireThat(items?.length===ch.lessons.length && items.length===row.lessons.length &&
      items.every((l,j)=>l.title===row.lessons[j].title && l.quiz.answer===row.lessons[j].quiz.answer &&
        typeof l.mount==='function' && l.plate),'按需加载缺少正文、题目或图解 · '+row.key)
  }
}

function checkResources(index,book,manifest){
  const initial=index.replace(/<template id="book-sources">[\s\S]*?<\/template>/,'')
  const startup=[...initial.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])
  requireThat(startup.join(',')==='outline.js,app.js','首屏只启动 outline.js 和 app.js，章节脚本应放在书稿清单中')
  requireThat(!/<link\b[^>]*\bas=["']image["']/i.test(initial),'请按路由和屏宽预加载首图，避免在正文页请求封面')
  const styles=[...initial.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1])
  const app=read('app.js')
  new Script(app,{filename:'app.js'})
  checkOutline(book,manifest)
  const shell=[initial,app,manifest,...styles.map(read)].join('\n')
  const media=source=>new Set([...source.matchAll(/assets\/(?:[\w-]+\/)*[\w.-]+\.(?:svg|png|jpe?g|webp)\b/gi)].map(m=>m[0]))
  const all=[shell,...[...book.files].map(read)].join('\n')
  requireThat(!/data:image\/[^;]+;base64,/i.test(all),'请把嵌入的位图放到 assets，由构建脚本生成离线数据')
  for(const file of media(all)){
    const length=bytes(file)
    const limit=file==='assets/guide-small.webp'?64:100
    requireThat(length<=limit*1024,file+' 为 '+size(length)+'，超过 '+limit+' KiB，请按实际展示尺寸压缩或拆分')
  }
  const base=Buffer.byteLength(index+app+manifest)+styles.reduce((n,f)=>n+bytes(f),0)
  const images=[...media(shell)]
  const total=(...skip)=>base+images.reduce((sum,f)=>sum+(skip.includes(f)?0:bytes(f)),0)
  const small='assets/guide-small.webp', large='assets/guide.webp', atlas='assets/chapters.webp'
  const mobile=total(large,atlas), desktop=total(small,atlas), directory=total(small,large)
  if(mobile>230*1024 || desktop>260*1024 || directory>230*1024) console.warn('首页或目录超过弱网复查线，请检查新增资源和目录体积')
  return '原始资源估算 · 手机首页 '+size(mobile)+'，桌面首页 '+size(desktop)+'，全书目录（含拼图）'+size(directory)+'，轻量目录 '+size(Buffer.byteLength(manifest))
}

// 执行与构建相同的书稿清单。渲染和实际请求仍需在浏览器中检查。
export function inspect(index) {
  const book=loadBook(index)
  const {chapters,terms}=book
  requireThat(chapters?.length && Array.isArray(terms),'目录或术语未载入')
  const routes=new Set(), keys=new Set(), names=new Set(), links=[]
  const topics=new Set(['design','agents'])
  for(const ch of chapters){
    requireThat(topics.has(ch.topic),'未识别的板块 · '+ch.key+' · '+ch.topic)
    requireThat(ch.n===keys.size+1,'请检查章节编号 · '+ch.key)
    requireThat([ch.key,ch.title,ch.desc,ch.color].every(text) && !keys.has(ch.key) &&
      Array.isArray(ch.lessons) && ch.lessons.length,'章节资料缺漏或标识重复 · '+ch.key)
    if(book.extensions.has(ch.key)){
      requireThat(squareCover(ch.art) && !remote.test(ch.art),'封面需要正方形 viewBox 的离线 SVG · '+ch.key)
      requireThat(Buffer.byteLength(ch.art)<=8192,'题图会进入首页目录，请精简至 8 KiB 以内 · '+ch.key)
    }
    keys.add(ch.key)
    ch.lessons.forEach((item,i)=>{
      const id=ch.n+'-'+(i+1)
      checkLesson(item,id)
      const paragraphs=item.sections.flat().join(' ')
      for(const [,target] of paragraphs.matchAll(/href=["']#([^"']+)["']/g)) links.push([id,target])
      routes.add(id)
    })
  }
  const destinations=new Set([...routes,...topics,'home','chapters','index','notes','saved'])
  for(const [from,to] of links) requireThat(destinations.has(to),from+' · 失效的内部跳转 #'+to)
  const uncovered=new Set(routes)
  for(const t of terms){
    requireThat(tuple(t,4) && routes.has(t[3]),'无效术语或小节编号 · '+t)
    requireThat(!names.has(t[0]),'重复术语 · '+t[0])
    names.add(t[0])
    uncovered.delete(t[3])
  }
  requireThat(!uncovered.size,'缺少对应术语 · '+[...uncovered].join(', '))
  const insightReport=checkInsight(book,routes,names)
  const manifest=outline(book)
  const report=checkResources(index,book,manifest)
  const html=bundle(index)
  requireThat(!remote.test(html) && !/<script\s+src=|<link rel="stylesheet"|\bassets\//.test(html),'离线文件仍有未嵌入的项目资源')
  return {html, manifest, search:searchIndex(book), report, summary:chapters.length+' 章，'+routes.size+' 节，'+names.size+
    ' 个课内术语 · Insight '+book.insight.entries.length+' 个词（'+insightReport+'）'}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const {html,manifest,search,report,summary}=inspect(read('index.html'))
  if(!process.argv.includes('--source-only')){
    requireThat(manifest===read('outline.js'),'网页目录与源文件不同，请运行 node build.mjs')
    requireThat(search===read('search-text.js'),'全文索引与源文件不同，请运行 node build.mjs')
    requireThat(html===read(output),'离线版与源文件不同，请运行 node build.mjs')
  }
  console.log(report+'，离线版 '+size(Buffer.byteLength(html)))
  console.log('结构检查通过 · '+summary+(process.argv.includes('--source-only')?'（仅检查源码）':'，离线版已同步'))
}
