<script setup>
import { computed } from 'vue'
import { num, cls } from '../utils/format.js'

// 基金市场：市场资金流向与六板块投资现状 / 建议。
// 基金市场：板块现状与建议、资金流转、加仓榜 / 减仓榜
const props = defineProps({
  data: { type: Object, default: () => ({}) },
  tab: { type: String, default: 'desk' }
})

const F = computed(() => props.data.fund || {})
const meta = computed(() => F.value.meta || {})
const sectors = computed(() => F.value.sectors || [])
const ranks = computed(() => F.value.ranks || { add: [], reduce: [] })
const transfer = computed(() => F.value.transfer || [])
const notes = computed(() => F.value.notes || [])

function toneCls(t) { return t === 'pos' ? 'add' : t === 'neg' ? 'cut' : 'hold' }
function flowCls(v) { return Number(v) >= 0 ? 'up' : 'down' }
function flowText(v) {
  const n = Number(v) || 0
  return (n > 0 ? '+' : '') + num(n, 2) + ' 亿'
}

const maxFlow = computed(() => Math.max(1, ...transfer.value.map((x) => Math.abs(Number(x.flow) || 0))))
function flowWidth(v) { return Math.min(100, Math.abs(Number(v) || 0) / maxFlow.value * 100) + '%' }

const stats = computed(() => [
  { label: '跟踪板块', value: sectors.value.length, note: '六类资产配置' },
  { label: '加仓榜', value: (ranks.value.add || []).length, note: '按净流入排序' },
  { label: '减仓榜', value: (ranks.value.reduce || []).length, note: '按净流出排序' },
  { label: '行情口径', value: meta.value.marketStatus || '—', note: meta.value.marketDate || '' }
])
</script>

<template>
<div class="fund-view">
  <div class="page-head">
    <div class="kicker">FUND MARKET · 基金市场</div>
    <h2>六大板块 · 投资现状与建议</h2>
    <div class="desc">
      {{ meta.date }} {{ meta.weekday }} · 行情口径 {{ meta.marketDate }}（{{ meta.marketStatus }}）·
      市场资金流向与各板块加减仓建议
    </div>
  </div>

  <div class="stats">
    <div v-for="s in stats" :key="s.label" class="stat">
      <div class="label">{{ s.label }}</div>
      <div class="value">{{ s.value }}<span>{{ s.label === '跟踪板块' ? ' 个' : '' }}</span></div>
      <div class="note">{{ s.note }}</div>
    </div>
  </div>

  <div class="notice">
    「投资现状」指<strong>全市场资金流向与板块估值判断</strong>；加仓 / 减仓建议不构成买卖指令。
  </div>

  <!-- 资金流转 -->
  <h3 class="section">资金流转 <span class="hint">当日市场资金在各板块间的净流向，单位：亿元</span></h3>
  <div class="card">
    <div v-for="(t, i) in transfer" :key="i" class="flow-row">
      <div class="flow-cat">{{ t.cat }}</div>
      <div class="flow-track">
        <div class="flow-bar" :class="flowCls(t.flow)" :style="{ width: flowWidth(t.flow) }"></div>
      </div>
      <div class="flow-amt" :class="flowCls(t.flow)">{{ flowText(t.flow) }}</div>
      <div class="flow-desc">{{ t.desc }}</div>
    </div>
    <div v-if="!transfer.length" class="empty">暂无资金流转数据。</div>
  </div>

  <!-- 加仓榜 / 减仓榜 -->
  <h3 class="section">本日加仓榜 / 减仓榜 <span class="hint">按主力资金净流入 / 流出排序 · 东方财富口径 · 各 TOP 30（与上方资金流转的份额估算口径不同，不可直接对比）</span></h3>
  <div class="grid two">
    <div class="board add">
      <div class="board-hd"><span>本日加仓基金榜</span><span>主力净流入 Top 30</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>标的</th><th>板块</th><th class="num">净流入</th><th class="num">涨跌</th><th>备注</th></tr></thead>
          <tbody>
            <tr v-for="(r, i) in (ranks.add || [])" :key="r.code || i">
              <td class="num">{{ i + 1 }}</td>
              <td><b>{{ r.name }}</b><br><span class="small muted">{{ r.code }}</span></td>
              <td>{{ r.cat }}</td>
              <td class="num up">{{ num(r.flow, 2) }}</td>
              <td class="num" :class="cls(r.change)">{{ r.change }}</td>
              <td class="small muted">{{ r.note }}</td>
            </tr>
            <tr v-if="!(ranks.add || []).length"><td colspan="6" class="muted">暂无数据</td></tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="board reduce">
      <div class="board-hd"><span>本日减仓基金榜</span><span>主力净流出 Top 30</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>标的</th><th>板块</th><th class="num">净流出</th><th class="num">涨跌</th><th>备注</th></tr></thead>
          <tbody>
            <tr v-for="(r, i) in (ranks.reduce || [])" :key="r.code || i">
              <td class="num">{{ i + 1 }}</td>
              <td><b>{{ r.name }}</b><br><span class="small muted">{{ r.code }}</span></td>
              <td>{{ r.cat }}</td>
              <td class="num down">{{ num(r.flow, 2) }}</td>
              <td class="num" :class="cls(r.change)">{{ r.change }}</td>
              <td class="small muted">{{ r.note }}</td>
            </tr>
            <tr v-if="!(ranks.reduce || []).length"><td colspan="6" class="muted">暂无数据</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- 六板块现状与建议 -->
  <h3 class="section">六大板块 · 投资现状与建议</h3>
  <div class="grid three sector-grid">
    <article v-for="s in sectors" :key="s.key" class="card sector-card">
      <div class="sector-hd">
        <div>
          <h4>{{ s.name }}</h4>
          <div class="small muted">{{ s.sub }}</div>
        </div>
        <span class="act" :class="toneCls(s.advice && s.advice.tone)">{{ (s.advice && s.advice.action) || '—' }}</span>
      </div>
      <div class="sector-body">
        <div class="adv-title">{{ s.advice && s.advice.title }}</div>
        <p class="adv-reason">{{ s.advice && s.advice.reason }}</p>
        <div v-if="s.advice && s.advice.flow" class="flowsig">
          <span class="lbl">资金现状</span>{{ s.advice.flow }}
        </div>
        <div v-if="s.advice && s.advice.trigger" class="trigger">
          <span class="lbl">触发条件</span>{{ s.advice.trigger }}
        </div>
      </div>
    </article>
  </div>
  <div v-if="!sectors.length" class="empty">暂无板块数据。</div>

  <!-- 口径 -->
  <h3 class="section">数据口径与说明</h3>
  <div class="card">
    <ul class="notes">
      <li v-for="(n, i) in notes" :key="i">{{ n }}</li>
    </ul>
    <p class="small muted" v-if="meta.source">数据来源：{{ meta.source }}</p>
    <p class="small muted" v-if="meta.caveat">口径提示：{{ meta.caveat }}</p>
  </div>
