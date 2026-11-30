<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  data: { type: Object, default: () => ({}) }
})

const meta = computed(() => props.data?.meta || {})
const quotes = computed(() => Array.isArray(props.data?.quotes) ? props.data.quotes : [])
const history = computed(() => props.data?.history || {})
const series = computed(() => Array.isArray(history.value.series) ? history.value.series : [])
const stats = computed(() => props.data?.stats || {})
const events = computed(() => Array.isArray(props.data?.events) ? props.data.events : [])
const etfs = computed(() => Array.isArray(props.data?.etfs) ? props.data.etfs : [])
const advice = computed(() => props.data?.advice || null)
const milestones = computed(() => Array.isArray(stats.value.milestones) ? stats.value.milestones : [])
const hasData = computed(() => quotes.value.length > 0 || series.value.length > 0)

function fmt(v, d = 2) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (!Number.isFinite(n)) return '—'
  return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
}
function chgCls(v) { const n = Number(v); return n > 0 ? 'up' : n < 0 ? 'down' : '' }
function chgFmt(v) { const n = Number(v); if (!Number.isFinite(n)) return '—'; return (n > 0 ? '+' : '') + n.toFixed(2) + '%' }

// —— 近一年收盘走势：按容器像素计算坐标，避免 SVG 拉伸变形 ——
const CH = 260
const PAD = { t: 16, r: 14, b: 26, l: 56 }
const chartWrap = ref(null)
const chartW = ref(900)
let ro = null
onMounted(() => {
  if (typeof ResizeObserver !== 'undefined' && chartWrap.value) {
    ro = new ResizeObserver(entries => {
      const w = Math.round(entries[0].contentRect.width)
      if (w > 0) chartW.value = w
    })
    ro.observe(chartWrap.value)
  }
})
onBeforeUnmount(() => { if (ro) ro.disconnect() })

