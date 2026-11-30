<script setup>
import { computed, ref, watch } from 'vue'
import { num, pct, cls } from '../utils/format.js'

const props = defineProps({
  data: { type: Object, required: true }
})
const emit = defineEmits(['navigate'])

const WEEK = ['一', '二', '三', '四', '五', '六', '日']

// ===== 归档数据：优先用 日报历史.js，缺失时从当期三个模块拼一期 =====
const news = computed(() => props.data.news || {})
const fallback = computed(() => {
  const n = news.value
  const dv = props.data.dividend || {}
  const fd = props.data.fund || {}
  const snap = (dv.records || [])[0] || null
  const d = n.daily || {}
  return {
    key: d.date || n.meta?.date || '',
    issueNumber: 1,
    date: d.date || n.meta?.date || '',
    weekday: d.weekday || n.meta?.weekday || '',
    weekdayShort: (d.weekday || '').replace('星期', '周'),
    status: d.status || '',
    title: (d.introduction || '').split(/[；;]/)[0].slice(0, 42),
    count: (n.items || []).length,
    archivedFrom: 'fallback',
    marketDate: n.meta?.marketDate || '',
    marketStatus: n.meta?.marketStatus || '',
    introduction: d.introduction || '',
    headline: d.headline || '',
    highlights: d.highlights || [],
    sections: d.sections || [],
    briefs: d.briefs || [],
    note: d.note || '',
    items: n.items || [],
    clusters: n.clusters || [],
    stocks: snap?.stocks || [],
    funds: (fd.sectors || []).map((s) => ({
      key: s.key, name: s.name, sub: s.sub,
      action: s.advice?.action, tone: s.advice?.tone, title: s.advice?.title,
      reason: s.advice?.reason, trigger: s.advice?.trigger, flow: s.advice?.flow
    })),
    fundRanks: fd.ranks || { add: [], reduce: [] },
    fundTransfer: fd.transfer || []
  }
})

const issues = computed(() => {
  const h = props.data.dailyHistory
  const list = h && Array.isArray(h.issues) && h.issues.length ? h.issues : [fallback.value]
  return list.slice().sort((a, b) => String(b.key).localeCompare(String(a.key)))
})

const selectedKey = ref('')
watch(issues, (list) => {
  if (!list.length) return
  if (!list.some((i) => i.key === selectedKey.value)) selectedKey.value = list[0].key
}, { immediate: true })

const current = computed(() => issues.value.find((i) => i.key === selectedKey.value) || issues.value[0] || {})
const idx = computed(() => issues.value.findIndex((i) => i.key === current.value.key))
const newer = computed(() => idx.value > 0 ? issues.value[idx.value - 1] : null)
const older = computed(() => idx.value >= 0 && idx.value < issues.value.length - 1 ? issues.value[idx.value + 1] : null)

