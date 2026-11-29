<script setup>
import { computed, ref, watch } from 'vue'
import FeaturedFeed from '../components/FeaturedFeed.vue'

const props = defineProps({
  data: { type: Object, required: true }
})
const emit = defineEmits(['navigate'])

// 热点榜：热点榜 / 今日精选 / 全部资讯 三个 tab
const hotTabs = [
  { key: 'hot', label: '热点榜' },
  { key: 'featured', label: '今日精选' },
  { key: 'all', label: '全部资讯' }
]
const activeTab = ref('hot')
function setTab(key) {
  activeTab.value = key
  const el = document.querySelector('.hot-view .tabs')
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
// 精选卡片上的「事件」chip → 回到热点榜 tab 看对应聚类事件
function onSelectEvent() { setTab('hot') }

const D = computed(() => props.data.news || {})
const meta = computed(() => D.value.meta || {})
const clusters = computed(() => D.value.clusters || [])
const items = computed(() => D.value.items || [])
const sources = computed(() => D.value.sources || [])
const categories = computed(() => D.value.categories || [])

function itemById(id) { return items.value.find((x) => x.id === id) }
function srcName(id) {
  const s = sources.value.find((x) => x.id === id)
  return s ? s.name : id
}
function catName(k) {
  const c = categories.value.find((x) => x.key === k)
  return c ? c.name : k
}
function pad(n) { return String(n).padStart(2, '0') }
function impactCls(v) { return v === '利好' ? 'up' : v === '利空' ? 'down' : 'flat' }
function scoreSum(x) { return (Number(x.scoreA) || 0) + (Number(x.scoreB) || 0) }
function dayLabel(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d))
  return m ? `${Number(m[2])} 月 ${Number(m[3])} 日` : d
}
function weekdayOfDate(d) {
  const date = new Date(d + 'T00:00:00')
  return isNaN(date) ? '' : '星期' + ['日', '一', '二', '三', '四', '五', '六'][date.getDay()]
}

const ranked = computed(() => clusters.value.slice()
  .sort((a, b) => (b.heat || 0) - (a.heat || 0))
  .map((c, i) => ({
    ...c,
    rank: i + 1,
    linked: (c.itemIds || []).map(itemById).filter(Boolean)
  })))

// ===== Tab ① 热点榜：正在发生什么，统一尺寸卡片，每页 10 条 =====
// 数据口径：聚类事件（按热度降序）+ 未归入任何事件的独立资讯（按双次评分降序）拼成一条榜单，
// 逐条统一编号；全部来自数据文件真实条目，不为凑数编造事件。
const PAGE_SIZE = 10
const page = ref(1)

const soloItems = computed(() => items.value
  .filter((x) => !x.clusterId)
  .slice()
  .sort((a, b) => scoreSum(b) - scoreSum(a)))

const feed = computed(() => {
  const ev = ranked.value.map((c) => ({
    id: c.id,
    kind: 'event',
    title: c.title,
    url: firstUrl(c),
    summary: c.digest,
    badge: statusBadge(c),
    trendText: trendText(c.trend),
    trendCls: trendCls(c.trend),
    impact: '',
    avatars: sourceChips(c),
    sourceText: `${c.independentSources || c.linked.length} 个独立信源 · ${c.linked.length} 位参与者`,
    note: latestText(c),
    value: c.heat,
    valueLabel: '热度指数'
  }))
  const solo = soloItems.value.map((x) => ({
    id: x.id,
    kind: 'item',
    title: x.title,
    url: x.url || '',
    summary: x.summary,
    badge: x.freshness === 'new' ? { text: '新', cls: 'new' } : null,
    trendText: '',
    trendCls: '',
    impact: x.impact || '',
    avatars: [],
    sourceText: `${srcName(x.sourceId)} · ${catName(x.category)} · ${x.tier}`,
    note: `${dayLabel(x.date)} · ${x.time || ''}${x.detail ? ' · ' + x.detail : ''}`,
    value: scoreSum(x),
    valueLabel: '双次评分'
  }))
  return [...ev, ...solo].map((x, i) => ({ ...x, rank: i + 1 }))
})

