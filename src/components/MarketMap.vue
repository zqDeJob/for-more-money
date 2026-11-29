<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const meta = computed(() => props.data.meta || {})
const indices = computed(() => props.data.indices || [])
const breadth = computed(() => props.data.breadth || {})
const groups = computed(() => props.data.groups || [])

const groupKey = ref('industry')
const density = ref(80)
const densityOpts = [
  { v: 40, label: '前 40' },
  { v: 80, label: '前 80' },
  { v: 0, label: '全部' }
]
const group = computed(() => groups.value.find((g) => g.key === groupKey.value) || groups.value[0] || null)
const shown = computed(() => {
  const items = (group.value && group.value.items) || []
  return density.value ? items.slice(0, density.value) : items
})
const excludedText = computed(() => {
  const e = group.value && group.value.excluded
  if (!e) return ''
  const parts = []
  if (e.stale) parts.push(`${e.stale} 个非当日截面`)
  if (e.noAmount) parts.push(`${e.noAmount} 个无成交额`)
  return parts.length ? ` · 未纳入 ${parts.join('、')}` : ''
})

const total = computed(() => breadth.value.total || { up: 0, flat: 0, down: 0 })
const totalAll = computed(() => (total.value.up || 0) + (total.value.flat || 0) + (total.value.down || 0))
const upRatio = computed(() => totalAll.value ? ((total.value.up / totalAll.value) * 100).toFixed(1) : '0.0')
function widthOf(n) { return totalAll.value ? (n / totalAll.value * 100).toFixed(3) + '%' : '0%' }
function miniWidth(n, row) {
  const all = (row.up || 0) + (row.flat || 0) + (row.down || 0)
  return all ? (n / all * 100).toFixed(2) + '%' : '0%'
}

// —— 容器尺寸：ResizeObserver 按实际宽度重算 treemap ——
const wrapRef = ref(null)
const size = ref({ w: 900, h: 440 })
let ro = null
let onResize = null
onMounted(() => {
  const measure = () => {
    const w = Math.max(280, wrapRef.value ? wrapRef.value.clientWidth : 900)
    size.value = { w, h: w < 680 ? 360 : 440 }
  }
  measure()
  if (typeof ResizeObserver !== 'undefined' && wrapRef.value) {
    ro = new ResizeObserver(measure)
    ro.observe(wrapRef.value)
  } else {
    onResize = measure
    window.addEventListener('resize', onResize)
  }
})
onBeforeUnmount(() => {
  if (ro) ro.disconnect()
  if (onResize) window.removeEventListener('resize', onResize)
})

