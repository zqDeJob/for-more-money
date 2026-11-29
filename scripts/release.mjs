// 追加一条本地版本发布记录。
// 用法：npm run release -- v1.0.0 "版本标题" "要点一" "要点二" [--kind=新增]
// 一条记录对应一个版本，按版本号倒序；同版本重复追加会替换旧记录。
// 纯 Node 内置模块，所有路径相对当前项目目录；不依赖任何版本控制系统或工作流。
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const TARGET = resolve(ROOT, '关于/data/版本记录.js')

const args = process.argv.slice(2)
const kindArg = args.find((a) => a.startsWith('--kind='))
const kind = kindArg ? kindArg.slice('--kind='.length) : '发布'
const pos = args.filter((a) => !a.startsWith('--'))
const [version, title, ...items] = pos

if (!version || !/^v?\d+\.\d+\.\d+/.test(version) || !title) {
  console.error('用法：npm run release -- v1.0.0 "版本标题" "要点一" "要点二" [--kind=新增]')
  console.error('版本号需要形如 v1.0.0，标题不能为空。')
  process.exit(1)
}

let releases = []
if (existsSync(TARGET)) {
  const code = readFileSync(TARGET, 'utf8')
  const sandbox = { window: {} }
  new Function('window', code)(sandbox.window)
  if (Array.isArray(sandbox.window.RELEASES)) releases = sandbox.window.RELEASES
}

const today = new Date().toISOString().slice(0, 10)
const entry = { version, date: today, kind, title, items }

// 同版本去重：替换旧记录，再按版本号倒序
const rest = releases.filter((r) => r && r.version !== version)
rest.unshift(entry)
rest.sort((a, b) => {
  const pa = String(a.version).replace(/^v/, '').split('.').map(Number)
  const pb = String(b.version).replace(/^v/, '').split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    const d = (pb[i] || 0) - (pa[i] || 0)
    if (d) return d
  }
  return String(b.date || '').localeCompare(String(a.date || ''))
})

const header = '/* 版本发布记录 · 本地维护\n' +
  ' * 一条记录对应一个版本，页面只渲染这里已有的结果。\n' +
  ' * 追加版本：npm run release -- v1.0.0 "版本标题" "要点一" "要点二"\n' +
  ' */\n'
writeFileSync(TARGET, header + 'window.RELEASES = ' + JSON.stringify(rest, null, 2) + ';\n', 'utf8')

console.log('[release] 已写入 ' + version + ' · ' + title + '（' + items.length + ' 条要点）')
console.log('[release] 当前共 ' + rest.length + ' 个版本 → 关于/data/版本记录.js')
console.log('[release] 运行 npm run check:data 校验，刷新页面即可看到更新日志。')
