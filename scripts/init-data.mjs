// 生成最小可运行的数据文件模板骨架（供新环境从零起步 / 重建数据契约）。
// 用法：npm run init:data
// 只会写入 templates/data/ 下的模板文件，绝不覆盖项目里已有的真实数据文件。
// 纯 Node 内置模块，所有路径相对当前项目目录。
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'

const ROOT = process.cwd()
const OUT_DIR = resolve(ROOT, 'templates/data')

const TEMPLATES = [
  {
    file: '资讯数据.js', global: 'NEWS_DATA',
    note: '资讯台：信源分级、双次评分、事件聚簇与日报正文',
    body: {
      version: 1,
      meta: { date: 'YYYY-MM-DD', weekday: '星期X', generatedAt: '', marketDate: '', marketStatus: '' },
      thresholds: { T1: 60, 'T1.5': 65, T2: 76 },
      tiers: {}, categories: [], sources: [], items: [], clusters: [],
      daily: { date: 'YYYY-MM-DD', weekday: '', status: '', headline: '', introduction: '', highlights: [], sections: [], briefs: [], note: '' }
    }
  },
  {
    file: '日报历史.js', global: 'DAILY_HISTORY',
    note: '往期日报快照，issues 按 key 倒序，最新一期在最前',
    body: { version: 1, note: 'AI 决策日报历史存档，每期自包含，可离线回看。', issues: [] }
  },
  {
    file: '股息历史.js', global: 'DIVIDEND_HISTORY',
    note: '八只红利股每日快照与买入锚点',
    body: { version: 1, records: [] }
  },
  {
    file: '基金数据.js', global: 'FUND_DATA',
    note: '六板块建议、加减仓榜（主力口径各 TOP 30）、资金流转',
    body: {
      version: 1,
      meta: { date: 'YYYY-MM-DD', marketStatus: '', marketDate: '', source: '' },
      sectors: [], ranks: { add: [], reduce: [] }, transfer: [], notes: []
    }
  },
  {
    file: '站点数据.js', global: 'SITE_INFO',
    note: '关于页统计、四步流水线、维护者与免责声明',
    body: {
      version: 1, updated: 'YYYY-MM-DD',
      hero: { kicker: '', title: '', lead: '' },
      stats: [], steps: [],
      maintainer: { initials: '', name: '', role: '', text: '' },
      disclaimer: '本项目所有内容仅为基于公开信息的个人研究记录，不构成投资建议。'
    }
  },
  {
    file: '云图数据.js', global: 'MAP_DATA',
    note: '大盘云图抓取快照：指数 / 涨跌分布 / 三类板块',
    body: {
      version: 1,
      meta: { source: '', homeUrl: '', apiUrl: '', marketDate: 'YYYY-MM-DD', fetchedAt: 'YYYY-MM-DD' },
      indices: [], breadth: {}, groups: []
    }
  },
  {
    file: '黄金数据.js', global: 'GOLD_DATA',
    note: '黄金之家离线快照：报价 / 近一年历史 / 区间统计 / 事件 / ETF / 建议',
    body: {
      version: 1,
      meta: { date: 'YYYY-MM-DD', quoteTime: '', source: '', unit: '', notes: '离线快照，非实时行情' },
      quotes: [],
      history: { symbol: 'XAU', name: '伦敦现货金', unit: '美元/盎司', range: '近一年', series: [] },
      stats: { start: 0, end: 0, changePct: 0, high: 0, highDate: '', low: 0, lowDate: '', percentile: 0, ma5: 0, ma20: 0, ma60: 0, chg1m: 0, chg3m: 0, milestones: [] },
      events: [],
      etfs: [],
      advice: { action: '', tone: 'mid', title: '', reason: '', trigger: '', invalid: '', support: [], resistance: [], points: [] }
    }
  },
  {
    file: '版本记录.js', global: 'RELEASES', isArray: true,
    note: '版本发布记录；空数组时更新日志页显示「暂无内容」',
    body: []
  }
]

mkdirSync(OUT_DIR, { recursive: true })
let created = 0
const lines = []
for (const t of TEMPLATES) {
  const target = resolve(OUT_DIR, t.file)
  if (existsSync(target)) {
    lines.push('  - ' + t.file.padEnd(18) + ' 已存在，跳过（不覆盖）')
    continue
  }
  const header = '/* 数据模板 · ' + t.note + '\n' +
    ' * 全局名：' + t.global + '\n' +
    ' * 复制到对应数据目录后按 AGENTS.md 的契约填写；写完后跑 npm run check:data。\n' +
    ' */\n'
  const body = 'window.' + t.global + ' = ' + JSON.stringify(t.body, null, 2) + ';\n'
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, header + body, 'utf8')
  created++
  lines.push('  ✓ ' + t.file.padEnd(18) + ' ' + t.global)
}

console.log('\n[init:data] 数据模板骨架 → templates/data/')
console.log(lines.join('\n'))
console.log('\n[init:data] 新建 ' + created + ' 个模板文件；项目现有数据文件未被改动。')
console.log('[init:data] 模板复制到对应数据目录后，运行 npm run check:data 校验，再 npm run build。\n')
