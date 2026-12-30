// Run with Node. Keep index.html and the source files as the editable edition.
import { readFileSync, writeFileSync } from 'node:fs'
const path = file => new URL(file, import.meta.url)
const read = file => readFileSync(path(file), 'utf8')
const output = 'UI-UE-设计图鉴.html'
const html = read('index.html')
  .replace(/\s*<link rel="preload"[^>]+>/g, '')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, css) => '<style>\n'+read(css)+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, js) => '<script>\n'+read(js).replace(/<\/script/gi, '<\\/script')+'\n</script>')
  .replace(/assets\/[a-z]+\.(png|svg)/g, (file, ext) => {
    const mime = ext==='svg' ? 'image/svg+xml' : 'image/png'
    return 'data:'+mime+';base64,'+readFileSync(path(file)).toString('base64')
  })
writeFileSync(path(output), html)
console.log('Created '+output+' ('+(Buffer.byteLength(html)/1024/1024).toFixed(2)+' MiB)')
