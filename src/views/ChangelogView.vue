<script setup>
import { computed } from 'vue'

const props = defineProps({ data: { type: Object, required: true } })
const emit = defineEmits(['navigate'])
const site = computed(() => props.data.site || null)
// 版本记录：本地维护，无记录即为空
const releases = computed(() => props.data.releases || [])
const latest = computed(() => releases.value[0] || null)
</script>

<template>
<div v-if="!site" class="empty">更新日志数据未加载：请确认 关于/data/站点数据.js 存在。</div>
<template v-else>
  <div class="page-head">
    <div class="kicker">CHANGELOG · 版本记录</div>
    <h2 class="cl-title">
      <svg class="cl-file" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5" /><path d="M9 12h6 M9 16h6" />
      </svg>
      更新日志
    </h2>
    <div class="desc">按版本发布记录：一条记录对应一个版本，日常改动不计入。</div>
    <div class="cl-band">
      <template v-if="releases.length">
        <span>共 <b>{{ releases.length }}</b> 个版本</span>
        <span>最新 <b>{{ latest.version }}</b>（{{ latest.date }}）</span>
      </template>
      <span v-else>共 <b>0</b> 个版本 · 暂无内容</span>
      <span class="muted small">版本记录在本地维护</span>
    </div>
  </div>

  <h3 class="section">版本发布 · 本地记录</h3>
  <div v-if="releases.length" class="timeline">
    <article v-for="r in releases" :key="r.version" class="tl-entry">
      <div class="meta">
        <span class="ver">{{ r.version }}</span>
        <span class="muted">{{ r.date }}</span>
        <span class="tag">{{ r.kind }}</span>
      </div>
      <h4>{{ r.title }}</h4>
      <ul v-if="r.items && r.items.length"><li v-for="(x, i) in r.items" :key="i">{{ x }}</li></ul>
    </article>
  </div>
  <div v-else class="no-release">
    <svg class="nr-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5" /><path d="M9 12h6 M9 16h6" />
    </svg>
    <div class="nr-title">暂无内容</div>
    <p class="nr-desc">还没有第一个版本。用 <code>npm run release</code> 追加一条版本记录后，这里会按版本倒序展示发布说明。</p>
    <div class="nr-hint small muted">一条记录对应一个发布版本</div>
  </div>

  <div class="cross-links">
    <button class="btn ghost" @click="emit('navigate', 'about')">看关于 →</button>
    <button class="btn ghost" @click="emit('navigate', 'agent')">Agent 接入 →</button>
  </div>
  <!-- 免责声明由全局 footer 展示 -->
</template>
</template>

<style scoped>
.cl-title{display:flex;align-items:center;gap:10px}
.cl-file{width:22px;height:22px;color:var(--accent);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:0 0 22px}
.cl-band{display:flex;gap:10px 22px;flex-wrap:wrap;align-items:baseline;background:var(--accent-soft);border:1px solid var(--line-soft);border-radius:var(--radius-card);padding:11px 16px;margin-top:12px;font-size:12.5px;color:var(--ink-2)}
.cl-band b{color:var(--accent);font-variant-numeric:tabular-nums}
.cross-links{display:flex;gap:9px;flex-wrap:wrap;margin:18px 0 4px}
.no-release{
  text-align:center;padding:46px 24px 40px;
  background:var(--card);
  border:1px dashed var(--line-soft);
  border-radius:var(--radius-card);
}
.nr-icon{width:36px;height:36px;color:var(--accent);opacity:.5;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.nr-title{font-size:17px;font-weight:600;color:var(--accent);margin-top:14px;letter-spacing:.02em}
.nr-desc{max-width:460px;margin:9px auto 0;line-height:1.75;color:var(--ink-2);font-size:13px}
.nr-desc code{font-family:inherit;background:var(--accent-soft);color:var(--accent);padding:1px 6px;border-radius:4px;font-size:12px}
.nr-hint{margin-top:18px}
</style>
