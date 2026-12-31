// 从仓库执行。默认仅预览；--apply 只部署统计服务并更新本地入口，不推送或发布网页。
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../',import.meta.url))
const index = join(root,'index.html')
const ref = process.argv[2]
const apply = process.argv[3] === '--apply'
if (!/^[a-z0-9]{20}$/.test(ref) || process.argv.length !== (apply ? 4 : 3)) {
  throw new Error('用法：node supabase/deploy.mjs <20 位 Project Ref> [--apply]')
}
const target = '--remote=' + ref
const html = readFileSync(index,'utf8')
const config = /const bookAnalyticsRef = '([a-z0-9]*)'/
const current = html.match(config)?.[1]
if (current !== '' && current !== ref) throw new Error('入口缺少配置或已连接其他项目，已停止')

function cli(args,quiet=false) {
  const bin = process.env.SUPABASE_BIN
  const cmd = bin ? [bin] : ['npx','--yes','supabase@3.8.0']
  const result = spawnSync(cmd[0],[...cmd.slice(1),...args,target],{
    cwd:root, encoding:'utf8', stdio:quiet ? ['ignore','pipe','pipe'] : 'inherit'
  })
  if (result.status !== 0) throw new Error(args.slice(0,2).join(' ') + ' 失败，请核对 CLI 登录、项目编号和权限')
  return result.stdout
}
function hasSecret() {
  const result = JSON.parse(cli(['secrets','list','--output','json'],true))
  const secrets = Array.isArray(result) ? result : result.secrets
  if (!Array.isArray(secrets) || secrets.some(s=>typeof s.name !== 'string')) throw new Error('无法核对已有密钥，已停止')
  return secrets.some(s=>s.name === 'BOOK_ANALYTICS_KEY')
}
function createSecret() {
  const dir = mkdtempSync(join(tmpdir(),'book-analytics-'))
  const file = join(dir,'.env')
  try {
    writeFileSync(file,'BOOK_ANALYTICS_KEY=' + randomBytes(32).toString('hex') + '\n',{ mode:0o600,flag:'wx' })
    cli(['secrets','set','--env-file',file,'--yes'],true)
  } finally {
    unlinkSync(file)
    rmdirSync(dir)
  }
}

console.log('目标项目 ' + ref)
const configured = hasSecret()
if (!configured && current) throw new Error('已配置的项目丢失统计密钥，请恢复原密钥以保留回访口径')
cli(['db','push','--dry-run','--skip-vault'])
if (apply) {
  cli(['db','push','--skip-vault','--yes'])
  if (!configured) createSecret()
  cli(['functions','deploy','book-event','--use-api','--yes'])
  // 发送一个必定被拒绝的空对象。验证公开入口、CORS 与参数检查，不生成虚假访客。
  const origin = 'https://ui.czk.ai'
  const response = await fetch('https://' + ref + '.supabase.co/functions/v1/book-event',{
    method:'POST',headers:{ Origin:origin,'Content-Type':'application/json' },body:'{}',
    redirect:'error',signal:AbortSignal.timeout(15000)
  })
  if (response.status !== 400 || response.headers.get('access-control-allow-origin') !== origin) {
    throw new Error('入口校验未通过，未修改网页配置。请检查部署与函数日志')
  }
  if (readFileSync(index,'utf8') !== html) throw new Error('部署期间网页发生变化，已保留修改，请重新运行')
  if (!current) writeFileSync(index,html.replace(config,"const bookAnalyticsRef = '" + ref + "'"))
  console.log('后端部署完成，本地 index.html 已配置。网页需要按仓库流程审核发布。')
}