const chart = computed(() => {
  const pts = series.value
  if (pts.length < 2) return null
  const W = chartW.value
  const plotW = Math.max(10, W - PAD.l - PAD.r)
  const plotH = CH - PAD.t - PAD.b
  const vals = pts.map(p => Number(p.close))
  if (vals.some(v => !Number.isFinite(v))) return null
  let lo = Math.min(...vals), hi = Math.max(...vals)
  const span = (hi - lo) || 1
  lo -= span * 0.08; hi += span * 0.08
  const x = i => PAD.l + (i / (pts.length - 1)) * plotW
  const y = v => PAD.t + (1 - (v - lo) / (hi - lo)) * plotH
  const line = pts.map((p, i) => (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ',' + y(vals[i]).toFixed(1)).join(' ')
  const baseY = (PAD.t + plotH).toFixed(1)
  const area = line + ' L' + x(pts.length - 1).toFixed(1) + ',' + baseY + ' L' + PAD.l + ',' + baseY + ' Z'
  const grid = [0, 1, 2, 3, 4].map(k => {
    const v = hi - (k / 4) * (hi - lo)
    return { y: y(v), label: Math.round(v).toLocaleString('en-US') }
  })
  const last = pts.length - 1
  const ticks = [0, Math.round(last / 3), Math.round(last * 2 / 3), last]
    .map(i => ({ x: x(i), label: String(pts[i].date).slice(5) }))
  const hiIdx = vals.indexOf(Math.max(...vals))
  const loIdx = vals.indexOf(Math.min(...vals))
  return { W, plotW, plotH, line, area, grid, ticks, x, y, pts, vals, hiIdx, loIdx }
})

const marks = computed(() => {
  const c = chart.value
  if (!c) return []
  const clampX = v => Math.min(Math.max(v, PAD.l + 26), c.W - PAD.r - 26)
  return [
    { x: c.x(c.hiIdx), tx: clampX(c.x(c.hiIdx)), y: c.y(c.vals[c.hiIdx]), label: fmt(c.vals[c.hiIdx], 0), dy: 17, kind: 'hi' },
    { x: c.x(c.loIdx), tx: clampX(c.x(c.loIdx)), y: c.y(c.vals[c.loIdx]), label: fmt(c.vals[c.loIdx], 0), dy: -10, kind: 'lo' }
  ]
})

const hoverIdx = ref(-1)
function onMove(e) {
  const c = chart.value
  if (!c) return
  const rect = e.currentTarget.getBoundingClientRect()
  if (!rect.width) return
  const px = (e.clientX - rect.left) * (c.W / rect.width)
  const i = Math.round(((px - PAD.l) / c.plotW) * (c.pts.length - 1))
  hoverIdx.value = Math.max(0, Math.min(c.pts.length - 1, i))
}
function onLeave() { hoverIdx.value = -1 }
const hoverPt = computed(() => {
  const c = chart.value
  if (!c || hoverIdx.value < 0) return null
  const i = hoverIdx.value
  return { x: c.x(i), y: c.y(c.vals[i]), date: c.pts[i].date, close: c.vals[i] }
})
const tipStyle = computed(() => {
  const c = chart.value, h = hoverPt.value
  if (!c || !h) return {}
  return { left: Math.min(Math.max(h.x, 82), c.W - 82) + 'px', top: Math.max(h.y - 58, 2) + 'px' }
})

// —— 规则化推演：均线位置、区间统计、时间线 ——
const maNote = computed(() => {
  const s = stats.value
  const end = Number(s.end), arr = [Number(s.ma5), Number(s.ma20), Number(s.ma60)]
  if (!Number.isFinite(end) || arr.some(v => !Number.isFinite(v))) return ''
  const above = arr.filter(m => end >= m).length
  if (above === 3) return '现价站上 5 / 20 / 60 日均线。'
  if (above === 0) return '现价低于 5 / 20 / 60 日均线，反弹尚未确认。'
  return '现价站上 ' + above + ' 条均线（5 / 20 / 60 日），趋势仍在修复。'
})
const percentileLow = computed(() => Number(stats.value.percentile) < 30)

const timeline = computed(() => {
  const priceNodes = milestones.value.map(m => ({
    date: m.date, kind: 'price', title: m.label,
    note: fmt(m.value) + ' ' + (history.value.unit || '美元/盎司')
  }))
  const eventNodes = events.value.map(e => ({
    date: e.date, kind: 'event', title: e.title,
    note: e.summary, time: e.time, url: e.url
  }))
  return [...priceNodes, ...eventNodes].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
})
</script>

<template>
<section v-if="hasData" class="gold-home">
  <div class="gh-source small muted">
    数据截面 {{ meta.date }} {{ meta.quoteTime }} ｜ {{ meta.unit }}
  </div>

  <!-- ① 实时报价快照 -->
  <h3 class="section">行情快照 · {{ quotes.length }} 个品种</h3>
  <div class="gh-quotes">
    <article v-for="q in quotes" :key="q.code" class="card gh-quote">
      <div class="gq-head">
        <div class="gq-name"><b>{{ q.name }}</b><span class="small muted">{{ q.code }}</span></div>
        <span class="tag mid">{{ q.group }}</span>
      </div>
      <div class="gq-price">
        <b>{{ fmt(q.price, q.digits) }}</b>
        <span class="small muted">{{ q.unit }}</span>
      </div>
      <div class="gq-chg" :class="chgCls(q.changePct)">{{ chgFmt(q.changePct) }}</div>
      <div class="gq-ohl small muted">
        <span>开 {{ fmt(q.open, q.digits) }}</span>
        <span>高 {{ fmt(q.high, q.digits) }}</span>
        <span>低 {{ fmt(q.low, q.digits) }}</span>
      </div>
      <div class="gq-foot small muted">{{ q.date }} {{ q.time }} 截面</div>
    </article>
  </div>

  <!-- ② 历史走势 -->
  <h3 class="section">{{ history.name || '现货黄金' }} · {{ history.range || '近一年' }}收盘走势</h3>
  <div class="card gh-chart-card">
    <div class="hd-row">
      <b>{{ history.symbol }} · {{ history.unit }}</b>
      <span class="small muted">{{ series.length }} 个交易日 · {{ series[0]?.date }} 至 {{ series[series.length - 1]?.date }}</span>
    </div>
    <div ref="chartWrap" class="gh-chart">
      <svg v-if="chart" :width="chart.W" :height="CH" :viewBox="'0 0 ' + chart.W + ' ' + CH"
        role="img" aria-label="现货黄金近一年收盘价走势" @mousemove="onMove" @mouseleave="onLeave">
        <g v-for="(g, i) in chart.grid" :key="i">
          <line :x1="PAD.l" :x2="chart.W - PAD.r" :y1="g.y" :y2="g.y" class="gh-grid" />
          <text :x="PAD.l - 8" :y="g.y + 3.5" class="gh-axis" text-anchor="end">{{ g.label }}</text>
        </g>
        <path :d="chart.area" class="gh-area" />
        <path :d="chart.line" class="gh-line" />
        <line v-if="hoverPt" :x1="hoverPt.x" :x2="hoverPt.x" :y1="PAD.t" :y2="PAD.t + chart.plotH" class="gh-cross" />
        <circle v-for="(m, i) in marks" :key="'m' + i" :cx="m.x" :cy="m.y" r="4" class="gh-dot" :class="m.kind" />
        <text v-for="(m, i) in marks" :key="'t' + i" :x="m.tx" :y="m.y + m.dy" class="gh-mark-label" text-anchor="middle">{{ m.label }}</text>
        <circle v-if="hoverPt" :cx="hoverPt.x" :cy="hoverPt.y" r="4.5" class="gh-hover" />
        <text v-for="(t, i) in chart.ticks" :key="'x' + i" :x="t.x" :y="CH - 7" class="gh-axis" text-anchor="middle">{{ t.label }}</text>
      </svg>
      <div v-if="hoverPt" class="gh-tip" :style="tipStyle">
        <b>{{ fmt(hoverPt.close) }}</b><span>{{ hoverPt.date }}</span>
      </div>
      <div v-if="!chart" class="empty">暂无历史序列。</div>
    </div>
    <div class="gh-legend small muted">
      <span><i class="dot hi"></i>近一年高点 {{ stats.highDate }} · {{ fmt(stats.high) }}</span>
      <span><i class="dot lo"></i>近一年低点 {{ stats.lowDate }} · {{ fmt(stats.low) }}</span>
      <span>悬停查看每日收盘</span>
    </div>
  </div>

  <!-- ③ 区间统计 -->
  <h3 class="section">区间统计 · 近一年</h3>
  <div class="stats">
    <div class="stat">
      <div class="label">区间涨跌</div>
      <div class="value" :class="chgCls(stats.changePct)">{{ chgFmt(stats.changePct) }}</div>
      <div class="note">{{ fmt(stats.start) }} → {{ fmt(stats.end) }}</div>
    </div>
    <div class="stat">
      <div class="label">区间分位</div>
      <div class="value" :class="percentileLow ? 'down' : ''">{{ fmt(stats.percentile, 1) }}<span>%</span></div>
      <div class="note">{{ percentileLow ? '位于区间低位' : '位于区间中高位' }} · (现价−低)/(高−低)</div>
    </div>
    <div class="stat">
      <div class="label">最新收盘</div>
      <div class="value">{{ fmt(stats.end) }}</div>
      <div class="note">{{ history.unit }}</div>
    </div>
    <div class="stat">
      <div class="label">区间高低</div>
      <div class="value" style="font-size:19px">{{ fmt(stats.low, 0) }} ~ {{ fmt(stats.high, 0) }}</div>
      <div class="note">{{ stats.lowDate }} 低点 ／ {{ stats.highDate }} 高点</div>
    </div>
  </div>

  <div class="gh-metrics">
    <div class="card gh-metric">
      <div class="gm-title">均线位置</div>
      <div class="gm-rows">
        <div><span>MA5</span><b>{{ fmt(stats.ma5) }}</b></div>
        <div><span>MA20</span><b>{{ fmt(stats.ma20) }}</b></div>
        <div><span>MA60</span><b>{{ fmt(stats.ma60) }}</b></div>
      </div>
      <p v-if="maNote" class="small muted">{{ maNote }}</p>
    </div>
    <div class="card gh-metric">
      <div class="gm-title">阶段涨跌</div>
      <div class="gm-rows">
        <div><span>近 1 月</span><b :class="chgCls(stats.chg1m)">{{ chgFmt(stats.chg1m) }}</b></div>
        <div><span>近 3 月</span><b :class="chgCls(stats.chg3m)">{{ chgFmt(stats.chg3m) }}</b></div>
        <div><span>近一年</span><b :class="chgCls(stats.changePct)">{{ chgFmt(stats.changePct) }}</b></div>
      </div>
    </div>
    <div class="card gh-metric">
      <div class="gm-title">关键价位</div>
      <div class="gm-rows">
        <div><span>近一年高点</span><b>{{ fmt(stats.high) }}</b></div>
        <div><span>近一年低点</span><b>{{ fmt(stats.low) }}</b></div>
        <div><span>最新收盘</span><b>{{ fmt(stats.end) }}</b></div>
      </div>
    </div>
  </div>

  <!-- ④ 历史黄金信息 -->
  <h3 class="section">历史黄金信息 · 价格节点与资讯</h3>
  <div v-if="!timeline.length" class="empty">暂无历史信息。</div>
  <div v-else class="timeline">
    <div v-for="(n, i) in timeline" :key="n.kind + '-' + n.date + '-' + i" class="tl-entry">
      <div class="meta">
        <span class="tag" :class="n.kind === 'price' ? 'pos' : 'mid'">{{ n.kind === 'price' ? '价格节点' : '黄金资讯' }}</span>
        <span class="small muted">{{ n.date }}<template v-if="n.time"> · {{ n.time }}</template></span>
      </div>
      <h4>{{ n.title }}</h4>
      <p v-if="n.note" class="small" style="margin:0">{{ n.note }}</p>
      <a v-if="n.url" :href="n.url" target="_blank" rel="noopener" class="small gh-link">查看原文 ↗</a>
    </div>
  </div>

  <!-- ⑤ 黄金相关 ETF -->
  <h3 class="section">黄金相关 ETF</h3>
  <div v-if="!etfs.length" class="empty">暂无相关 ETF 数据。</div>
  <div v-else class="grid two">
    <article v-for="e in etfs" :key="e.code" class="card gh-etf">
      <div class="ge-head">
        <div class="gq-name"><b>{{ e.name }}</b><span class="small muted">{{ e.code }}</span></div>
        <span class="tag mid">{{ e.cat }}</span>
      </div>
      <div class="ge-nums">
        <div><span class="small muted">涨跌</span><b :class="chgCls(String(e.change).replace('%',''))">{{ e.change }}</b></div>
        <div><span class="small muted">主力净流入</span><b :class="chgCls(e.flow)">{{ Number(e.flow) > 0 ? '+' : '' }}{{ fmt(e.flow) }} 亿</b></div>
      </div>
      <p class="small muted" style="margin:8px 0 0">{{ e.note }}</p>
    </article>
  </div>

  <!-- ⑥ 操作建议 -->
  <template v-if="advice">
    <h3 class="section">操作建议 · 规则化推演</h3>
    <div class="card gh-advice">
      <div class="ga-head">
        <span class="tag pos">{{ advice.action }}</span>
        <b>{{ advice.title }}</b>
      </div>
      <div class="ga-grid">
        <div><span class="ga-lbl">依据</span><p>{{ advice.reason }}</p></div>
        <div><span class="ga-lbl">加档触发</span><p>{{ advice.trigger }}</p></div>
        <div><span class="ga-lbl">失效条件</span><p>{{ advice.invalid }}</p></div>
        <div>
          <span class="ga-lbl">支撑 / 阻力</span>
          <div class="ga-levels">
            <div class="ga-col"><b class="down">支撑</b>
              <span v-for="(s, i) in (advice.support || [])" :key="'s' + i" class="small muted">{{ s.label }} {{ fmt(s.value) }}</span>
            </div>
            <div class="ga-col"><b class="up">阻力</b>
              <span v-for="(r, i) in (advice.resistance || [])" :key="'r' + i" class="small muted">{{ r.label }} {{ fmt(r.value) }}</span>
            </div>
          </div>
        </div>
      </div>
      <ul v-if="(advice.points || []).length" class="ga-points">
        <li v-for="(p, i) in advice.points" :key="i">{{ p }}</li>
      </ul>
    </div>
  </template>

  <p class="gh-foot small muted">
    数据口径：{{ meta.source }}。{{ meta.notes }}；区间位置、均线与建议均为基于快照的规则化推演，不构成投资建议。
  </p>
</section>
<div v-else class="empty">暂无黄金数据快照。</div>
</template>

<style scoped>
.gold-home{min-width:0}
.gh-source{margin:-4px 0 16px}
.hd-row{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:10px}
.hd-row b{color:var(--accent)}

/* 报价卡：统一等高，不放大前几张 */
.gh-quotes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;grid-auto-rows:1fr}
.gh-quote{padding:14px 16px;display:flex;flex-direction:column;min-width:0}
.gq-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.gq-name{display:flex;flex-direction:column;line-height:1.3;min-width:0}
.gq-name b{font-size:14px;color:var(--ink)}
.gq-price{display:flex;align-items:baseline;gap:6px;margin-top:12px}
.gq-price b{font-size:25px;font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums;line-height:1.2}
.gq-chg{font-size:13px;font-weight:700;margin-top:2px;font-variant-numeric:tabular-nums}
.gq-ohl{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;padding-top:9px;border-top:1px solid var(--line-soft)}
.gq-foot{margin-top:auto;padding-top:9px}

