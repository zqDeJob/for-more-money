<script setup>
import { computed, ref } from 'vue'

// 今日精选列表组件
const props = defineProps({ data: { type: Object, required: true } })
const emit = defineEmits(['select-event'])

const D = computed(() => props.data.news || {})
const thresholds = computed(() => D.value.thresholds || {})
const tiers = computed(() => D.value.tiers || {})
const categories = computed(() => D.value.categories || [])
const items = computed(() => D.value.items || [])
const clusters = computed(() => D.value.clusters || [])
const sources = computed(() => D.value.sources || [])

function total(x) { return (x.scoreA || 0) + (x.scoreB || 0) }
function threshold(x) { return 2 * (thresholds.value[x.tier] || 0) }
function passed(x) { return total(x) >= threshold(x) }
function avg(x) { return Math.floor(total(x) / 2) }
function tierCls(t) { return t === 'T1' ? 'tier-T1' : (t === 'T1.5' ? 'tier-T15' : 'tier-T2') }
function impactCls(v) { return v === '利好' ? 'good' : (v === '利空' ? 'bad' : 'flat') }
function catName(k) {
  const c = categories.value.find((x) => x.key === k)
  return c ? c.name : k
}
function srcName(id) {
  const s = sources.value.find((x) => x.id === id)
  return s ? s.name : id
}
function eventOf(x) { return x.clusterId ? clusters.value.find((c) => c.id === x.clusterId) : null }
const CODE_NAMES = {
  '600036': '招行', '601318': '平安', '600941': '移动', '601088': '神华',
  '600900': '长电', '600938': '海油', '000651': '格力', '000333': '美的'
}
function codeName(c) { return CODE_NAMES[c] || c }
function relatedText(arr) { return (arr || []).map(codeName).join('、') || '—' }

const selected = computed(() => items.value.filter(passed))
const curCat = ref('all')
const filters = computed(() => {
  const arr = [{ key: 'all', name: '全部', count: selected.value.length }]
  categories.value.forEach((c) => {
    arr.push({ key: c.key, name: c.name, count: selected.value.filter((x) => x.category === c.key).length })
  })
  return arr
})
const pickedList = computed(() => {
  const order = { holding: 0, macro: 1, flow: 2, global: 3 }
  return selected.value
    .filter((x) => curCat.value === 'all' || x.category === curCat.value)
    .slice()
    .sort((a, b) => (order[a.category] - order[b.category]) || (total(b) - total(a)))
})
</script>

<template>
<div class="featured-feed">
  <div class="tip">按双次独立评分筛出的今日精选：<strong>{{ selected.length }}</strong> 条过门槛（两分之和 ≥ 2 × 该信源分级门槛）；点分类筛选，评分依据全部公开可核对。</div>
  <div class="filters">
    <button v-for="f in filters" :key="f.key" :class="{ on: f.key === curCat }" @click="curCat = f.key">
      {{ f.name }} {{ f.count }}
    </button>
  </div>
  <div class="feed">
    <article v-for="x in pickedList" :key="x.id" class="item" :class="impactCls(x.impact)">
      <div class="meta">
        <span class="tier" :class="tierCls(x.tier)">{{ (tiers[x.tier] || {}).label || x.tier }}</span>
        <span class="cat">{{ catName(x.category) }}</span>
        <span class="impact" :class="impactCls(x.impact)">{{ x.impact }}</span>
        <span>{{ x.date }} {{ x.time }}</span>
        <span>{{ srcName(x.sourceId) }}</span>
        <span class="score">{{ x.scoreA }} + {{ x.scoreB }} = {{ total(x) }} ≥ {{ threshold(x) }}</span>
      </div>
      <h3><a :href="x.url" target="_blank" rel="noopener">{{ x.title }} ↗</a></h3>
      <div class="summary">{{ x.summary }}</div>
      <div class="detail">{{ x.detail }}</div>
      <div class="bottom">
        <span v-if="(x.related || []).length" class="chip">关联：{{ relatedText(x.related) }}</span>
        <span v-if="eventOf(x)" class="chip evt" @click="emit('select-event', x.clusterId)">事件：{{ eventOf(x).title }} ↗</span>
        <span>均分 {{ avg(x) }}</span>
        <span>{{ x.freshness === 'new' ? '新' : '跟进' }}</span>
      </div>
      <div class="reasons">
        <b>双次独立评分依据</b><br>A：{{ (x.reasons || [])[0] }}<br>B：{{ (x.reasons || [])[1] }}
      </div>
    </article>
    <div v-if="!pickedList.length" class="empty">当前分类暂无入选条目。</div>
  </div>
</div>
</template>

<style scoped>
.tip{font-size:11.5px;color:var(--muted);background:var(--bg-sunk);padding:10px 13px;border-radius:var(--radius-control);margin:0 0 12px}
.tip strong{color:var(--accent)}
.filters{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}
.filters button{font:inherit;font-size:11px;padding:4px 11px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--muted);cursor:pointer}
.filters button.on{background:var(--accent-soft);border-color:var(--accent-soft);color:var(--accent);font-weight:700}
.feed{display:flex;flex-direction:column;gap:10px}
.item{background:var(--card);border:1px solid var(--line);border-left:3px solid var(--line);border-radius:var(--radius-card);padding:14px 16px}
.item.good{border-left-color:var(--up)}
.item.bad{border-left-color:var(--down)}
.item.flat{border-left-color:var(--line-strong)}
.item .meta{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:11px;color:var(--muted);margin-bottom:6px}
.tier{font-size:10px;padding:1px 8px;border-radius:999px;font-weight:700;color:var(--ink-2)}
.tier.tier-T1{background:var(--bg-sunk);border:1px solid var(--line-soft);color:var(--muted)}
.tier.tier-T15{background:var(--accent-soft);color:var(--accent)}
.tier.tier-T2{background:var(--accent);color:var(--on-solid)}
.cat{font-size:10px;padding:1px 8px;border-radius:999px;background:var(--bg-sunk);color:var(--muted)}
.impact{font-size:10px;padding:1px 7px;border-radius:var(--radius-mark);font-weight:700}
.impact.good{color:var(--up)}
.impact.bad{color:var(--down)}
.impact.flat{color:var(--muted)}
.score{font-size:11px;color:var(--accent);font-weight:700;font-variant-numeric:tabular-nums}
.item h3{font-size:15px;margin:0 0 6px}
.item h3 a{color:inherit}
.item h3 a:hover{color:var(--accent);text-decoration:underline}
.item .summary{font-size:12.5px;margin-bottom:6px}
.item .detail{font-size:12px;color:var(--muted);margin-bottom:8px}
.item .bottom{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:11px;color:var(--muted)}
.chip{background:var(--bg-sunk);padding:2px 8px;border-radius:999px;color:var(--muted)}
.chip.evt{background:var(--accent-soft);color:var(--accent);cursor:pointer}
.reasons{margin-top:8px;padding:8px 10px;background:var(--bg-sunk);border-radius:var(--radius-control);font-size:11px;color:var(--muted);line-height:1.7}
.reasons b{color:var(--accent)}
</style>
