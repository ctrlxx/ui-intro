// Only execute trusted, local book sources. The HTML template fixes their offline order.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { Script, createContext } from 'node:vm'
const path = file => new URL(file, import.meta.url)
const read = file => readFileSync(path(file), 'utf8')
export const output = 'UI-UE-设计图鉴.html'
const types = {svg:'svg+xml',png:'png',jpg:'jpeg',jpeg:'jpeg',webp:'webp'}
const sources = /<template id="book-sources">([\s\S]*?)<\/template>\s*<script src="outline\.js"><\/script>/

export function loadBook(index) {
  const template = index.match(sources)?.[1]
  if (!template) throw new Error('找不到书稿清单或 outline.js')
  const window = {book:{}}
  const context = createContext({window,document:{createElement:()=>({}),head:{appendChild(){}}}})
  const files = new Set()
  const extensions = new Set()
  for (const [,src] of template.matchAll(/<script src="([^"]+)"><\/script>/g)) {
    if (files.has(src)) throw new Error('重复加载 '+src)
    files.add(src)
    const before = window.chapters?.length
    new Script(read(src),{filename:src}).runInContext(context,{timeout:3000})
    if (before !== undefined) {
      if (window.chapters.length!==before+1) throw new Error('扩展文件应注册一章 · '+src)
      if (src!=='chapters/'+window.chapters.at(-1).key+'.js') throw new Error('文件路径与章节 key 不符 · '+src)
      extensions.add(window.chapters.at(-1).key)
    }
  }
  if(!window.insightBook || typeof window.renderInsight!=='function' || typeof window.insightLab!=='function')
    throw new Error('书稿清单缺少 Insight 词表、阅读器或图解')
  return {chapters:window.chapters,terms:window.terms,files,extensions,
    insight:window.insightBook,insightIndex:window.insightIndex}
}

// 原书的插页分别依赖前面几份正文。后续新增章节都可独立加载。
const vision = ['vision','ux','plates']
const cases = ['cases','practice','plates-cases']
const groups = new Map([['eye',vision],['ui',vision],['ux',vision],
  ['systems',['systems','plates-systems']],['cases',cases],['practice',cases]])

export function outline({chapters,terms,files,insightIndex}) {
  const rows = chapters.map(({key,n,topic,part,title,desc,color,art,lessons})=>{
    // 智能体章节共用画具，正文之间互不依赖。先加载画具，再注册本章。
    const dependencies = groups.get(key) || (topic==='agents' ? ['agent-lab',key] : [key])
    const scripts = dependencies.map(name=>'chapters/'+name+'.js')
    for (const src of scripts) if (!files.has(src)) throw new Error('清单缺少 '+src)
    return {key,n,topic,part,title,desc,color,art,scripts,
      lessons:lessons.map(({title,quiz})=>({title,quiz:{answer:quiz.answer}}))}
  })
  const entries = rows.map(row=>JSON.stringify(row)).join(',\n  ')
  return '// 由 node build.mjs 生成。请修改章节源文件。\nwindow.chapters = [\n  '+
    entries+'\n]\nwindow.terms = '+JSON.stringify(terms)+'\nwindow.insightIndex = '+JSON.stringify(insightIndex)+'\n'
}

// 网页的全文搜索只需要文字。离线版直接查已嵌入的课文，避免再存一份全文。
export function searchIndex({chapters,insight}) {
  const text = {}
  for(const ch of chapters) ch.lessons.forEach((l,i)=>{
    text[ch.n+'-'+(i+1)]=[l.intro,...l.sections.flat(),l.task,l.caption,l.plate.title,l.plate.caption,
      l.quiz.q,...l.quiz.options,l.quiz.why].join(' ').replace(/<[^>]+>/g,'')
  })
  return '// 由 node build.mjs 生成。请修改章节或 Insight 词条源文件。\nwindow.searchText = '+JSON.stringify({...text,...insight.text},null,2)+'\n'
}

export function bundle(index = read('index.html')) {
  return index
    .replace(sources, (_, scripts) => scripts.trim())
    .replace(/\s*<script data-online>[\s\S]*?<\/script>/g, '')
    .replace(/\s*<link rel="preload"[^>]+>/g, '')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, css) => '<style>\n'+read(css)+'\n</style>')
    .replace(/<script src="([^"]+)"><\/script>/g, (_, js) => '<script>\n'+read(js).replace(/<\/script/gi, '<\\/script')+'\n</script>')
    .replace(/<source data-online [^>]*>/g, '')
    .replace(/assets\/(?:[\w-]+\/)*[\w.-]+\.(svg|png|jpe?g|webp)\b/gi, (file, ext) =>
      'data:image/'+types[ext.toLowerCase()]+';base64,'+readFileSync(path(file)).toString('base64'))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const index = read('index.html')
  const book = loadBook(index)
  const manifest = outline(book)
  const html = bundle(index)
  writeFileSync(path('outline.js'),manifest)
  writeFileSync(path('search-text.js'),searchIndex(book))
  writeFileSync(path(output), html)
  console.log('已生成 outline.js、search-text.js 和 '+output+' ('+(Buffer.byteLength(html)/1024/1024).toFixed(2)+' MiB)')
}
