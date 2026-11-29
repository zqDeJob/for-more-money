<script setup>
import { computed } from 'vue'
import SourceRiver from '../components/SourceRiver.vue'

const props = defineProps({ data: { type: Object, required: true } })
const emit = defineEmits(['navigate'])
const site = computed(() => props.data.site || null)

// 累计统计：信源数 / 收录条目 / 已出期数
const sourceCount = computed(() => (props.data.news?.sources || []).length)
const itemCount = computed(() => (props.data.news?.items || []).length)
const issueCount = computed(() => (props.data.dailyHistory?.issues || []).length)
const sourceBreakdown = computed(() => {
  const src = props.data.news?.sources || []
  const by = {}
  src.forEach((s) => { const k = s.tier || '其他'; by[k] = (by[k] || 0) + 1 })
  return Object.keys(by).sort().map((k) => k + ' ' + by[k]).join(' · ')
})

// 站点地图
const siteMap = [
  { label: '热点榜', desc: '按讨论热度排序的事件排行', key: 'news.hot' },
  { label: 'AI 日报', desc: '三段式决策日报与往期归档', key: 'news.daily' },
  { label: '数据来源与评分', desc: '信源分级、双次评分门槛', key: 'news.sources' },
  { label: '更新日志', desc: '独立页：版本发布记录', key: 'changelog' },
  { label: 'Agent 接入', desc: '数据契约、接入提示词与硬约束', key: 'agent' }
]
</script>

<template>
<div v-if="!site" class="empty">关于页数据未加载：请确认 关于/data/站点数据.js 存在。</div>
<template v-else>
  <div class="page-head">
    <div class="kicker">{{ site.hero.kicker }}</div>
    <h2>{{ site.hero.title }}</h2>
    <div class="desc">{{ site.hero.lead }}</div>
  </div>

  <div class="site-band">
    <span>替你盯着 <b>{{ sourceCount }}</b> 个信源</span>
    <span>累计收录 <b>{{ itemCount }}</b> 条</span>
    <span>已出 <b>{{ issueCount }}</b> 期日报</span>
    <span class="muted small" v-if="sourceBreakdown">{{ sourceBreakdown }}</span>
  </div>

  <div class="stats">
    <div v-for="s in site.stats" :key="s.label" class="stat">
      <div class="label">{{ s.label }}</div>
      <div class="value">{{ s.value }}<span>{{ s.unit }}</span></div>
      <div class="note">{{ s.note }}</div>
    </div>
  </div>

  <h3 class="section">它是怎么工作的</h3>
  <SourceRiver :news="data.news" />

  <div class="grid four" style="margin-top:16px">
    <article v-for="s in site.steps" :key="s.no" class="card">
      <div class="kicker" style="color:var(--accent)">{{ s.no }}</div>
      <h4 style="font-size:17px;color:var(--accent);margin:4px 0 8px">{{ s.title }}</h4>
      <div style="font-size:24px;color:var(--accent);font-weight:700">{{ s.metric }}</div>
      <div class="small muted">{{ s.metricLabel }}</div>
      <p class="small muted" style="margin:10px 0">{{ s.desc }}</p>
      <span v-for="f in s.facts" :key="f" class="tag">{{ f }}</span>
    </article>
  </div>

  <h3 class="section">做这个站的人</h3>
  <div class="card" style="background:var(--accent-softer);border-color:var(--line-soft);display:flex;gap:16px;align-items:flex-start">
    <div style="flex:0 0 52px;height:52px;border-radius:50%;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;color:var(--accent);font-size:18px;font-weight:700">
      {{ site.maintainer.initials }}
    </div>
    <div>
      <h4 style="margin:0;color:var(--ink);font-size:16px">{{ site.maintainer.name }}</h4>
      <div class="small" style="color:var(--muted)">{{ site.maintainer.role }}</div>
      <p class="small" style="color:var(--muted)">{{ site.maintainer.text }}</p>
      <p class="small">
        <button class="link-btn" @click="emit('navigate', 'changelog')">更新日志</button>
        <span style="color:var(--muted)"> · </span>
        <a href="#site-map" style="color:var(--accent)">站点地图</a>
      </p>
    </div>
  </div>

  <h3 class="section" id="site-map">更多</h3>
  <div class="grid four">
    <button v-for="m in siteMap" :key="m.key" class="card map-card" @click="emit('navigate', m.key)">
      <b>{{ m.label }} ↗</b>
      <span class="small muted">{{ m.desc }}</span>
    </button>
  </div>
  <p class="small muted" style="margin-top:22px">{{ site.disclaimer }}</p>
</template>
</template>

<style scoped>
.link-btn{border:0;background:transparent;padding:0;font:inherit;font-size:inherit;color:var(--accent);cursor:pointer}
.link-btn:hover{text-decoration:underline}
.site-band{display:flex;gap:10px 22px;flex-wrap:wrap;align-items:baseline;background:var(--accent-soft);border:1px solid var(--line-soft);border-radius:var(--radius-card);padding:12px 18px;margin-bottom:16px;font-size:12.5px;color:var(--ink-2)}
.site-band b{font-size:17px;color:var(--accent);font-variant-numeric:tabular-nums}
.map-card{display:flex;flex-direction:column;gap:5px;text-align:left;font:inherit;cursor:pointer;padding:14px 16px}
.map-card b{font-size:13px;color:var(--accent)}
.map-card:hover{border-color:var(--accent);background:var(--accent-softer)}
</style>
