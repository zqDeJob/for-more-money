<script setup>
/* 信源河：移植自 AIHOT 开源项目的 SignalRiver 组件（MIT License, Copyright (c) AIHOT contributors），
 * 依许可原文复制并按本项目数据与主题适配：每条线是一个信源；线汇成一束束（同一件事的多篇报道），
 * 经过精选的闸门只有少数几束通过，通过后变青碧色汇入右侧的日报纸；光点沿线流动，多数停在闸门，
 * 到达纸面的每个光点会切换「最近精选」。主题感知，离屏暂停；reduced-motion 画静止帧。 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({ news: { type: Object, default: null } })

const wrap = ref(null)
const canvas = ref(null)
const tipEl = ref(null)
const tip = ref({ show: false, title: '', sub: '', x: 0, y: 0 })
const latestIndex = ref(0)

/* ===== AIHOT canvas.ts 的调色与缓动工具（MIT） ===== */
const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u))
const easeInOut = (u) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2

function readPalette() {
  const probe = document.createElement('canvas')
  probe.width = probe.height = 1
  const ctx = probe.getContext('2d', { willReadFrequently: true })
  const root = getComputedStyle(document.documentElement)
  const token = (name) => root.getPropertyValue(name).trim()
  const paint = (...layers) => {
    ctx.clearRect(0, 0, 1, 1)
    for (const css of layers) {
      if (!css) continue
      ctx.fillStyle = css
      ctx.fillRect(0, 0, 1, 1)
    }
    const d = ctx.getImageData(0, 0, 1, 1).data
    return [d[0], d[1], d[2]]
  }
  const bg = paint('#faf9f6', token('--paper'))
  return {
    ink: paint('#202a30', token('--ink')),
    accent: paint('#176b75', token('--accent')),
    line: paint('#fff', token('--card'), token('--line-strong')),
    surface: paint('#fff', token('--card')),
    bg,
    dark: document.documentElement.dataset.theme === 'dark' || bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11 < 110,
  }
}

/* ===== AIHOT motion.ts 的种子随机（MIT） ===== */
function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ===== 阶段边界（宽度比例）：采集 | 归并 | 精选 | 成刊 ===== */
const STAGES = [0, 0.25, 0.5, 0.75, 1]
const STEP = 3
const FLASH_MS = 900
const INTRO_MS = 1800

function tierKey(t) { return t === 'T1_5' ? 'T1.5' : t }
function passed(i) {
  const th = (props.news && props.news.thresholds && props.news.thresholds[tierKey(i.tier)]) || 76
  return (Number(i.scoreA || 0) + Number(i.scoreB || 0)) >= 2 * th
}
const latest = computed(() => {
  const items = (props.news && props.news.items) || []
  return items.filter(passed).slice(0, 8)
})
const latestItem = computed(() => latest.value.length ? latest.value[latestIndex.value % latest.value.length] : null)
const latestSourceName = computed(() => {
  const it = latestItem.value
  if (!it) return ''
  const src = ((props.news && props.news.sources) || []).find(s => s.id === it.sourceId)
  return src ? src.name : (it.sourceId || '')
})
function rotateLatest() { latestIndex.value = (latestIndex.value + 1) % Math.max(1, latest.value.length) }

let L = null
let col = readPalette()
let dpr = 1
let pulses = []
let passing = []
let spawnDebt = 0
let flashAt = -Infinity
let hover = null
let frame = 0
let last = 0
let introAt = 0
let visible = true
let disposed = false
let layer = null, lctx = null, ctx = null
let resizeObserver = null, intersectionObserver = null
let rotateTimer = 0