const totalPages = computed(() => Math.max(1, Math.ceil(feed.value.length / PAGE_SIZE)))
const paged = computed(() => feed.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
const remaining = computed(() => Math.max(0, feed.value.length - page.value * PAGE_SIZE))
const pageNumbers = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1))
// 共用一个标题，范围随当前页变化
const eventRange = computed(() => {
  const list = paged.value
  return list.length ? `NO.${pad(list[0].rank)}–${pad(list[list.length - 1].rank)}` : ''
})
watch(totalPages, (n) => { if (page.value > n) page.value = n })
function goPage(n) {
  page.value = Math.min(Math.max(1, n), totalPages.value)
  const el = document.querySelector('.event-section')
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ===== Tab ③ 全部资讯时间树：按日期分组，默认 15 条，超出部分按页浏览 =====
const ITEM_PAGE_SIZE = 15
const itemPage = ref(1)
// 按日期倒序（同日保留数据文件原始顺序），不臆测中文时段词的先后
const sortedItems = computed(() => items.value.slice()
  .sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))))
const itemTotalPages = computed(() => Math.max(1, Math.ceil(sortedItems.value.length / ITEM_PAGE_SIZE)))
const pagedItems = computed(() => sortedItems.value.slice((itemPage.value - 1) * ITEM_PAGE_SIZE, itemPage.value * ITEM_PAGE_SIZE))
const itemRemaining = computed(() => Math.max(0, sortedItems.value.length - itemPage.value * ITEM_PAGE_SIZE))
const itemPageNumbers = computed(() => Array.from({ length: itemTotalPages.value }, (_, i) => i + 1))
// AIHOT DayHeader：当前页内的条目按日期聚成组，每组一条连续的时间轨道
const dayGroups = computed(() => {
  const map = new Map()
  pagedItems.value.forEach((x) => {
    const d = x.date || '未标注日期'
    if (!map.has(d)) map.set(d, [])
    map.get(d).push(x)
  })
  return Array.from(map, ([date, list]) => ({
    date,
    label: dayLabel(date),
    weekday: weekdayOfDate(date),
    isToday: date === meta.value.date,
    count: list.length,
    list
  }))
})
watch(itemTotalPages, (n) => { if (itemPage.value > n) itemPage.value = n })
function goItemPage(n) {
  itemPage.value = Math.min(Math.max(1, n), itemTotalPages.value)
  const el = document.querySelector('.item-section')
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function firstUrl(c) {
  const it = c.linked.find((x) => x.url)
  return it ? it.url : ''
}
function trendText(t) {
  return t === 'up' ? '↑ 上升' : t === 'new' ? '新上榜' : t === 'down' ? '↓ 回落' : '持平'
}
function trendCls(t) {
  return t === 'up' ? 'up' : t === 'new' ? 'new' : t === 'down' ? 'down' : 'flat'
}
function statusBadge(c) {
  if (c.trend === 'new') return { text: '新', cls: 'new' }
  if ((c.heat || 0) >= 80) return { text: '爆', cls: 'hot' }
  if (c.trend === 'up') return { text: '发酵中', cls: 'rising' }
  return null
}
function latestText(c) {
  const arr = c.linked
  if (!arr.length) return c.digest || ''
  const fresh = arr.find((x) => x.freshness === 'new')
  const it = fresh || arr[arr.length - 1]
  return it.detail || it.summary || c.digest || ''
}
function sourceChips(c) {
  const ids = [...new Set(c.linked.map((x) => x.sourceId).filter(Boolean))]
  return ids.slice(0, 3).map((id) => {
    const name = srcName(id)
    return { initial: name.slice(0, 1), name }
  })
}
</script>

<template>
<div class="hot-view">
  <div class="page-head">
    <div class="kicker">TRENDING · 热点榜</div>
    <h2>今日投资热点榜</h2>
    <div class="desc">
      {{ meta.date }} {{ meta.weekday }} {{ meta.generatedAt || '' }} 更新 · 按讨论热度排序 ·
      共 {{ ranked.length }} 个事件 · {{ feed.length }} 条热点 · 行情口径 {{ meta.marketDate }}（{{ meta.marketStatus }}）
    </div>
  </div>

  <div class="tabs">
    <button v-for="t in hotTabs" :key="t.key" class="tab" :class="{ active: activeTab === t.key }" @click="setTab(t.key)">
      {{ t.label }}
    </button>
  </div>

  <!-- ① 热点榜：正在发生什么 + 图例 + 热度算法 -->
  <section v-show="activeTab === 'hot'">
    <div class="notice">
      同一件事的多篇报道归并为一个事件，<strong>热度只按独立信源数计算</strong>，不按单条阅读量。「正在发生什么」由 {{ ranked.length }} 个聚类事件（按热度）与未归入事件的独立资讯（按双次评分）组成，每页展示 {{ PAGE_SIZE }} 条，超出部分点「展示更多」按页浏览。
    </div>

    <section class="event-section">
      <div class="list-head">
        <h3 class="section">{{ eventRange }} · 正在发生什么</h3>
        <span class="page-info">每页 {{ PAGE_SIZE }} 条 · 共 {{ feed.length }} 条热点（聚类事件 + 独立资讯）</span>
      </div>
      <div class="event-grid">
        <article v-for="x in paged" :key="x.id" class="event-card card" :class="x.kind">
          <div class="ec-head">
            <span class="ec-no">NO.{{ pad(x.rank) }}</span>
            <span class="ec-kind">{{ x.kind === 'event' ? '聚类事件' : '独立资讯' }}</span>
            <span v-if="x.trendText" class="trend sm" :class="x.trendCls">{{ x.trendText }}</span>
            <span v-if="x.badge" class="badge sm" :class="x.badge.cls">{{ x.badge.text }}</span>
            <span v-if="x.impact" class="impact" :class="impactCls(x.impact)">{{ x.impact }}</span>
            <span class="ec-value"><b>{{ x.value }}</b><small>{{ x.valueLabel }}</small></span>
          </div>
          <h4 class="ec-title">
            <a v-if="x.url" :href="x.url" target="_blank" rel="noopener">{{ x.title }}</a>
            <span v-else>{{ x.title }}</span>
          </h4>
          <p class="ec-summary">{{ x.summary }}</p>
          <div class="ec-foot">
            <div class="ec-source">
              <span v-if="x.avatars.length" class="avs">
                <span v-for="(s, i) in x.avatars" :key="i" class="av sm" :title="s.name">{{ s.initial }}</span>
              </span>
              <span>{{ x.sourceText }}</span>
            </div>
            <p class="ec-note">{{ x.note }}</p>
          </div>
        </article>
      </div>
    </section>

    <div v-if="totalPages > 1" class="pager">
      <div class="pager-nav">
        <button class="page-btn" :disabled="page <= 1" @click="goPage(page - 1)">← 上一页</button>
        <button v-for="n in pageNumbers" :key="n" class="page-num" :class="{ cur: n === page }" @click="goPage(n)">{{ n }}</button>
        <button class="page-btn" :disabled="page >= totalPages" @click="goPage(page + 1)">下一页 →</button>
      </div>
      <button v-if="remaining" class="show-more-btn" @click="goPage(page + 1)">展示更多 · 还有 {{ remaining }} 条</button>
      <div class="page-state">第 {{ page }} / {{ totalPages }} 页 · 每页 {{ PAGE_SIZE }} 条</div>
    </div>

    <div class="legend">
      <span>参与者</span><span>24 小时走势</span><span>热度指数</span>
    </div>

    <details class="how">
      <summary>热度是怎么算的？<span class="chev">›</span></summary>
      <div class="how-body">
        <p>一个事件下的每条报道先按 URL 去重，再按来源去重；<strong>每增加一个独立信源，热度上升</strong>。同一家媒体的跟进、转载与换个说法的重复稿不重复计分。</p>
        <p>趋势取相邻两次采集窗口的热度差：<b>上升 / 持平 / 回落 / 新上榜</b>。已在往期日报报过的事件不会被当作新事件，只在有新进展时标注跟进。</p>
        <p class="muted small">口径提示：{{ meta.caveat || '不同数据商对资金流向、涨停家数存在口径差异，不可混用。' }}</p>
        <button class="btn ghost" @click="emit('navigate', 'news.sources')">查看信源分级与评分门槛 →</button>
      </div>
    </details>
  </section>

  <!-- ② 今日精选 -->
  <section v-show="activeTab === 'featured'">
    <FeaturedFeed :data="props.data" @select-event="onSelectEvent" />
    <div class="cross-links">
      <button class="btn ghost" @click="emit('navigate', 'news.daily')">看 AI 日报与往期 →</button>
      <button class="btn ghost" @click="emit('navigate', 'news.sources')">信源分级与评分 →</button>
    </div>
  </section>

  <!-- ③ 全部资讯 · 时间树 -->
  <section v-show="activeTab === 'all'">
    <section class="item-section">
      <div class="list-head">
        <h3 class="section">今日全部资讯 · 时间树 {{ sortedItems.length }} 条</h3>
        <span class="page-info">按日期分组 · 每页 {{ ITEM_PAGE_SIZE }} 条 · 热点榜事件由这些条目聚类而成</span>
      </div>
      <div class="timeline">
        <div v-for="g in dayGroups" :key="g.date" class="day-group">
          <div class="day-head">
            <span class="day-title">{{ g.isToday ? '今天' : g.label }}</span>
            <span class="day-sub">{{ g.label }} · {{ g.weekday }} · {{ g.count }} 条</span>
          </div>
          <ul class="day-slots">
            <li v-for="(x, i) in g.list" :key="x.id" class="slot" :class="{ last: i === g.list.length - 1 }">
              <time class="slot-time">{{ x.time || '—' }}</time>
              <span class="rail" aria-hidden="true">
                <span class="rail-line"></span><span class="rail-dot"></span>
              </span>
              <div class="slot-body">
                <h4>
                  <a v-if="x.url" :href="x.url" target="_blank" rel="noopener">{{ x.title }}</a>
                  <span v-else>{{ x.title }}</span>
                  <span v-if="x.impact" class="impact" :class="impactCls(x.impact)">{{ x.impact }}</span>
                </h4>
                <p>{{ x.summary }}</p>
                <div class="news-meta">
                  <span>{{ srcName(x.sourceId) }}</span>
                  <span>{{ catName(x.category) }}</span>
                  <span class="tier-tag">{{ x.tier }}</span>
                  <span class="score-tag">评分 {{ scoreSum(x) }}</span>
                  <span v-if="x.clusterId" class="muted">归入 {{ x.clusterId }}</span>
                  <span v-if="x.freshness === 'new'" class="fresh-tag">新</span>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
      <div v-if="itemTotalPages > 1" class="pager item-pager">
        <div class="pager-nav">
          <button class="page-btn" :disabled="itemPage <= 1" @click="goItemPage(itemPage - 1)">← 上一页</button>
          <button v-for="n in itemPageNumbers" :key="n" class="page-num" :class="{ cur: n === itemPage }" @click="goItemPage(n)">{{ n }}</button>
          <button class="page-btn" :disabled="itemPage >= itemTotalPages" @click="goItemPage(itemPage + 1)">下一页 →</button>
        </div>
        <button v-if="itemRemaining" class="show-more-btn" @click="goItemPage(itemPage + 1)">展示更多 · 还有 {{ itemRemaining }} 条</button>
        <div class="page-state">第 {{ itemPage }} / {{ itemTotalPages }} 页 · 每页 {{ ITEM_PAGE_SIZE }} 条</div>
      </div>
    </section>
  </section>
</div>
</template>

<style scoped>
.hot-view .page-head .desc{line-height:1.8}
/* 正在发生什么：2 列等高卡片，统一尺寸 */
.event-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.event-card{height:212px;box-sizing:border-box;display:flex;flex-direction:column;padding:14px 16px;overflow:hidden}
.ec-head{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;margin-bottom:9px;min-height:20px;overflow:hidden}
.ec-no{font-family:Georgia,serif;font-size:16px;font-weight:700;color:var(--accent);letter-spacing:.02em;line-height:1;white-space:nowrap}
.ec-kind{font-size:9.5px;padding:1px 7px;border-radius:999px;background:var(--bg-sunk);color:var(--muted);font-weight:700;white-space:nowrap}
.event-card.item .ec-kind{background:var(--accent-soft);color:var(--accent)}
.ec-value{margin-left:auto;display:flex;align-items:baseline;gap:4px;white-space:nowrap}
.ec-value b{font-size:20px;color:var(--accent);font-variant-numeric:tabular-nums;line-height:1}
.ec-value small{font-size:9.5px;color:var(--muted)}
.ec-title{font-size:14.5px;margin:0 0 7px;line-height:1.5;font-weight:700;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ec-title a:hover{color:var(--accent)}
.ec-summary{font-size:11.5px;color:var(--ink-2);line-height:1.7;margin:0 0 10px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ec-foot{margin-top:auto;border-top:1px solid var(--line-soft);padding-top:9px}
.ec-source{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ec-note{font-size:10.5px;color:var(--muted);line-height:1.6;margin:6px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.avs{display:inline-flex;gap:4px}
.trend{font-size:10.5px;padding:2px 9px;border-radius:999px;background:var(--bg-sunk);color:var(--muted);font-weight:700;white-space:nowrap}
.trend.up{background:var(--up-soft);color:var(--up)}
.trend.new{background:var(--accent-soft);color:var(--accent)}
.trend.down{background:var(--down-soft);color:var(--down)}
.trend.flat{background:var(--bg-sunk);color:var(--muted)}
.trend.sm{font-size:9.5px;padding:1px 6px}
.badge{font-size:10px;padding:2px 8px;border-radius:999px;font-weight:700}
.badge.hot{background:var(--warn-soft);color:var(--up)}
.badge.new{background:var(--accent-soft);color:var(--accent)}
.badge.rising{background:var(--up-soft);color:var(--up)}
.badge.sm{margin-left:0;font-size:9.5px;padding:1px 6px}
.av{width:22px;height:22px;border-radius:50%;background:var(--accent-soft);color:var(--accent);border:1px solid var(--line-soft);display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex:0 0 22px}
.av.sm{width:18px;height:18px;flex:0 0 18px;font-size:9px}

.list-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap}
.event-section .list-head{margin-bottom:10px}
.page-info{font-size:11px;color:var(--muted)}
.chev{display:inline-block;transition:transform .2s}
/* 事件榜已统一为 .event-grid / .event-card，旧的 rest 紧凑行样式移除 */

/* 今日全部资讯时间树：AIHOT DayHeader（sticky 日期条）+ TimelineSlot（1px 竖线 + 圆点） */
.item-section{margin-top:26px;border-top:1px solid var(--line);padding-top:18px}
.timeline{border:1px solid var(--line);border-radius:var(--radius-card);background:var(--card);overflow:hidden}
.day-group + .day-group{border-top:1px solid var(--line)}
.day-head{position:sticky;top:0;z-index:2;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding:10px 16px;background:var(--paper);border-bottom:1px solid var(--line-soft)}
.day-title{font-size:15px;font-weight:700;color:var(--ink)}
.day-sub{font-size:11px;color:var(--muted)}
.day-slots{list-style:none;margin:0;padding:0}
.slot{display:grid;grid-template-columns:76px 22px minmax(0,1fr);align-items:stretch;padding:0 16px 0 4px}
.slot-time{font-size:10.5px;line-height:1.45;color:var(--muted);text-align:right;padding:16px 10px 0 2px;word-break:break-all}
.rail{position:relative;display:block}
.rail-line{position:absolute;left:10.5px;top:25px;bottom:-14px;width:1px;background:var(--line-strong)}
.slot.last .rail-line{display:none}
.rail-dot{position:absolute;left:7.5px;top:18px;width:7px;height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px var(--paper);transition:transform .2s cubic-bezier(.25,1,.5,1)}
.slot:hover .rail-dot{transform:scale(1.15)}
.slot-body{min-width:0;padding:12px 0 14px 4px;border-bottom:1px solid var(--line-soft)}
.slot.last .slot-body{border-bottom:0}
.slot-body h4{font-size:13.5px;margin:0 0 5px;line-height:1.5;font-weight:700;color:var(--ink)}
.slot-body h4 a:hover{color:var(--accent)}
.impact{font-size:10px;padding:1px 7px;border-radius:999px;font-weight:700;margin-left:8px;white-space:nowrap}
.impact.up{background:var(--up-soft);color:var(--up)}
.impact.down{background:var(--down-soft);color:var(--down)}
.impact.flat{background:var(--bg-sunk);color:var(--muted)}
.slot-body p{font-size:11.5px;color:var(--muted);line-height:1.7;margin:0 0 7px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.news-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:10.5px;color:var(--muted)}
.tier-tag,.score-tag,.fresh-tag{border:1px solid var(--line-soft);border-radius:var(--radius-mark);padding:1px 6px;background:var(--bg-sunk);color:var(--ink-2);font-variant-numeric:tabular-nums}
.fresh-tag{border-color:var(--accent);color:var(--accent);background:var(--accent-soft)}
.item-pager{margin-top:14px}

.pager{display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:18px}
.pager-nav{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.page-btn,.page-num{min-width:34px;height:32px;padding:0 10px;border:1px solid var(--line);background:var(--card);color:var(--ink-2);border-radius:var(--radius-control);font:inherit;font-size:12px;cursor:pointer}
.page-btn:disabled{opacity:.4;cursor:not-allowed}
.page-btn:hover:not(:disabled),.page-num:hover{border-color:var(--accent);color:var(--accent)}
.page-num.cur{background:var(--accent);border-color:var(--accent);color:var(--on-solid);font-weight:700}
.show-more-btn{padding:9px 18px;border:1px solid var(--accent);background:var(--accent-soft);color:var(--accent);border-radius:999px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.show-more-btn:hover{background:var(--accent);color:var(--on-solid)}
.page-state{font-size:11px;color:var(--muted)}

.cross-links{display:flex;gap:9px;flex-wrap:wrap;margin:18px 0 4px}
.legend{display:flex;gap:16px;flex-wrap:wrap;font-size:11px;color:var(--muted);margin:14px 2px 10px}
.legend span:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--accent);margin-right:6px;vertical-align:middle}
.how{border:1px solid var(--line);border-radius:var(--radius-control);background:var(--card);padding:0 14px}
.how summary{cursor:pointer;font-size:12.5px;font-weight:700;color:var(--ink-2);padding:12px 0;list-style:none;display:flex;justify-content:space-between;align-items:center}
.how summary::-webkit-details-marker{display:none}
.how[open] summary{border-bottom:1px solid var(--line-soft)}
.how[open] .chev{transform:rotate(90deg)}
.how-body{padding:12px 0 16px;font-size:12.5px;line-height:1.85;color:var(--ink-2)}
.how-body p{margin:0 0 9px}
.how-body strong{color:var(--accent)}
.how-body .btn{margin-top:6px}
@media(max-width:820px){.event-grid{grid-template-columns:minmax(0,1fr)}.event-card{height:206px;padding:13px 14px}.slot{grid-template-columns:56px 18px minmax(0,1fr);padding-right:10px}.slot-time{font-size:9.5px;padding-right:6px}.rail-line{left:8.5px}.rail-dot{left:5.5px}}
</style>