/* 走势图 */
.gh-chart-card{padding:16px 18px 14px}
.gh-chart{position:relative;width:100%;overflow:hidden}
.gh-chart svg{display:block;width:100%;height:260px;cursor:crosshair}
.gh-grid{stroke:var(--chart-grid);stroke-width:1;stroke-dasharray:3 4}
.gh-axis{fill:var(--muted);font-size:10px}
.gh-area{fill:var(--accent);opacity:.09}
.gh-line{fill:none;stroke:var(--accent);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.gh-cross{stroke:var(--accent);stroke-width:1;stroke-dasharray:3 3;opacity:.55}
.gh-dot{fill:var(--card);stroke:var(--up);stroke-width:2}
.gh-dot.lo{stroke:var(--down)}
.gh-hover{fill:var(--accent);stroke:var(--card);stroke-width:2}
.gh-mark-label{fill:var(--ink-2);font-size:10.5px;font-weight:700}
.gh-tip{position:absolute;transform:translateX(-50%);background:var(--card);border:1px solid var(--line-strong);border-radius:var(--radius-control);padding:5px 9px;box-shadow:0 2px 8px rgba(32,42,48,.10);pointer-events:none;white-space:nowrap;display:flex;flex-direction:column;line-height:1.35}
.gh-tip b{font-size:12.5px;color:var(--ink);font-variant-numeric:tabular-nums}
.gh-tip span{font-size:10px;color:var(--muted)}
.gh-legend{display:flex;gap:16px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--line-soft)}
.gh-legend span{display:inline-flex;align-items:center;gap:5px}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block;border:2px solid var(--up)}
.dot.lo{border-color:var(--down)}