function layout(w, h, sources) {
  const rand = seededRandom(20260928 + sources.length)
  const n = Math.max(40, Math.min(160, Math.round(w / 7.5)))
  const B = w >= 900 ? 9 : w >= 560 ? 7 : 5
  const K = B >= 9 ? 3 : 2
  const kept = new Set(Array.from({ length: K }, (_, k) => Math.round(((k + 0.5) * B) / K - 0.5)))
  const pad = Math.max(14, h * 0.07)
  const x1 = w * STAGES[1]
  const x2 = w * STAGES[2]
  const gate = w * 0.625
  const xo = w * 0.8
  // 纸面略高于中部；「最近精选」由模板放在它下方（42% + 42px）。
  const out = h * 0.42
  const pw = Math.max(26, Math.min(46, w * 0.042))
  const ph = pw * 1.32
  const paper = { x: w * 0.875 - pw / 2, y: out - ph / 2, w: pw, h: ph }

  // 几个大事件带更多小事件；每束至少两条报道。
  const weights = Array.from({ length: B }, () => 0.45 + rand() ** 1.6 * 1.9)
  const total = weights.reduce((a, b) => a + b, 0)
  const sizes = weights.map((x) => Math.max(2, Math.round((x / total) * n)))
  let diff = n - sizes.reduce((a, b) => a + b, 0)
  for (let i = 0; diff !== 0; i = (i + 1) % B) {
    if (diff > 0) { sizes[i]++; diff-- } else if (sizes[i] > 2) { sizes[i]--; diff++ }
  }
  const spacing = Math.max(0.8, Math.min(1.6, (h * 0.075) / Math.max(...sizes)))
  const bundles = sizes.map((size, j) => ({ y: h * 0.14 + ((j + 0.5) / B) * h * 0.72, n: size, kept: kept.has(j), half: (size * spacing) / 2 }))

  const cols = Math.ceil(w / STEP) + 1
  const strands = []
  let i = 0
  sizes.forEach((size, j) => {
    const b = bundles[j]
    const mean = pad + ((i + size / 2) / n) * (h - 2 * pad)
    for (let r = 0; r < size; r++, i++) {
      const y0 = pad + ((i + 0.5) / n) * (h - 2 * pad) + (rand() - 0.5) * ((h - 2 * pad) / n) * 0.8
      const amp = 2 + rand() * 5
      const freq = (Math.PI * 2) / (70 + rand() * 140)
      const phase = rand() * Math.PI * 2
      const off = (r - (size - 1) / 2) * spacing
      const yA = y0 + (mean - y0) * 0.25 + amp * 0.4 * Math.sin(freq * x1 + phase)
      const ys = new Float32Array(cols)
      for (let c = 0; c < cols; c++) {
        const x = c * STEP
        if (x <= x1) {
          const u = x / x1
          ys[c] = y0 + (mean - y0) * 0.25 * smooth(u) + amp * (1 - 0.6 * u) * Math.sin(freq * x + phase)
        } else if (x <= x2) ys[c] = yA + (b.y + off - yA) * smooth((x - x1) / (x2 - x1))
        else if (!b.kept || x <= gate) ys[c] = b.y + off
        else if (x <= xo) ys[c] = b.y + off + (out + off * 0.5 - b.y - off) * smooth((x - gate) / (xo - gate))
        else ys[c] = out + off * 0.5
      }
      const source = sources.length > 0 ? sources[i % sources.length] : null
      strands.push({ ys, end: b.kept ? paper.x : gate + w * 0.045, bundle: j, pass: b.kept && !!(source && !source.heatOnly), source })
    }
  })
  return { w, h, strands, bundles, x1, x2, gate, xo, out, paper }
}

function trace(g, s, from, to) {
  const a = Math.max(0, Math.floor(from / STEP))
  const b = Math.min(s.ys.length - 1, Math.ceil(to / STEP))
  g.beginPath()
  g.moveTo(Math.max(from, 0), s.ys[a])
  for (let c = a + 1; c <= b; c++) g.lineTo(Math.min(c * STEP, to), s.ys[c])
}

function paintPaper(g, Lc, c, glow) {
  const p = Lc.paper
  g.save()
  if (glow > 0) {
    g.shadowColor = rgba(c.accent, 0.55 * glow)
    g.shadowBlur = 18 * glow
  }
  g.beginPath()
  if (g.roundRect) g.roundRect(p.x, p.y, p.w, p.h, 5)
  else g.rect(p.x, p.y, p.w, p.h)
  g.fillStyle = rgba(c.surface, 1)
  g.fill()
  g.shadowBlur = 0
  g.lineWidth = 1
  g.strokeStyle = glow > 0 ? rgba(c.accent, 0.35 + 0.65 * glow) : rgba(c.line, 1)
  g.stroke()
  g.restore()
  const ix = p.x + p.w * 0.17
  const iw = p.w * 0.66
  g.fillStyle = rgba(c.accent, 1)
  g.fillRect(ix, p.y + p.h * 0.13, iw * 0.42, Math.max(2, p.w * 0.06))
  g.fillStyle = glow > 0 ? rgba(c.accent, 0.5 + 0.5 * glow) : rgba(c.ink, 0.82)
  g.fillRect(ix, p.y + p.h * 0.29, iw * 0.9, Math.max(2, p.w * 0.075))
  g.fillStyle = rgba(c.ink, c.dark ? 0.4 : 0.26)
  for (let r = 0; r < 4; r++) {
    const yy = p.y + p.h * (0.47 + r * 0.12)
    g.fillRect(ix, yy, iw * 0.45, 1)
    g.fillRect(ix + iw * 0.55, yy, iw * 0.45, 1)
  }
}