function pick(key) {
  selectedKey.value = key
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ===== 日历：当前期所在月份，有日报的日期可点 =====
const calendar = computed(() => {
  const date = current.value.date || current.value.key || ''
  const m = /^(\d{4})-(\d{2})/.exec(date)
  if (!m) return null
  const y = Number(m[1]), mo = Number(m[2])
  const days = new Date(y, mo, 0).getDate()
  const lead = (new Date(y, mo - 1, 1).getDay() + 6) % 7
  const has = new Set(issues.value.map((i) => i.key))
  const cells = []
  for (let i = 0; i < lead; i++) cells.push(null)
  for (let d = 1; d <= days; d++) {
    const key = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({ d, key, has: has.has(key) })
  }
  const inMonth = issues.value.filter((i) => String(i.key).startsWith(`${y}-${String(mo).padStart(2, '0')}`)).length
  return { label: `${y} 年 ${mo} 月`, cells, inMonth }
})

// ===== 往期归档：按月份分组 =====
const groups = computed(() => {
  const g = {}
  issues.value.forEach((i) => {
    const k = String(i.key).slice(0, 7)
    ;(g[k] = g[k] || []).push(i)
  })
  return Object.keys(g).sort().reverse().map((k) => ({
    key: k,
    label: `${k.slice(0, 4)} 年 ${Number(k.slice(5))} 月`,
    items: g[k]
  }))
})

function weekdayOf(key) {
  const it = issues.value.find((i) => i.key === key)
  if (it && it.weekdayShort) return it.weekdayShort
  const d = new Date(key + 'T00:00:00')
  return isNaN(d) ? '' : '周' + WEEK[(d.getDay() + 6) % 7]
}

// ===== 三段式正文：持仓股票 / 基金 / 今日新闻 =====
const curItems = computed(() => current.value.items || [])
function itemById(id) { return curItems.value.find((x) => x.id === id) }
function catName(k) {
  const c = (news.value.categories || []).find((x) => x.key === k)
  return c ? c.name : k
}
function srcName(id) {
  const s = (news.value.sources || []).find((x) => x.id === id)
  return s ? s.name : id
}
function actionOfStock(s) {
  const p = Number(s.pbPct)
  if (p < 30) return { label: '分批加仓', c: 'add', note: 'PB 分位＜30%，安全边际较高' }
  if (p > 70) return { label: '逢高减仓', c: 'cut', note: 'PB 分位＞70%，持有者可减、未持有者不追' }
  return { label: '持有观察', c: 'hold', note: '估值居中，等价格到位再动' }
}
const stockActions = computed(() => (current.value.stocks || []).map((s) => ({ s, a: actionOfStock(s) })))
const headline = computed(() => itemById(current.value.headline))
const highlights = computed(() => (current.value.highlights || []).map(itemById).filter(Boolean))
const daySections = computed(() => (current.value.sections || []).map((s) => ({
  title: s.title, items: (s.items || []).map(itemById).filter(Boolean)
})))
const briefs = computed(() => (current.value.briefs || []).map(itemById).filter(Boolean))
const funds = computed(() => current.value.funds || [])
function toneCls(t) { return t === 'pos' ? 'add' : t === 'neg' ? 'cut' : 'hold' }
const ranks = computed(() => current.value.fundRanks || { add: [], reduce: [] })
const rankExpanded = ref(false)
const rankLimit = computed(() => rankExpanded.value ? 30 : 10)
function flowCls(v) { const n = Number(v); return n > 0 ? 'up' : n < 0 ? 'down' : '' }
function chgCls(v) { const n = parseFloat(String(v).replace('%', '')); return n > 0 ? 'up' : n < 0 ? 'down' : '' }

// ===== 明日建议：只用当期快照推导 =====
const ADV_CAVEAT = '以上为基于当期行情、估值分位与资金流的规则化推演，不构成投资建议；分批执行、留足现金，并结合自身仓位与风险承受能力复核。'

function nextSessionDay(dateStr) {
  const d = new Date(String(dateStr || '').slice(0, 10) + 'T00:00:00')
  if (isNaN(d.getTime())) return null
  d.setDate(d.getDate() + 1)
  let skipped = false
  while (d.getDay() === 0 || d.getDay() === 6) { d.setDate(d.getDate() + 1); skipped = true }
  return { d, skipped }
}

const advice = computed(() => {
  const c = current.value
  const stocks = c.stocks || []
  const funds = c.funds || []
  const add = (c.fundRanks && c.fundRanks.add) || []
  const reduce = (c.fundRanks && c.fundRanks.reduce) || []
  const nt = nextSessionDay(c.date || c.key)
  const dateLabel = nt ? `${nt.d.getMonth() + 1} 月 ${nt.d.getDate()} 日 · 周${WEEK[(nt.d.getDay() + 6) % 7]}` : ''
  const dayWord = nt && nt.skipped ? '下一交易日' : '明日'
  const when = dateLabel ? `${dayWord}（${dateLabel}）` : dayWord

  if (!stocks.length && !add.length && !funds.length) return { dateLabel, empty: true }

  const cheap = stocks.filter(s => Number(s.pbPct) < 30).slice().sort((a, b) => Number(a.pbPct) - Number(b.pbPct))
  const rich = stocks.filter(s => Number(s.pbPct) > 70).slice().sort((a, b) => Number(b.pbPct) - Number(a.pbPct))
  const posFunds = funds.filter(f => f.tone === 'pos')
  const leadFlow = add[0] || null
  const rise = leadFlow ? Math.abs(parseFloat(String(leadFlow.change || '').replace('%', '')) || 0) : 0

  const stockPicks = []
  cheap.slice(0, 3).forEach(s => stockPicks.push({
    name: s.name, code: s.code, tag: '分批加仓',
    why: `PB 分位 ${Math.round(Number(s.pbPct))}% · ${s.signal || '估值低位'}`,
    extra: s.anchor ? `买入锚点 ${s.anchor}` : ''
  }))
  const fundPicks = []
  posFunds.slice(0, 2).forEach(f => fundPicks.push({
    name: f.name, code: '', tag: f.action || '分批加仓',
    why: f.title || '', extra: f.trigger ? '触发：' + String(f.trigger).split(/[；;]/)[0] : ''
  }))

  const main = leadFlow ? {
    name: leadFlow.name, code: leadFlow.code, flow: leadFlow.flow,
    warn: rise >= 5
      ? `当日 ${leadFlow.change || '涨幅较大'}，已大幅上涨；减仓榜前列同步净流出，不追高、等回调`
      : '资金主线，等回踩确认后再跟进'
  } : null

  const avoidFunds = []
  reduce.slice(0, 2).forEach(r => avoidFunds.push({
    name: r.name, code: r.code,
    why: `主力净流出 ${num(Math.abs(Number(r.flow)), 2)} 亿${r.change ? ' · ' + r.change : ''}`
  }))
  const avoidStocks = []
  rich.slice(0, 2).forEach(s => avoidStocks.push({
    name: s.name, code: s.code,
    why: `PB 分位 ${Math.round(Number(s.pbPct))}% · ${s.signal || '估值偏贵'}`
  }))

  const stockBit = cheap.length
    ? `股票端：${stocks.length} 只跟踪标的中 ${cheap.length} 只 PB 分位低于 30%（${cheap.slice(0, 3).map(s => s.name).join('、')}），按各自买入锚点分批布局`
    : '股票端：暂无低估标的，以持有观察为主'
  const fundBits = []
  if (posFunds.length) fundBits.push(`优先「${posFunds.map(f => f.name).join('、')}」（${posFunds.map(f => f.action).join('、')}）`)
  if (leadFlow) fundBits.push(rise >= 5
    ? `资金主线为${leadFlow.cat || '主线板块'}，当日 ${leadFlow.change || '涨幅较大'}、减仓榜前列同步净流出，不宜长阳追高`
    : `资金主线落在${leadFlow.cat || '主线板块'}，回踩确认后再跟进`)
  const fundBit = fundBits.length ? `基金端：${fundBits.join('；')}` : '基金端：暂无明确加仓方向'
  const lead = `${when}以「${cheap.length ? '低估值持仓分批加仓' : '分批加仓板块'}」为主。${stockBit}。${fundBit}。`

  return { dateLabel, empty: false, lead, stockPicks, fundPicks, main, avoidFunds, avoidStocks, caveat: ADV_CAVEAT }
})
</script>

<template>
<div class="daily-view">
  <div class="page-head">
    <div class="kicker">DAILY · 决策日报</div>
    <h2>AI 决策日报</h2>
    <div class="desc">明日建议 → 股票行情与加减仓 → 基金加减仓 → 今日新闻 · 共 {{ issues.length }} 期</div>
  </div>

  <!-- 期数 + 上/下期 -->
  <div class="issue-bar">
    <div class="issue-id">
      <span class="issue-no">第 {{ current.issueNumber || idx + 1 }} 期</span>
      <span class="issue-date">{{ current.date || current.key }} {{ current.weekday }}</span>
      <span class="issue-status">{{ current.status }}</span>
      <span v-if="current.archivedFrom === 'window-backfill'" class="tag">回溯归档</span>
    </div>
    <div class="issue-nav">
      <button class="btn ghost" :disabled="!older" @click="older && pick(older.key)">← 上一期</button>
      <button class="btn ghost" :disabled="!newer" @click="newer && pick(newer.key)">下一期 →</button>
    </div>
  </div>

  <div class="archive-grid">
    <!-- 日历 -->
    <div class="card cal-card">
      <div class="cal-head"><b>{{ calendar ? calendar.label : '日历' }}</b><span>本月 {{ calendar ? calendar.inMonth : 0 }} 期</span></div>
      <div v-if="calendar" class="cal">
        <div v-for="w in WEEK" :key="w" class="cal-w">{{ w }}</div>
        <template v-for="(c, i) in calendar.cells" :key="i">
          <span v-if="!c" class="cal-cell empty"></span>
          <button v-else class="cal-cell" :class="{ has: c.has, cur: c.key === current.key }"
            :disabled="!c.has" @click="pick(c.key)">{{ c.d }}</button>
        </template>
      </div>
      <p class="muted small">有日报的日期可点击回看；空白日表示当晚未出刊。</p>
    </div>

    <!-- 往期归档 -->
    <div class="card archive-card">
      <div class="cal-head"><b>往期归档</b><span>共 {{ issues.length }} 期</span></div>
      <div class="archive-scroll">
        <div v-for="g in groups" :key="g.key" class="arch-group">
          <div class="arch-month">{{ g.label }}</div>
          <button v-for="i in g.items" :key="i.key" class="arch-row" :class="{ cur: i.key === current.key }" @click="pick(i.key)">
            <span class="arch-day">
              <b>{{ String(i.key).slice(8, 10) }}</b>
              <small>{{ weekdayOf(i.key) }}</small>
            </span>
            <span class="arch-main">
              <span class="arch-title">{{ i.title || 'AI 决策日报 · ' + i.key }}</span>
              <span class="arch-meta">第 {{ i.issueNumber }} 期 · {{ i.count }} 条 · {{ i.status }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- 当期正文 -->
  <div class="report">
    <div class="report-head">
      <div class="kicker">INTELLIGENCE DESK · DAILY BRIEF</div>
      <h3>{{ current.date }} {{ current.weekday }} · AI 决策日报</h3>
      <p v-if="current.introduction" class="intro">{{ current.introduction }}</p>
    </div>

    <!-- ① 明日建议 -->
    <div class="block adv-block">
      <div class="bhead">
        <span class="bno">01</span><h4>明日建议 · 买什么</h4>
        <span v-if="advice.dateLabel" class="adv-date">{{ advice.dateLabel }}</span>
      </div>
      <div v-if="advice.empty" class="empty">该期未留存行情与资金快照，暂无明日建议。</div>
      <template v-else>
        <p class="adv-lead">{{ advice.lead }}</p>

        <div v-if="advice.stockPicks.length" class="adv-group">
          <div class="adv-group-head">
            <span class="adv-kind stock">股票</span>
            <span class="adv-group-meta">按 PB 历史分位与买入锚点 · {{ advice.stockPicks.length }} 只</span>
          </div>
          <div class="adv-picks">
            <div v-for="p in advice.stockPicks" :key="p.code" class="adv-pick">
              <span class="adv-tag">{{ p.tag }}</span>
              <div class="adv-pick-main">
                <div class="adv-name">{{ p.name }}<small v-if="p.code">{{ p.code }}</small></div>
                <div class="adv-why">{{ p.why }}</div>
                <div v-if="p.extra" class="adv-extra">{{ p.extra }}</div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="advice.fundPicks.length" class="adv-group">
          <div class="adv-group-head">
            <span class="adv-kind fund">基金</span>
            <span class="adv-group-meta">按板块资金与估值 · {{ advice.fundPicks.length }} 个方向</span>
          </div>
          <div class="adv-picks">
            <div v-for="p in advice.fundPicks" :key="p.name" class="adv-pick">
              <span class="adv-tag">{{ p.tag }}</span>
              <div class="adv-pick-main">
                <div class="adv-name">{{ p.name }}</div>
                <div class="adv-why">{{ p.why }}</div>
                <div v-if="p.extra" class="adv-extra">{{ p.extra }}</div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="advice.main" class="adv-main">
          <span class="adv-kind fund">基金</span>
          <span class="adv-main-label">资金主线 · 观察</span>
          <b>{{ advice.main.name }}</b><small>{{ advice.main.code }}</small>
          <span class="adv-flow" :class="flowCls(advice.main.flow)">净流入 {{ num(advice.main.flow, 2) }} 亿</span>
          <span class="adv-warn">{{ advice.main.warn }}</span>
        </div>

        <div v-if="advice.avoidFunds.length" class="adv-avoid">
          <span class="adv-kind fund">基金</span><span class="adv-avoid-label">暂避</span>
          <span v-for="(a, i) in advice.avoidFunds" :key="a.code + i" class="adv-chip">{{ a.name }}<small> · {{ a.why }}</small></span>
        </div>
        <div v-if="advice.avoidStocks.length" class="adv-avoid">
          <span class="adv-kind stock">股票</span><span class="adv-avoid-label">暂避</span>
          <span v-for="(a, i) in advice.avoidStocks" :key="a.code + i" class="adv-chip">{{ a.name }}<small> · {{ a.why }}</small></span>
        </div>
        <p class="adv-caveat">{{ advice.caveat }}</p>
      </template>
    </div>

    <div v-if="headline" class="headline">
      <span class="hl-label">头条</span>
      <a v-if="headline.url" :href="headline.url" target="_blank" rel="noopener"><b>{{ headline.title }}</b></a>
      <b v-else>{{ headline.title }}</b>
      <p>{{ headline.summary }}</p>
      <span class="muted small">{{ srcName(headline.sourceId) }} · {{ headline.date }} {{ headline.time }}</span>
    </div>

    <!-- ② 持仓股票 · 行情与加减仓判断 -->
    <div class="block">
      <div class="bhead"><span class="bno">02</span><h4>持仓股票 · 行情与加 / 减仓判断</h4></div>
      <p class="bsub">行情口径 {{ current.marketDate || '—' }}（{{ current.marketStatus || '—' }}）· {{ current.stocks ? current.stocks.length : 0 }} 只跟踪标的；按 PB 历史分位粗判：＜30% 安全边际较高，＞70% 偏贵；仅为规则提示，需结合分红与盈利趋势复核。</p>
      <div v-if="stockActions.length" class="table-wrap">
        <table class="mkt merged">
          <thead><tr>
            <th>标的</th><th class="num">现价</th><th class="num">涨跌</th><th class="num">股息率</th>
            <th class="num">PB 分位</th><th>加减仓判断</th><th>原始信号 · 买入锚点</th>
          </tr></thead>
          <tbody>
            <tr v-for="r in stockActions" :key="r.s.code">
              <td><b>{{ r.s.name }}</b><br><span class="muted small">{{ r.s.code }}</span></td>
              <td class="num">{{ num(r.s.price, 2) }}</td>
              <td class="num" :class="cls(r.s.change)">{{ pct(r.s.change) }}</td>
              <td class="num">{{ num(r.s.yield, 2) }}%</td>
              <td class="num">{{ num(r.s.pbPct, 0) }}%</td>
              <td>
                <span class="act" :class="r.a.c">{{ r.a.label }}</span>
                <div class="judge-note">{{ r.a.note }}</div>
              </td>
              <td class="sig-cell">
                {{ r.s.signal }}
                <div class="muted small">买入锚点 {{ r.s.anchor || '—' }}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="empty">该期未留存股票行情快照（回溯归档只保留资讯条目）。</div>
    </div>

    <!-- ③ 基金六板块 · 加 / 减仓 -->
    <div class="block">
      <div class="bhead"><span class="bno">03</span><h4>基金六板块 · 加 / 减仓</h4></div>
      <p class="bsub">按 ETF 资金流向与估值给出建议，含触发条件与失效条件。</p>
      <div v-if="funds.length" class="fund-grid">
        <div v-for="f in funds" :key="f.key" class="fund">
          <div class="ft">{{ f.name }} <span class="act" :class="toneCls(f.tone)">{{ f.action }}</span></div>
          <div>{{ f.title }}</div>
          <div class="fr">{{ f.reason }}<span v-if="f.trigger"> · 触发：{{ f.trigger }}</span></div>
        </div>
      </div>
      <div v-else class="empty">该期未留存基金板块快照。</div>
      <div v-if="(ranks.add || []).length || (ranks.reduce || []).length" class="rank-row">
        <div class="rank-box">
          <div class="rk-head"><b>本日加仓榜</b><span>主力净流入 · 共 {{ (ranks.add || []).length }} 条</span></div>
          <div v-for="(r, i) in (ranks.add || []).slice(0, rankLimit)" :key="r.code || i" class="rk-row">
            <span class="rk-no">{{ i + 1 }}</span>
            <span class="rk-name"><b>{{ r.name || r.code || '—' }}</b><small>{{ r.code || '' }}</small></span>
            <span class="rk-num"><b :class="flowCls(r.flow)">{{ num(r.flow, 2) }}</b><small :class="chgCls(r.change)">{{ r.change || '—' }}</small></span>
          </div>
          <div v-if="!(ranks.add || []).length" class="rk-none">暂无数据</div>
        </div>
        <div class="rank-box">
          <div class="rk-head"><b>本日减仓榜</b><span>主力净流出 · 共 {{ (ranks.reduce || []).length }} 条</span></div>
          <div v-for="(r, i) in (ranks.reduce || []).slice(0, rankLimit)" :key="r.code || i" class="rk-row">
            <span class="rk-no">{{ i + 1 }}</span>
            <span class="rk-name"><b>{{ r.name || r.code || '—' }}</b><small>{{ r.code || '' }}</small></span>
            <span class="rk-num"><b :class="flowCls(r.flow)">{{ num(r.flow, 2) }}</b><small :class="chgCls(r.change)">{{ r.change || '—' }}</small></span>
          </div>
          <div v-if="!(ranks.reduce || []).length" class="rk-none">暂无数据</div>
        </div>
      </div>
      <button v-if="(ranks.add || []).length > 10 || (ranks.reduce || []).length > 10" class="rk-toggle" @click="rankExpanded = !rankExpanded">
        {{ rankExpanded ? '收起' : '展开全部（加仓 ' + (ranks.add || []).length + ' · 减仓 ' + (ranks.reduce || []).length + '）' }}
      </button>
    </div>

    <!-- ④ 今日新闻 -->
    <div class="block">
      <div class="bhead"><span class="bno">04</span><h4>今日新闻</h4></div>
      <p class="bsub">只从已入选资料编排，报过的事件仅在有新进展时跟进；不重写事实。</p>
      <div v-if="highlights.length" class="hl-list">
        <div v-for="h in highlights" :key="h.id" class="hl">
          <a v-if="h.url" :href="h.url" target="_blank" rel="noopener">{{ h.title }}</a>
          <span v-else>{{ h.title }}</span>
          <span class="muted small"> · {{ catName(h.category) }}</span>
        </div>
      </div>
      <div v-for="s in daySections" :key="s.title" class="sec-block">
        <div class="sec-title">{{ s.title }}</div>
        <ul class="briefs">
          <li v-for="x in s.items" :key="x.id">
            <a v-if="x.url" :href="x.url" target="_blank" rel="noopener">{{ x.title }}</a>
            <span v-else>{{ x.title }}</span>
            <span class="muted small"> · {{ srcName(x.sourceId) }}</span>
          </li>
        </ul>
      </div>
      <div v-if="briefs.length" class="sec-block">
        <div class="sec-title">简讯</div>
        <ul class="briefs">
          <li v-for="x in briefs" :key="x.id">
            <a v-if="x.url" :href="x.url" target="_blank" rel="noopener">{{ x.title }}</a>
            <span v-else>{{ x.title }}</span>
          </li>
        </ul>
      </div>
      <p v-if="current.note" class="muted small">{{ current.note }}</p>
    </div>
  </div>

  <div class="foot-links">
    <button class="btn ghost" @click="emit('navigate', 'news.hot')">看热点榜 →</button>
    <button class="btn ghost" @click="emit('navigate', 'news.feed')">看全部资讯 →</button>
  </div>
</div>
</template>

<style scoped>
.issue-bar{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;background:var(--accent-soft);border:1px solid var(--line-soft);border-radius:var(--radius-card);padding:12px 18px;margin-bottom:16px}
.issue-id{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:12.5px;color:var(--muted)}
.issue-no{font-size:15px;font-weight:700;color:var(--accent)}
.issue-date{color:var(--ink);font-weight:600}
.issue-status{font-size:11px;padding:2px 9px;border-radius:999px;background:var(--card);border:1px solid var(--line-soft)}
.issue-nav{display:flex;gap:8px}
.issue-nav .btn:disabled{opacity:.4;cursor:not-allowed}

.archive-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:14px;margin-bottom:22px}
.cal-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:12px;font-size:13px}
.cal-head span{font-size:11px;color:var(--muted)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:10px}
.cal-w{text-align:center;font-size:10px;color:var(--muted);padding:3px 0;font-weight:700}
.cal-cell{height:30px;border:1px solid transparent;background:transparent;color:var(--muted);font:inherit;font-size:11.5px;border-radius:var(--radius-mark);cursor:default;font-variant-numeric:tabular-nums}
.cal-cell.empty{cursor:default}
.cal-cell.has{background:var(--bg-sunk);color:var(--ink-2);cursor:pointer;font-weight:700}
.cal-cell.has:hover{border-color:var(--accent);color:var(--accent)}
.cal-cell.cur{background:var(--accent);color:var(--on-solid);border-color:var(--accent)}
.archive-card{padding-bottom:12px}
.archive-scroll{max-height:236px;overflow-y:auto;scrollbar-width:thin}
.arch-group{margin-bottom:12px}
.arch-month{font-size:10.5px;letter-spacing:.1em;color:var(--muted);font-weight:700;padding:0 2px 6px;border-bottom:1px solid var(--line-soft);margin-bottom:4px}
.arch-row{display:flex;gap:12px;width:100%;text-align:left;border:0;background:transparent;color:var(--ink-2);font:inherit;padding:8px 7px;border-radius:var(--radius-control);cursor:pointer}
.arch-row:hover{background:var(--bg-sunk)}
.arch-row.cur{background:var(--accent-soft)}
.arch-day{display:flex;flex-direction:column;align-items:center;min-width:32px;line-height:1.2}
.arch-day b{font-size:17px;color:var(--ink);font-variant-numeric:tabular-nums}
.arch-row.cur .arch-day b{color:var(--accent)}
.arch-day small{font-size:9.5px;color:var(--muted)}
.arch-main{display:flex;flex-direction:column;gap:2px;min-width:0}
.arch-title{font-size:12.5px;font-weight:600;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.arch-meta{font-size:10.5px;color:var(--muted)}

.report{background:var(--card);border:1px solid var(--line);border-radius:var(--radius-card);padding:22px 26px}
.report-head{border-bottom:2px solid var(--accent);padding-bottom:14px;margin-bottom:18px}
.report-head .kicker{font-size:10.5px;letter-spacing:.18em;color:var(--accent);font-weight:700}
.report-head h3{font-size:21px;color:var(--accent);margin:6px 0 10px;font-weight:700}
.intro{background:var(--bg-sunk);padding:12px 14px;border-radius:var(--radius-control);font-size:13px;line-height:1.85;margin:0 0 12px;color:var(--ink-2)}
.headline{padding:13px 15px;border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:var(--radius-control);margin-bottom:6px}
.hl-label{display:inline-block;font-size:10px;letter-spacing:.1em;color:var(--accent);font-weight:700;margin-right:9px}
.headline b{font-size:14px;color:var(--ink)}
.headline a:hover b{color:var(--accent)}
.headline p{font-size:12.5px;color:var(--muted);line-height:1.8;margin:7px 0 4px}
.block{border-top:1px solid var(--line);padding-top:16px;margin-top:20px}
.bhead{display:flex;align-items:baseline;gap:10px;margin-bottom:3px}
.bno{font-family:Georgia,serif;font-size:22px;color:var(--accent);line-height:1}
.bhead h4{margin:0;font-size:16px;color:var(--accent);font-weight:700}
.bsub{font-size:11.5px;color:var(--muted);margin:0 0 12px;line-height:1.7}
table.mkt{width:100%;border-collapse:collapse;font-size:12px}
table.mkt th{text-align:left;color:var(--muted);font-weight:600;border-bottom:1px solid var(--line);padding:8px 7px;white-space:nowrap}
table.mkt td{padding:8px 7px;border-bottom:1px solid var(--line-soft);font-variant-numeric:tabular-nums}
table.mkt td.num,table.mkt th.num{text-align:right}
.fund-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
table.mkt.merged th:nth-last-child(2),table.mkt.merged td:nth-last-child(2){min-width:124px}
table.mkt.merged th:last-child,table.mkt.merged td:last-child{min-width:200px}
table.mkt.merged td .act{margin-left:0}
.judge-note{font-size:10.5px;color:var(--muted);margin-top:5px;line-height:1.5}
.sig-cell{line-height:1.65}
.sig-cell .small{margin-top:4px;line-height:1.5}
.act{display:inline-block;padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:700;color:var(--on-solid);white-space:nowrap;margin-left:6px}
.act.add{background:var(--up)}
.act.cut{background:var(--down)}
.act.hold{background:var(--bg-sunk);border:1px solid var(--line-soft);color:var(--muted)}
.fund{padding:11px 13px;background:var(--bg-sunk);border-radius:var(--radius-control);font-size:12px;line-height:1.7}
.fund .ft{color:var(--accent);font-weight:700;margin-bottom:4px}
.fund .fr{color:var(--muted);font-size:11px;margin-top:5px}
.rank-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9px;margin-top:11px}
.rank-box{display:flex;flex-direction:column;background:var(--bg-sunk);border-radius:var(--radius-control);padding:10px 13px;font-size:11.5px;color:var(--muted)}
.rk-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px;padding-bottom:7px;border-bottom:1px solid var(--line-soft)}
.rk-head b{color:var(--ink);font-size:12px}
.rk-head span{font-size:10px;color:var(--muted)}
.rk-row{display:grid;grid-template-columns:20px minmax(0,1fr) 74px;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line-soft)}
.rk-row:last-child{border-bottom:0}
.rk-no{font-size:10px;color:var(--muted);text-align:center;font-variant-numeric:tabular-nums}
.rk-name{display:flex;flex-direction:column;min-width:0;line-height:1.35}
.rk-name b{font-size:11.5px;color:var(--ink);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rk-name small{font-size:9.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.rk-num{display:flex;flex-direction:column;align-items:flex-end;line-height:1.35;font-variant-numeric:tabular-nums}
.rk-num b{font-size:11.5px;font-weight:600}
.rk-num small{font-size:9.5px}
.rk-none{padding:8px 0;color:var(--muted)}
.rk-toggle{margin-top:9px;border:1px solid var(--line-strong);background:var(--card);color:var(--accent);font:inherit;font-size:11.5px;padding:5px 13px;border-radius:999px;cursor:pointer}
.rk-toggle:hover{border-color:var(--accent)}
.hl-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:12px}
.hl{padding:9px 11px;background:var(--bg-sunk);border-radius:var(--radius-control);font-size:12px;line-height:1.6}
.hl a:hover{color:var(--accent)}
.sec-block{margin-top:12px}
.sec-title{font-size:12px;font-weight:700;color:var(--accent);margin-bottom:5px}
.briefs{margin:0;padding-left:18px;font-size:11.5px;color:var(--muted);line-height:1.9}
.briefs a:hover{color:var(--accent)}
.foot-links{display:flex;gap:9px;flex-wrap:wrap;margin-top:18px}
.adv-block{border-top:0;margin-top:0;padding-top:2px}
.adv-date{margin-left:auto;font-size:11px;color:var(--muted);font-weight:600}
.adv-lead{background:var(--accent-soft);border-left:3px solid var(--accent);padding:12px 15px;border-radius:var(--radius-control);font-size:13px;line-height:1.9;color:var(--ink-2);margin:12px 0}
.adv-group{margin-top:0}
.adv-group + .adv-group{margin-top:14px}
.adv-group-head{display:flex;align-items:center;gap:9px;margin-bottom:8px}
.adv-kind{display:inline-flex;align-items:center;font-size:10px;font-weight:700;letter-spacing:.04em;padding:2px 9px;border-radius:999px;white-space:nowrap}
.adv-kind.stock{color:var(--accent);background:var(--accent-soft)}
.adv-kind.fund{color:var(--orange);border:1px solid var(--orange)}
.adv-group-meta{font-size:10.5px;color:var(--muted)}
.adv-picks{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:9px;grid-auto-rows:1fr}
.adv-pick{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;background:var(--bg-sunk);border:1px solid var(--line-soft);border-radius:var(--radius-control);min-width:0}
.adv-tag{flex:0 0 auto;font-size:10px;font-weight:700;color:var(--on-solid);background:var(--up);padding:2px 8px;border-radius:999px;white-space:nowrap;margin-top:1px}
.adv-pick-main{min-width:0}
.adv-name{font-size:12.5px;font-weight:700;color:var(--ink)}
.adv-name small{font-size:10px;color:var(--muted);font-weight:400;margin-left:6px;font-variant-numeric:tabular-nums}
.adv-why{font-size:11px;color:var(--ink-2);line-height:1.6;margin-top:3px}
.adv-extra{font-size:10.5px;color:var(--accent);line-height:1.6;margin-top:3px;font-variant-numeric:tabular-nums}
.adv-main{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:10px;padding:9px 12px;border:1px dashed var(--line-strong);border-radius:var(--radius-control);font-size:11.5px}
.adv-main-label{font-size:10px;font-weight:700;color:var(--accent);letter-spacing:.05em}
.adv-main b{font-size:12px;color:var(--ink)}
.adv-main small{color:var(--muted);font-size:10px;font-variant-numeric:tabular-nums}
.adv-flow{font-variant-numeric:tabular-nums;font-size:11px}
.adv-warn{margin-left:auto;color:var(--muted);font-size:10.5px;line-height:1.5}
.adv-avoid{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;font-size:11px}
.adv-avoid-label{font-size:10px;font-weight:700;color:var(--down);letter-spacing:.05em}
.adv-chip{background:var(--bg-sunk);border:1px solid var(--line-soft);border-radius:999px;padding:3px 10px;color:var(--ink-2)}
.adv-chip small{color:var(--muted);font-size:10px}
.adv-caveat{font-size:10.5px;color:var(--muted);line-height:1.7;margin:12px 0 0}
@media(max-width:1000px){.archive-grid{grid-template-columns:minmax(0,1fr)}.fund-grid,.hl-list,.rank-row{grid-template-columns:minmax(0,1fr)}}
@media(max-width:820px){.report{padding:16px}.issue-bar{flex-direction:column;align-items:flex-start}.adv-warn{margin-left:0;flex-basis:100%}}
</style>
