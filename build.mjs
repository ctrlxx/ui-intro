// Keep index.html and the source files as the editable edition.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const path = file => new URL(file, import.meta.url)
const read = file => readFileSync(path(file), 'utf8')
export const output = 'UI-UE-设计图鉴.html'
const types = {svg:'svg+xml',png:'png',jpg:'jpeg',jpeg:'jpeg',webp:'webp'}

export function bundle(index = read('index.html')) {
  return index
    .replace(/\s*<link rel="preload"[^>]+>/g, '')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, css) => '<style>\n'+read(css)+'\n</style>')
    .replace(/<script src="([^"]+)"><\/script>/g, (_, js) => '<script>\n'+read(js).replace(/<\/script/gi, '<\\/script')+'\n</script>')
    .replace(/assets\/(?:[\w-]+\/)*[\w.-]+\.(svg|png|jpe?g|webp)\b/gi, (file, ext) =>
      'data:image/'+types[ext.toLowerCase()]+';base64,'+readFileSync(path(file)).toString('base64'))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const html = bundle()
  writeFileSync(path(output), html)
  console.log('Created '+output+' ('+(Buffer.byteLength(html)/1024/1024).toFixed(2)+' MiB)')
}