</div>
</template>

<style scoped>
/* AIHOT 风格：单一青碧强调 + 中性灰，榜头浅底 + 左侧语义色条 */
.fund-view .page-head .desc{line-height:1.8}
.hint{font-size:11px;color:var(--muted);font-weight:400;margin-left:8px}
.flow-row{display:grid;grid-template-columns:108px minmax(0,1fr) 96px;gap:12px;align-items:center;margin:9px 0;font-size:12.5px}
.flow-cat{color:var(--accent);font-weight:700}
.flow-track{height:14px;background:var(--bg-sunk);border-radius:var(--radius-mark);position:relative;overflow:hidden}
.flow-bar{position:absolute;left:0;top:0;bottom:0;border-radius:var(--radius-mark)}
.flow-bar.up{background:var(--up)}
.flow-bar.down{background:var(--down)}
.flow-amt{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
.flow-desc{grid-column:2/4;font-size:11px;color:var(--muted);margin-top:-4px}

.board{overflow:hidden;border:1px solid var(--line);border-radius:var(--radius-card);background:var(--card)}
.board-hd{padding:10px 14px;font-size:13px;font-weight:700;color:var(--ink);display:flex;justify-content:space-between;gap:8px;background:var(--bg-sunk);border-bottom:1px solid var(--line)}
.board.add .board-hd{border-left:3px solid var(--up)}
.board.reduce .board-hd{border-left:3px solid var(--down)}
.board-hd span:last-child{font-size:11px;font-weight:400;color:var(--muted)}
.board .table-wrap{border:0;border-radius:0}
.board table{font-size:11.5px}

.sector-grid{gap:12px}
.sector-card{padding:0;display:flex;flex-direction:column}
.sector-hd{padding:13px 16px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.sector-hd h4{margin:0 0 2px;font-size:17px;color:var(--accent)}
.act{display:inline-block;padding:3px 10px;border-radius:999px;font-size:10.5px;font-weight:700;color:var(--on-solid);white-space:nowrap}
.act.add{background:var(--up)}
.act.cut{background:var(--down)}
.act.hold{background:var(--bg-sunk);border:1px solid var(--line-soft);color:var(--muted)}
.sector-body{padding:14px 16px;display:flex;flex-direction:column;gap:9px;flex:1}
.adv-title{font-size:13.5px;font-weight:700;color:var(--ink);line-height:1.5}
.adv-reason{font-size:12px;color:var(--muted);line-height:1.8;margin:0}
.flowsig,.trigger{background:var(--bg-sunk);border-radius:var(--radius-control);padding:8px 11px;font-size:11.5px;color:var(--ink-2);line-height:1.75}
.flowsig .lbl,.trigger .lbl{display:block;font-size:10px;letter-spacing:.08em;color:var(--accent);font-weight:700;margin-bottom:3px}
.notes{margin:0;padding-left:20px;font-size:12px;color:var(--muted);line-height:1.9}
.notes li{margin:5px 0}
@media(max-width:1100px){.sector-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
@media(max-width:820px){.sector-grid{grid-template-columns:minmax(0,1fr)}.flow-row{grid-template-columns:88px minmax(0,1fr) 78px;gap:8px}}
</style>
