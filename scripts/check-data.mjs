// 校验本地数据文件：语法、全局名、顶层字段、关键条数。
// 用法：npm run check:data
// 纯 Node 内置模块，所有路径相对当前项目目录；不联网、不需要浏览器。
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()

// 7 个运行时数据文件 + 1 个可选版本记录文件
const CONTRACTS = [
  { file: '投资资讯台/data/资讯数据.js', global: 'NEWS_DATA', fields: ['version', 'meta', 'thresholds', 'tiers', 'sources', 'items', 'clusters', 'daily'] },
  { file: '投资资讯台/data/日报历史.js', global: 'DAILY_HISTORY', fields: ['version', 'issues'] },
  { file: '红利日报/data/股息历史.js', global: 'DIVIDEND_HISTORY', fields: ['version', 'records'] },
  { file: '基金配置台/data/基金数据.js', global: 'FUND_DATA', fields: ['version', 'meta', 'sectors', 'ranks', 'transfer', 'notes'] },
  { file: '关于/data/站点数据.js', global: 'SITE_INFO', fields: ['version', 'updated', 'hero', 'stats', 'steps', 'maintainer', 'disclaimer'] },
  { file: '大盘云图/data/云图数据.js', global: 'MAP_DATA', fields: ['version', 'meta', 'indices', 'breadth', 'groups'] },
  { file: '黄金之家/data/黄金数据.js', global: 'GOLD_DATA', fields: ['version', 'meta', 'quotes', 'history', 'stats', 'events', 'etfs', 'advice'] }
]
const OPTIONAL = [
  { file: '关于/data/版本记录.js', global: 'RELEASES', array: true }
]

let failed = 0
const lines = []

function loadContract(file, globalName) {
  const p = resolve(ROOT, file)
  if (!existsSync(p)) throw new Error('文件不存在')
  const code = readFileSync(p, 'utf8')
  const sandbox = { window: {} }
  // 数据文件是 `window.XXX = {...}` / `window.XXX = [...]`，在隔离上下文里求值
  new Function('window', code)(sandbox.window)
  const value = sandbox.window[globalName]
  if (value === undefined) throw new Error('未找到全局对象 ' + globalName)
  return value
}

function countOf(v) {
  if (Array.isArray(v)) return v.length
  if (v && typeof v === 'object') return Object.keys(v).length
  return 0
}

for (const c of CONTRACTS) {
  try {
    const value = loadContract(c.file, c.global)
    const missing = (c.fields || []).filter((k) => !(k in value))
    if (missing.length) throw new Error('缺少字段：' + missing.join(', '))
    const extra = []
    if (Array.isArray(value.items)) extra.push('items=' + value.items.length)
    if (Array.isArray(value.clusters)) extra.push('clusters=' + value.clusters.length)
    if (Array.isArray(value.sources)) extra.push('sources=' + value.sources.length)
    if (Array.isArray(value.issues)) extra.push('issues=' + value.issues.length)
    if (Array.isArray(value.records)) extra.push('records=' + value.records.length)
    if (value.ranks) extra.push('ranks.add=' + countOf(value.ranks.add) + ' ranks.reduce=' + countOf(value.ranks.reduce))
    if (value.stats) extra.push('stats=' + countOf(value.stats))
    if (value.steps) extra.push('steps=' + countOf(value.steps))
    if (value.groups) extra.push('groups=' + countOf(value.groups))
    if (Array.isArray(value.quotes)) extra.push('quotes=' + value.quotes.length)
    if (value.history && Array.isArray(value.history.series)) extra.push('series=' + value.history.series.length)
    if (Array.isArray(value.events)) extra.push('events=' + value.events.length)
    if (Array.isArray(value.etfs)) extra.push('etfs=' + value.etfs.length)
    lines.push('  ✓ ' + c.global.padEnd(18) + ' ' + c.file + (extra.length ? '  [' + extra.join(' · ') + ']' : ''))
  } catch (e) {
    failed++
    lines.push('  ✗ ' + c.global.padEnd(18) + ' ' + c.file + '  → ' + e.message)
  }
}

for (const c of OPTIONAL) {
  try {
    const value = loadContract(c.file, c.global)
    if (c.array && !Array.isArray(value)) throw new Error('应为数组')
    lines.push('  ✓ ' + c.global.padEnd(18) + ' ' + c.file + '  [' + countOf(value) + ' 条版本记录]')
  } catch (e) {
    lines.push('  - ' + c.global.padEnd(18) + ' ' + c.file + '  → 跳过（' + e.message + '）')
  }
}

console.log('\n[check:data] 本地数据校验（路径均相对当前项目目录）')
console.log(lines.join('\n'))
console.log('\n[check:data] ' + (CONTRACTS.length - failed) + '/' + CONTRACTS.length + ' 个必需文件通过')

if (failed) {
  console.error('[check:data] 校验未通过：' + failed + ' 个文件有问题，请先修复再构建。')
  process.exit(1)
}
console.log('[check:data] 全部通过 ✓\n')
