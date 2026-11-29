// 从三个模块的数据文件重建「AI 决策日报 · 历史存档」。
// 用法：node scripts/generate-daily-archive.mjs
// 说明：每晚 20:00 的「投资资讯台」自动化会直接往 日报历史.js 的 issues 数组 unshift 当期快照；
//       本脚本只用于首次建库或人工重建，不会覆盖自动化后续追加的往期（除非显式重跑）。
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8')

const sandbox = { window: {} }
const load = (p) => {
  const code = read(p)
  // 数据文件是 `window.XXX = {...}`，在隔离上下文里求值
  new Function('window', code)(sandbox.window)
}
load('投资资讯台/data/资讯数据.js')
load('红利日报/data/股息历史.js')
load('基金配置台/data/基金数据.js')

const { NEWS_DATA: news, DIVIDEND_HISTORY: dividend, FUND_DATA: fund } = sandbox.window
const items = news.items || []
const clusters = news.clusters || []
const daily = news.daily || {}
const snap = (dividend.records || [])[0] || null

const weekdayShort = (w) => (w || '').replace('星期', '周')
const catName = (k) => {
  const c = (news.categories || []).find((x) => x.key === k)
  return c ? c.name : k
}
const passed = (x) => (x.scoreA || 0) + (x.scoreB || 0) >= 2 * ((news.thresholds || {})[x.tier] || 0)
const score = (x) => (x.scoreA || 0) + (x.scoreB || 0)

// 精简快照：只保留渲染四段日报需要的字段
function packItem(x) {
  return {
    id: x.id, title: x.title, date: x.date, time: x.time, sourceId: x.sourceId,
    tier: x.tier, category: x.category, url: x.url, summary: x.summary, detail: x.detail,
    scoreA: x.scoreA, scoreB: x.scoreB, reasons: x.reasons, related: x.related,
    clusterId: x.clusterId, impact: x.impact, freshness: x.freshness
  }
}

function packSectors() {
  return (fund.sectors || []).map((s) => ({
    key: s.key, name: s.name, sub: s.sub,
    action: s.advice && s.advice.action,
    tone: s.advice && s.advice.tone,
    title: s.advice && s.advice.title,
    reason: s.advice && s.advice.reason,
    trigger: s.advice && s.advice.trigger,
    flow: s.advice && s.advice.flow
  }))
}

// 当期：四段齐全
const current = {
  key: daily.date,
  issueNumber: 3,
  date: daily.date,
  weekday: daily.weekday,
  weekdayShort: weekdayShort(daily.weekday),
  status: daily.status,
  title: (daily.introduction || '').split(/[；;]/)[0].slice(0, 42),
  count: items.length,
  archivedFrom: 'current',
  marketDate: news.meta.marketDate,
  marketStatus: news.meta.marketStatus,
  introduction: daily.introduction,
  headline: daily.headline,
  highlights: daily.highlights || [],
  sections: daily.sections || [],
  briefs: daily.briefs || [],
  note: daily.note,
  items: items.map(packItem),
  clusters: clusters.map((c) => ({ ...c })),
  stocks: snap && snap.stocks ? snap.stocks.map((s) => ({ ...s })) : [],
  funds: packSectors(),
  fundRanks: fund.ranks || { add: [], reduce: [] },
  fundTransfer: fund.transfer || []
}

// 回溯归档：把采集窗口内更早日期的真实条目按日编排成「资讯版」往期
// 明确标注 archivedFrom=window-backfill，不伪造行情/基金快照
function backfill(date, issueNumber, pool, title) {
  const sorted = pool.slice().sort((a, b) => score(b) - score(a))
  const ids = sorted.map((x) => x.id)
  const byCat = {}
  sorted.forEach((x) => {
    const k = catName(x.category)
    ;(byCat[k] = byCat[k] || []).push(x.id)
  })
  const sections = Object.keys(byCat).map((k) => ({ title: k, items: byCat[k] }))
  return {
    key: date,
    issueNumber,
    date,
    weekday: '',
    weekdayShort: '',
    status: '回溯归档',
    title,
    count: pool.length,
    archivedFrom: 'window-backfill',
    marketDate: '',
    marketStatus: '',
    introduction: '本期为采集窗口内该日条目的回溯归档，仅保留资讯段；当日股票行情与基金建议快照未留存。',
    headline: ids[0] || '',
    highlights: ids.slice(0, 3),
    sections,
    briefs: ids.slice(3),
    note: '回溯归档不重写事实，条目与评分均来自 资讯数据.js 原始记录。',
    items: pool.map(packItem),
    clusters: clusters.filter((c) => (c.itemIds || []).some((id) => ids.includes(id))).map((c) => ({ ...c })),
    stocks: [],
    funds: [],
    fundRanks: { add: [], reduce: [] },
    fundTransfer: []
  }
}

const d27 = items.filter((x) => x.date === '2026-11-27')
const dEarly = items.filter((x) => x.date < '2026-11-27' && passed(x))

const issues = [
  current,
  backfill('2026-11-27', 2, d27, '国常会稳市定调与 A 股放量普涨'),
  backfill('2026-11-23', 1, dEarly, '采集窗口内更早条目归档')
].filter((x) => x.items.length)

const out = {
  version: 1,
  note: 'AI 决策日报历史存档。每期自包含，可离线回看；每晚 20:00 由「投资资讯台」自动化 unshift 当期快照，同日 key 去重。',
  issues
}

const target = resolve(ROOT, '投资资讯台/data/日报历史.js')
const body = 'window.DAILY_HISTORY = ' + JSON.stringify(out, null, 2) + ';\n'
writeFileSync(target, body, 'utf8')
console.log('[archive] 已生成 ' + target)
console.log('[archive] 共 ' + issues.length + ' 期: ' + issues.map((i) => i.key + '(' + i.items.length + '条)').join(' / '))