/* 统计细节 */
.gh-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.gh-metric{padding:14px 16px}
.gm-title{font-size:12px;font-weight:700;color:var(--accent);margin-bottom:10px}
.gm-rows{display:flex;flex-direction:column;gap:6px}
.gm-rows>div{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:12px}
.gm-rows span{color:var(--muted)}
.gm-rows b{font-variant-numeric:tabular-nums;color:var(--ink)}
.gh-metric p{margin:10px 0 0;line-height:1.7}

/* 统计卡与 ETF 卡内的涨跌色：scoped 提高优先级，覆盖全局 .stat .value / .ge-nums b 的默认墨色 */
.stat .value.up{color:var(--up)}
.stat .value.down{color:var(--down)}
.ge-nums b.up{color:var(--up)}
.ge-nums b.down{color:var(--down)}

/* 时间线 / 链接 */
.gh-link{color:var(--accent);display:inline-block;margin-top:8px}

/* ETF */
.gh-etf{padding:14px 16px}
.ge-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.ge-nums{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid var(--line-soft)}
.ge-nums>div{display:flex;flex-direction:column;gap:2px}
.ge-nums b{font-size:14px;font-variant-numeric:tabular-nums;color:var(--ink)}

/* 建议 */
.gh-advice{padding:16px 18px}
.ga-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.ga-head b{font-size:14.5px;color:var(--ink)}
.ga-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.ga-grid>div{min-width:0}
.ga-lbl{display:inline-block;font-size:10.5px;font-weight:700;letter-spacing:.04em;color:var(--accent);margin-bottom:5px}
.ga-grid p{margin:0;font-size:12px;line-height:1.8;color:var(--ink-2)}
.ga-levels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ga-col{display:flex;flex-direction:column;gap:3px}
.ga-col b{font-size:11px}
.ga-points{margin:16px 0 0;padding:12px 0 0 18px;border-top:1px solid var(--line-soft);font-size:12px;line-height:1.9;color:var(--ink-2)}
.gh-foot{margin:20px 0 0;line-height:1.8}

@media(max-width:1100px){
  .gh-quotes{grid-template-columns:repeat(2,minmax(0,1fr))}
  .gh-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:820px){
  .gh-quotes{grid-template-columns:minmax(0,1fr)}
  .gh-metrics{grid-template-columns:minmax(0,1fr)}
  .ga-grid{grid-template-columns:minmax(0,1fr)}
}
</style>