function paintStatic(g, Lc, c) {
  const base = c.dark ? 0.2 : 0.13
  g.clearRect(0, 0, Lc.w, Lc.h)
  g.lineWidth = 1
  g.lineJoin = 'round'
  for (const s of Lc.strands) {
    const kept = Lc.bundles[s.bundle].kept
    trace(g, s, 0, Math.min(s.end, Lc.gate))
    g.strokeStyle = rgba(c.ink, base)
    g.stroke()
    trace(g, s, Lc.gate, s.end)
    if (kept) g.strokeStyle = rgba(c.accent, c.dark ? 0.6 : 0.45)
    else {
      const grad = g.createLinearGradient(Lc.gate, 0, s.end, 0)
      grad.addColorStop(0, rgba(c.ink, base))
      grad.addColorStop(1, rgba(c.ink, 0))
      g.strokeStyle = grad
    }
    g.stroke()
  }
  // 汇入纸面的主干线。
  g.beginPath()
  g.moveTo(Lc.xo, Lc.out)
  g.lineTo(Lc.paper.x, Lc.out)
  g.lineWidth = 1.6
  g.strokeStyle = rgba(c.accent, 0.95)
  g.stroke()

  // 闸门：横跨河面的一条发丝线，只在被保留的束通过处开口。
  const top = Lc.h * 0.05
  const bottom = Lc.h * 0.95
  const gaps = Lc.bundles.filter((b) => b.kept).map((b) => [b.y - b.half - 7, b.y + b.half + 7])
  g.lineWidth = 1
  g.strokeStyle = rgba(c.line, 1)
  g.beginPath()
  let y = top
  for (const [a, b] of gaps) {
    g.moveTo(Lc.gate, y)
    g.lineTo(Lc.gate, a)
    y = b
  }
  g.moveTo(Lc.gate, y)
  g.lineTo(Lc.gate, bottom)
  g.stroke()
  for (const [a, b] of gaps) {
    for (const yy of [a, b]) {
      g.beginPath()
      g.moveTo(Lc.gate - 4, yy)
      g.lineTo(Lc.gate + 4, yy)
      g.stroke()
    }
  }

  paintPaper(g, Lc, c, 0)

  // 线从左缘之外流入。
  g.save()
  g.globalCompositeOperation = 'destination-out'
  const fade = g.createLinearGradient(0, 0, Math.min(64, Lc.w * 0.06), 0)
  fade.addColorStop(0, 'rgba(0,0,0,1)')
  fade.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = fade
  g.fillRect(0, 0, Math.min(64, Lc.w * 0.06), Lc.h)
  g.restore()
}

function build() {
  if (!wrap.value || !canvas.value) return
  const w = wrap.value.clientWidth
  const h = wrap.value.clientHeight
  if (w < 10 || h < 10) return
  dpr = Math.min(2, window.devicePixelRatio || 1)
  if (!layer) { layer = document.createElement('canvas'); lctx = layer.getContext('2d') }
  for (const c of [canvas.value, layer]) {
    c.width = Math.round(w * dpr)
    c.height = Math.round(h * dpr)
  }
  ctx = canvas.value.getContext('2d')
  const sources = ((props.news && props.news.sources) || []).map((s) => ({ name: s.name, kind: s.kind, heatOnly: false }))
  L = layout(w, h, sources)
  passing = L.strands.flatMap((s, i) => (s.pass ? [i] : []))
  pulses = []
  lctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  paintStatic(lctx, L, col)
}