// —— Squarified Treemap（Bruls / Huizing / van Wijk）——
function worst(row, short) {
  if (!row.length || short <= 0) return Infinity
  let sum = 0, max = -Infinity, min = Infinity
  for (const r of row) {
    sum += r.area
    if (r.area > max) max = r.area
    if (r.area < min) min = r.area
  }
  if (min <= 0 || sum <= 0) return Infinity
  const s2 = short * short
  return Math.max((s2 * max) / (sum * sum), (sum * sum) / (s2 * min))
}
function squarify(items, W, H) {
  const out = []
  const sum = items.reduce((s, x) => s + x.value, 0)
  if (sum <= 0 || W <= 0 || H <= 0) return out
  const scale = (W * H) / sum
  let rest = items.map((x) => ({ ...x, area: x.value * scale }))
  let rect = { x: 0, y: 0, w: W, h: H }
  let guard = 0
  while (rest.length && guard++ < 3000) {
    const short = Math.min(rect.w, rect.h)
    if (short <= 0.5) break
    const row = []
    let best = Infinity
    while (rest.length) {
      const ratio = worst([...row, rest[0]], short)
      if (ratio <= best) { row.push(rest.shift()); best = ratio }
      else break
    }
    if (!row.length) row.push(rest.shift())
    const rowArea = row.reduce((s, x) => s + x.area, 0)
    if (rect.w >= rect.h) {
      const rw = Math.min(rect.w, rowArea / Math.max(rect.h, 1))
      let cy = rect.y
      for (let i = 0; i < row.length; i++) {
        const hh = i === row.length - 1 ? (rect.y + rect.h - cy) : row[i].area / Math.max(rw, 1e-6)
        out.push({ x: rect.x, y: cy, w: rw, h: Math.max(0, hh), item: row[i] })
        cy += hh
      }
      rect = { x: rect.x + rw, y: rect.y, w: Math.max(0, rect.w - rw), h: rect.h }
    } else {
      const rh = Math.min(rect.h, rowArea / Math.max(rect.w, 1))
      let cx = rect.x
      for (let i = 0; i < row.length; i++) {
        const ww = i === row.length - 1 ? (rect.x + rect.w - cx) : row[i].area / Math.max(rh, 1e-6)
        out.push({ x: cx, y: rect.y, w: Math.max(0, ww), h: rh, item: row[i] })
        cx += ww
      }
      rect = { x: rect.x, y: rect.y + rh, w: rect.w, h: Math.max(0, rect.h - rh) }
    }
  }
  return out
}
function colorOf(p) {
  if (p > 0) {
    const lv = p >= 12 ? 4 : p >= 8 ? 3 : p >= 4 ? 2 : 1
    return { bg: `var(--map-up-${lv})`, ink: lv <= 2 ? 'var(--map-ink-soft)' : 'var(--map-ink-solid)' }
  }
  if (p < 0) {
    const a = Math.abs(p)
    const lv = a >= 12 ? 4 : a >= 8 ? 3 : a >= 4 ? 2 : 1
    return { bg: `var(--map-down-${lv})`, ink: lv <= 2 ? 'var(--map-ink-soft)' : 'var(--map-ink-solid)' }
  }
  return { bg: 'var(--map-flat)', ink: 'var(--map-ink-soft)' }
}
const tiles = computed(() => {
  if (!shown.value.length) return []
  return squarify(shown.value.map((x) => ({ ...x, value: Math.max(0.01, x.amountYi) })), size.value.w, size.value.h)
    .map((t) => {
      const c = colorOf(t.item.pctNum)
      return {
        ...t,
        ...c,
        fontSize: Math.max(9, Math.min(13, Math.min(t.w, t.h) / 5.2)),
        showName: t.w >= 42 && t.h >= 26,
        showPct: t.w >= 58 && t.h >= 40,
        showAmt: t.w >= 96 && t.h >= 62
      }
    })
})
function tileStyle(t) {
  return {
    left: t.x.toFixed(1) + 'px', top: t.y.toFixed(1) + 'px',
    width: Math.max(0, t.w).toFixed(1) + 'px', height: Math.max(0, t.h).toFixed(1) + 'px',
    background: t.bg, color: t.ink, fontSize: t.fontSize.toFixed(1) + 'px'
  }
}
function sectorUrl(code) { return 'https://stocklibs.com/cn/sector/' + code }

// —— 悬停浮层 ——
const hovered = ref(null)
const tipPos = ref({ x: 0, y: 0 })
function onMove(e, item) {
  if (!wrapRef.value) return
  const r = wrapRef.value.getBoundingClientRect()
  let x = e.clientX - r.left + 14
  let y = e.clientY - r.top + 14
  if (x + 196 > r.width) x = e.clientX - r.left - 206
  if (y + 104 > r.height) y = e.clientY - r.top - 112
  tipPos.value = { x: Math.max(4, x), y: Math.max(4, y) }
  hovered.value = item
}
function onLeave() { hovered.value = null }

const legend = [
  { label: '≥12%', bg: 'var(--map-up-4)' },
  { label: '8–12%', bg: 'var(--map-up-3)' },
  { label: '4–8%', bg: 'var(--map-up-2)' },
  { label: '0–4%', bg: 'var(--map-up-1)' },
  { label: '平', bg: 'var(--map-flat)' },
  { label: '0–4%', bg: 'var(--map-down-1)' },
  { label: '4–8%', bg: 'var(--map-down-2)' },
  { label: '8–12%', bg: 'var(--map-down-3)' },
  { label: '≥12%', bg: 'var(--map-down-4)' }
]
</script>

