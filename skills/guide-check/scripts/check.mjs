// 项目脚本会在 Node 中执行。仅检查可信源文件，不联网，不安装依赖。
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { Script, createContext } from 'node:vm'
import { bundle, output } from '../../../build.mjs'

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

// 按真实 HTML 的加载次序执行内容定义，跳过依赖浏览器的阅读器渲染。
export function inspect(index) {
  const window = {}
  const context = createContext({window, document:{createElement:()=>({}),head:{appendChild(){}}}})
  const scripts = [...index.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)]
  requireThat(scripts.at(-1)?.[1]==='app.js','app.js 必须是最后一个阅读器脚本')
  const seen = new Set()
  for (const [,src,inline] of scripts) {
    if (src) {
      requireThat(!seen.has(src),'重复加载 '+src)
      seen.add(src)
    }
    const script = new Script(src ? read(src) : inline, {filename:src || 'index.html'})
    if (src==='app.js') continue
    const before = window.chapters?.length
    script.runInContext(context,{timeout:3000})
    if (before !== undefined) {
      requireThat(window.chapters.length===before+1,'扩展文件应注册一章 · '+src)
      const ch=window.chapters.at(-1)
      requireThat(src==='chapters/'+ch.key+'.js','文件路径与章节 key 不符 · '+src)
      requireThat(squareCover(ch.art) && !remote.test(ch.art),'封面需要正方形 viewBox 的离线 SVG · '+src)
    }
  }
  const {chapters,terms}=window
  requireThat(chapters?.length && Array.isArray(terms),'目录或术语未载入')
  const routes=new Set(), keys=new Set(), names=new Set(), links=[]
  const topics=new Set(['design','agents'])
  for(const ch of chapters){
    requireThat(topics.has(ch.topic),'未识别的板块 · '+ch.key+' · '+ch.topic)
    requireThat(ch.n===keys.size+1,'请检查章节编号 · '+ch.key)
    requireThat([ch.key,ch.title,ch.desc,ch.color].every(text) && !keys.has(ch.key) &&
      Array.isArray(ch.lessons) && ch.lessons.length,'章节资料缺漏或标识重复 · '+ch.key)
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
  const html=bundle(index)
  requireThat(!remote.test(html) && !/<script\s+src=|<link rel="stylesheet"|\bassets\//.test(html),'离线文件仍有未嵌入的项目资源')
  return {html, summary:chapters.length+' 章，'+routes.size+' 节，'+names.size+' 个术语'}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const {html,summary}=inspect(read('index.html'))
  if(!process.argv.includes('--source-only')){
    requireThat(html===read(output),'离线版与源文件不同，请运行 node build.mjs')
  }
  console.log('结构检查通过 · '+summary+(process.argv.includes('--source-only')?'（仅检查源码）':'，离线版已同步'))
}