function draw(now) {
  if (!L || !ctx) return
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.value.width, canvas.value.height)
  const reveal = introAt === 0 ? 0 : easeInOut((now - introAt) / INTRO_MS)
  if (reveal < 1) {
    // 河从左往右铺开：在一条软边后面自左向右揭开。
    const edge = (L.w + 80) * reveal
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, Math.max(0, edge) * dpr, canvas.value.height)
    ctx.clip()
    ctx.drawImage(layer, 0, 0)
    ctx.restore()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const soft = ctx.createLinearGradient(edge - 80, 0, edge, 0)
    soft.addColorStop(0, rgba(col.bg, 0))
    soft.addColorStop(1, rgba(col.bg, 1))
    ctx.fillStyle = soft
    ctx.fillRect(edge - 80, 0, 80, L.h)
    return
  }
  ctx.drawImage(layer, 0, 0)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  if (hover && (hover.s !== null || hover.bundle !== null)) {
    const lit = hover.bundle !== null ? L.strands.filter((s) => s.bundle === hover.bundle) : [L.strands[hover.s]]
    ctx.lineWidth = lit.length > 1 ? 1 : 1.5
    for (const s of lit) {
      if (!s) continue
      const kept = L.bundles[s.bundle].kept
      trace(ctx, s, 0, Math.min(s.end, L.gate))
      ctx.strokeStyle = rgba(col.ink, lit.length > 1 ? 0.45 : 0.9)
      ctx.stroke()
      trace(ctx, s, L.gate, s.end)
      ctx.strokeStyle = kept ? rgba(col.accent, 0.95) : rgba(col.ink, lit.length > 1 ? 0.3 : 0.6)
      ctx.stroke()
    }
  }

  const trail = Math.max(24, Math.min(56, L.w * 0.04))
  ctx.lineWidth = 1.8
  for (const p of pulses) {
    const s = L.strands[p.s]
    const head = Math.min(p.x, s.end)
    if (head <= 0) continue
    const tail = Math.max(0, head - trail)
    let c = col.ink
    let a = col.dark ? 0.85 : 0.7
    if (head >= L.gate) {
      if (s.pass) { c = col.accent; a = 1 }
      else a *= Math.max(0, 1 - (head - L.gate) / (s.end - L.gate))
    }
    if (a <= 0.01) continue
    const g = ctx.createLinearGradient(tail, 0, head, 0)
    g.addColorStop(0, rgba(c, 0))
    g.addColorStop(1, rgba(c, a))
    trace(ctx, s, tail, head)
    ctx.strokeStyle = g
    ctx.stroke()
  }

  const f = (now - flashAt) / FLASH_MS
  if (f >= 0 && f < 1) paintPaper(ctx, L, col, 1 - f)
}

const still = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function tick(now) {
  frame = 0
  if (disposed || !L) return
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0)
  last = now
  if (!introAt) introAt = now
  if (now - introAt < INTRO_MS * 0.8) {
    draw(now)
    schedule()
    return
  }
  spawnDebt += dt * (L.w >= 900 ? 7 : 4.5)
  while (spawnDebt >= 1 && pulses.length < 80) {
    spawnDebt -= 1
    const s = passing.length > 0 && Math.random() < 0.11 ? passing[Math.floor(Math.random() * passing.length)] : Math.floor(Math.random() * L.strands.length)
    pulses.push({ s, x: -Math.random() * 30, v: L.w * (0.12 + Math.random() * 0.06) })
  }
  const keptP = []
  for (const p of pulses) {
    p.x += p.v * dt
    const s = L.strands[p.s]
    if (p.x < s.end) keptP.push(p)
    else if (s.pass) { flashAt = now; rotateLatest() }
  }
  pulses = keptP
  draw(now)
  schedule()
}

function schedule() {
  if (!frame && !still() && visible && !document.hidden && !disposed) frame = requestAnimationFrame(tick)
}

function place(x, y, title, note) {
  const el = tipEl.value
  if (!el) return
  tip.value.title = title
  tip.value.sub = note
  tip.value.show = true
  const w = el.offsetWidth
  const left = Math.min(Math.max(8, x + 14), wrap.value.clientWidth - w - 8)
  const top = Math.max(8, y + 16)
  tip.value.x = left
  tip.value.y = top
}

