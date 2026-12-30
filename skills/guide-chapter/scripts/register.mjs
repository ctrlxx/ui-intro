// 一次只追加一章。先检查候选页面，发生错误时不修改 index.html。
import { readFileSync, writeFileSync } from 'node:fs'
import { inspect } from '../../guide-check/scripts/check.mjs'

const file = process.argv[2]
if(!/^chapters\/[a-z][a-z0-9-]*\.js$/.test(file)) {
  throw new Error('用法 · node skills/guide-chapter/scripts/register.mjs chapters/forms.js')
}
const path = new URL('../../../index.html',import.meta.url)
const original = readFileSync(path,'utf8')
const anchor = '  </template>\n  <script src="outline.js"></script>'
const tag = '    <script src="'+file+'"></script>'
if(!original.includes(anchor)) throw new Error('找不到书稿清单结尾，请检查 index.html')
const candidate = original.includes(tag) ? original : original.replace(anchor,tag+'\n'+anchor)
const {summary,manifest,search}=inspect(candidate)
if(candidate!==original) writeFileSync(path,candidate)
writeFileSync(new URL('outline.js',path),manifest)
writeFileSync(new URL('search-text.js',path),search)
console.log((candidate===original?'已在目录中，未重复添加':'已追加')+' · '+file+' · '+summary)
console.log('检查书目后运行 node build.mjs 和 node skills/guide-check/scripts/check.mjs')