<template>
<div class="map-view">
  <div class="map-lead card">
    <b>大盘云图</b> · 一眼看清全场涨跌：每个矩形是一个板块，<strong>面积 = 成交额</strong>，<strong>颜色 = 涨跌幅</strong>（红涨绿跌，深浅代表幅度）。
    数据来自 <a :href="meta.homeUrl" target="_blank" rel="noopener">stocklibs.com/cn ↗</a> 与
    <a :href="meta.sectorsUrl" target="_blank" rel="noopener">/cn/sectors ↗</a> 的
    <strong>{{ meta.marketDate }}</strong> 收盘截面（抓取于 {{ meta.fetchedAt }}）；这是离线抓取快照，非实时行情，不构成投资建议。
  </div>

  <!-- 指数概览 -->
  <h3 class="section">指数概览</h3>
  <div class="idx-strip">
    <a v-for="i in indices" :key="i.code" class="idx-chip card" :href="i.url" target="_blank" rel="noopener">
      <span class="idx-n">{{ i.name }}<small>{{ i.code }}</small></span>
      <b class="idx-v">{{ i.value }}</b>
      <span class="idx-p" :class="i.cls">{{ i.pct }}<small v-if="i.change !== '—'">{{ i.change }}</small></span>
    </a>
  </div>

  <!-- 市场宽度 -->
  <h3 class="section">市场宽度 · 涨跌分布</h3>
  <div class="card breadth">
    <div class="bd-head">
      <b>全市场 {{ totalAll }} 只</b>
      <span class="small muted">
        <b class="up">上涨 {{ total.up }}</b> · 平盘 {{ total.flat }} ·
        <b class="down">下跌 {{ total.down }}</b> · 上涨占比 {{ upRatio }}%
      </span>
    </div>
    <div class="bd-stack" role="img" :aria-label="`上涨 ${total.up}、平盘 ${total.flat}、下跌 ${total.down}`">
      <i class="s-up" :style="{ width: widthOf(total.up) }"></i>
      <i class="s-flat" :style="{ width: widthOf(total.flat) }"></i>
      <i class="s-down" :style="{ width: widthOf(total.down) }"></i>
    </div>
    <div class="bd-markets">
      <div v-for="m in (breadth.markets || [])" :key="m.name" class="bd-m" :class="{ all: m.isAll }">
        <span class="bd-mn">{{ m.name }}</span>
        <span class="bd-mini">
          <i class="s-up" :style="{ width: miniWidth(m.up, m) }"></i>
          <i class="s-flat" :style="{ width: miniWidth(m.flat, m) }"></i>
          <i class="s-down" :style="{ width: miniWidth(m.down, m) }"></i>
        </span>
        <span class="bd-mv small"><b class="up">{{ m.up }}</b> / {{ m.flat }} / <b class="down">{{ m.down }}</b></span>
      </div>
    </div>
  </div>

  <!-- 云图 -->
  <h3 class="section">板块云图</h3>
  <div class="map-bar">
    <nav class="map-kinds" aria-label="板块分类">
      <button v-for="g in groups" :key="g.key" class="map-pill" :class="{ on: groupKey === g.key }"
        @click="groupKey = g.key; hovered = null">{{ g.name }} <small>{{ g.included }}</small></button>
    </nav>
    <nav class="map-dens" aria-label="显示密度">
      <span class="small muted">显示</span>
      <button v-for="o in densityOpts" :key="o.v" class="map-pill sm" :class="{ on: density === o.v }"
        @click="density = o.v; hovered = null">{{ o.label }}</button>
    </nav>
  </div>
  <p class="small muted map-note">
    {{ group && group.name }} · 站点共 {{ group && group.total }} 个板块，纳入 {{ group && group.included }} 个{{ excludedText }} ·
    当前显示 {{ shown.length }} 个 · 按成交额降序 · 点击矩形查看板块原文
  </p>

  <div v-if="!tiles.length" class="empty">暂无板块快照数据。</div>
  <div v-else ref="wrapRef" class="map-canvas" :style="{ height: size.h + 'px' }" @mouseleave="onLeave">
    <a v-for="t in tiles" :key="t.item.code" class="map-tile" :style="tileStyle(t)"
      :href="sectorUrl(t.item.code)" target="_blank" rel="noopener"
      :title="`${t.item.name} ${t.item.pct} · 成交额 ${t.item.amountYi} 亿 · ${t.item.members} 只成分股`"
      @mousemove="onMove($event, t.item)" @mouseleave="onLeave">
      <span v-if="t.showName" class="mt-name">{{ t.item.name }}</span>
      <span v-if="t.showPct" class="mt-pct">{{ t.item.pct }}</span>
      <span v-if="t.showAmt" class="mt-amt">{{ t.item.amountYi }} 亿</span>
    </a>
    <div v-if="hovered" class="map-tip" :style="{ left: tipPos.x + 'px', top: tipPos.y + 'px' }">
      <b>{{ hovered.name }}</b>
      <span :class="hovered.cls">{{ hovered.pct }}</span>
      <span>成交额 {{ hovered.amountYi }} 亿 · {{ hovered.members }} 只成分股</span>
      <span class="dim">成交额排名 #{{ hovered.rank }} · 点击查看原文 ↗</span>
    </div>
  </div>

  <div class="map-legend">
    <span class="small muted">涨跌幅</span>
    <span v-for="(l, i) in legend" :key="i" class="lg-item">
      <i :style="{ background: l.bg }"></i><small>{{ l.label }}</small>
    </span>
    <span class="small muted map-legend-note">矩形面积 = 板块成交额；悬停看详情，点击跳原站。</span>
  </div>