function onPoint(pt) {
  if (!pt || !L) {
    hover = null
    tip.value.show = false
    redraw()
    return
  }
  const { x, y } = pt
  const p = L.paper
  if (x >= p.x - 8 && x <= p.x + p.w + 8 && y >= p.y - 8 && y <= p.y + p.h + 8) {
    hover = { s: null, bundle: null, paper: true }
    place(x, y, 'AI 日报', '三段式决策日报')
    redraw()
    return
  }
  const c = Math.round(x / STEP)
  let best = -1
  let dist = 7
  L.strands.forEach((s, i) => {
    if (x > s.end + 2) return
    const d = Math.abs(s.ys[Math.min(c, s.ys.length - 1)] - y)
    if (d < dist) { dist = d; best = i }
  })
  if (best < 0) {
    hover = null
    tip.value.show = false
    redraw()
    return
  }
  const s = L.strands[best]
  const b = L.bundles[s.bundle]
  if (x < L.x2) {
    hover = { s: best, bundle: null, paper: false }
    place(x, y, s.source ? s.source.name : '一个信源', s.source ? s.source.kind : '')
  } else {
    hover = { s: null, bundle: s.bundle, paper: false }
    if (x < L.gate) place(x, y, '同一件事', b.n + ' 个来源的报道合成一条')
    else if (b.kept) place(x, y, '进了精选', '有信息量，分数也够')
    else place(x, y, '没进精选', '信息不够、重复或只是营销')
  }
  redraw()
}

function onMove(e) {
  if (!wrap.value) return
  const r = wrap.value.getBoundingClientRect()
  onPoint({ x: e.clientX - r.left, y: e.clientY - r.top })
}
function onLeave() {
  hover = null
  tip.value.show = false
  redraw()
}

function redraw() {
  if (still() || !frame) draw(performance.now())
}

function recolour() {
  col = readPalette()
  if (L) paintStatic(lctx, L, col)
  redraw()
}

onMounted(() => {
  col = readPalette()
  window.addEventListener('fmm-theme-change', recolour)
  const box = wrap.value.getBoundingClientRect()
  visible = box.bottom > 0 && box.top < window.innerHeight
  build()
  draw(performance.now())
  schedule()
  resizeObserver = new ResizeObserver(() => { build(); redraw() })
  resizeObserver.observe(wrap.value)
  intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = !!entry && entry.isIntersecting
    last = 0
    schedule()
  })
  intersectionObserver.observe(wrap.value)
  rotateTimer = window.setInterval(rotateLatest, 2800)
  document.addEventListener('visibilitychange', schedule)
})

onBeforeUnmount(() => {
  disposed = true
  window.removeEventListener('fmm-theme-change', recolour)
  document.removeEventListener('visibilitychange', schedule)
  if (frame) cancelAnimationFrame(frame)
  if (rotateTimer) clearInterval(rotateTimer)
  if (resizeObserver) resizeObserver.disconnect()
  if (intersectionObserver) intersectionObserver.disconnect()
})
</script>

<template>
<div>
  <div ref="wrap" class="river" @pointermove="onMove" @pointerleave="onLeave">
    <canvas ref="canvas" aria-hidden="true"></canvas>
    <a v-if="latestItem" :href="latestItem.url" target="_blank" rel="noopener" class="latest">
      <span class="kicker">最近精选</span>
      <strong>{{ latestItem.title }}</strong>
      <span class="muted">{{ latestSourceName }}</span>
    </a>
    <div v-show="tip.show" ref="tipEl" class="tip" :style="{ transform: 'translate(' + tip.x + 'px,' + tip.y + 'px)' }">
      <div class="tip-title">{{ tip.title }}</div>
      <div class="tip-sub">{{ tip.sub }}</div>
    </div>
  </div>
  <p class="caption">每条线是一个信源；线汇成一束束，代表同一件事的多篇报道；经过精选的闸门，只有少数几束通过，汇入 AI 日报。</p>
</div>
</template>

<style scoped>
.river{position:relative;height:300px;cursor:crosshair}
.river canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.tip{position:absolute;left:0;top:0;z-index:2;pointer-events:none;max-width:240px;background:var(--card);border:1px solid var(--line);border-radius:var(--radius-control);padding:6px 10px;box-shadow:0 4px 14px rgba(32,42,48,.10)}
.tip-title{font-size:12.5px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tip-sub{font-size:11px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.latest{position:absolute;left:75%;top:calc(42% + 42px);width:25%;z-index:2;padding-left:24px;display:block;text-decoration:none}
.latest .kicker{display:block;font-size:10.5px;letter-spacing:.2em;color:var(--accent);font-weight:600}
.latest strong{display:block;font-size:14.5px;font-weight:600;color:var(--ink);line-height:1.55;margin:6px 0 4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:3.1em}
.latest:hover strong{color:var(--accent)}
.latest .muted{display:block;font-size:11px;color:var(--muted)}
.caption{font-size:11.5px;color:var(--muted);margin:8px 2px 0}
@media(min-width:1024px){.river{height:360px}}
@media(min-width:1536px){.river{height:420px}}
@media(max-width:899px){.latest{display:none}}
</style>