</div>
</template>

<style scoped>
.map-lead{line-height:1.85;font-size:12.5px;color:var(--ink-2);margin-bottom:16px}
.map-lead b{color:var(--accent)}
.map-lead strong{color:var(--ink)}
.map-lead a{color:var(--accent);font-weight:700}

.idx-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
.idx-chip{display:flex;flex-direction:column;gap:3px;padding:11px 12px;text-decoration:none;min-width:0}
.idx-chip:hover{border-color:var(--accent)}
.idx-n{font-size:11.5px;color:var(--ink-2);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.idx-n small{display:block;font-size:9px;color:var(--muted);font-weight:400;letter-spacing:.04em}
.idx-v{font-size:15px;color:var(--ink);font-variant-numeric:tabular-nums}
.idx-p{font-size:11.5px;font-weight:700;font-variant-numeric:tabular-nums}
.idx-p small{display:block;font-size:9.5px;font-weight:400;opacity:.8}
.idx-p.up{color:var(--up)} .idx-p.down{color:var(--down)}
@media(max-width:1100px){.idx-strip{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:640px){.idx-strip{grid-template-columns:repeat(2,minmax(0,1fr))}}

.breadth{padding:15px 18px}
.bd-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:10px}
.bd-head>b{font-size:13px;color:var(--ink)}
.bd-stack{display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--bg-sunk)}
.bd-stack i,.bd-mini i{display:block;height:100%}
.s-up{background:var(--up)} .s-flat{background:var(--muted)} .s-down{background:var(--down)}
.bd-markets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 20px;margin-top:13px}
.bd-m{display:grid;grid-template-columns:56px minmax(0,1fr) auto;align-items:center;gap:9px}
.bd-m.all .bd-mn{color:var(--accent);font-weight:700}
.bd-mn{font-size:11px;color:var(--ink-2)}
.bd-mini{display:flex;height:6px;border-radius:4px;overflow:hidden;background:var(--bg-sunk)}
.bd-mv{font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--muted)}
@media(max-width:640px){.bd-markets{grid-template-columns:minmax(0,1fr)}}

.map-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:9px}
.map-kinds,.map-dens{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.map-pill{border:1px solid var(--line);background:var(--card);color:var(--ink-2);font:inherit;font-size:12px;padding:6px 14px;border-radius:999px;cursor:pointer}
.map-pill small{font-size:10px;color:var(--muted);margin-left:3px}
.map-pill:hover{border-color:var(--accent);color:var(--accent)}
.map-pill.on{background:var(--accent);border-color:var(--accent);color:var(--on-solid);font-weight:700}
.map-pill.on small{color:var(--on-solid);opacity:.85}
.map-pill.sm{padding:4px 10px;font-size:11px}
.map-note{margin:0 0 11px;line-height:1.8}

.map-canvas{position:relative;width:100%;overflow:hidden;border:1px solid var(--line);border-radius:var(--radius-card);background:var(--card)}
.map-tile{position:absolute;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;padding:3px;text-decoration:none;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);transition:filter .12s,box-shadow .12s}
.map-tile:hover{z-index:3;filter:brightness(1.1);box-shadow:inset 0 0 0 2px var(--on-solid),0 3px 12px rgba(0,0,0,.18)}
.mt-name{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;line-height:1.35}
.mt-pct{font-variant-numeric:tabular-nums;font-weight:700;line-height:1.3}
.mt-amt{font-size:.82em;opacity:.85;font-variant-numeric:tabular-nums;line-height:1.3}
.map-tip{position:absolute;z-index:8;pointer-events:none;min-width:186px;max-width:220px;display:flex;flex-direction:column;gap:3px;padding:10px 12px;background:var(--card);border:1px solid var(--line-strong);border-radius:var(--radius-control);box-shadow:0 8px 24px rgba(0,0,0,.18);font-size:11px;color:var(--ink-2);line-height:1.6}
.map-tip b{font-size:13px;color:var(--ink)}
.map-tip .up{color:var(--up);font-weight:700;font-size:13px}
.map-tip .down{color:var(--down);font-weight:700;font-size:13px}
.map-tip .dim{color:var(--muted);font-size:10px}

.map-legend{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:11px}
.lg-item{display:inline-flex;align-items:center;gap:4px}
.lg-item i{width:15px;height:15px;border-radius:3px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
.lg-item small{font-size:9.5px;color:var(--muted)}
.map-legend-note{margin-left:auto}
</style>
