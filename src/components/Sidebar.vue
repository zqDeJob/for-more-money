<script setup>
import { ref, watch, computed, onBeforeUnmount } from 'vue'
import { getTheme, setTheme } from '../utils/theme.js'

const props = defineProps({ active: { type: String, required: true } })
const emit = defineEmits(['change'])

const theme = ref(getTheme())
const settingsOpen = ref(false)
const footRef = ref(null)
const moreBtnRef = ref(null)
const panelRef = ref(null)
const panelStyle = ref({ left: '0px', width: '0px', bottom: '0px' })

// popover：悬浮面板，按「更多」按钮坐标定位
function placePanel() {
  const foot = footRef.value?.getBoundingClientRect()
  const btn = moreBtnRef.value?.getBoundingClientRect()
  if (!foot || !btn) return
  panelStyle.value = {
    left: Math.round(foot.left) + 'px',
    width: Math.round(foot.width) + 'px',
    bottom: Math.round(window.innerHeight - btn.top + 8) + 'px'
  }
}
function toggleSettings() {
  if (settingsOpen.value) { settingsOpen.value = false; return }
  placePanel()
  settingsOpen.value = true
}
function onDocPointerDown(e) {
  if (!settingsOpen.value) return
  const t = e.target
  if (panelRef.value?.contains(t) || moreBtnRef.value?.contains(t)) return
  settingsOpen.value = false
}
function onKeyDown(e) {
  if (e.key === 'Escape') settingsOpen.value = false
}
function onViewportChange() { if (settingsOpen.value) placePanel() }

watch(settingsOpen, (open) => {
  if (open) {
    document.addEventListener('pointerdown', onDocPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onViewportChange)
    window.addEventListener('scroll', onViewportChange, true)
  } else {
    document.removeEventListener('pointerdown', onDocPointerDown)
    document.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('resize', onViewportChange)
    window.removeEventListener('scroll', onViewportChange, true)
  }
})
watch(() => props.active, () => { settingsOpen.value = false })
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown)
  document.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
})

// AIHOT ThemeSwitch：三段滑动 pill，顺序为 深色 / 跟随系统 / 浅色
const themeOptions = [
  { value: 'dark', label: '深色', icon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' },
  { value: 'system', label: '跟随系统', icon: 'M3 5h18v11H3z M8 20h8 M12 16v4' },
  { value: 'light', label: '浅色', icon: 'M12 4v2 M12 18v2 M4 12H2 M22 12h-2 M5.6 5.6 7 7 M17 17l1.4 1.4 M18.4 5.6 17 7 M7 17l-1.4 1.4 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z' }
]
const themeIndex = computed(() => Math.max(0, themeOptions.findIndex((o) => o.value === theme.value)))
function chooseTheme(v) {
  theme.value = v
  setTheme(v)
}

function exportMyData() {
  // 始终导出当前主题
  const out = {
    exportedAt: new Date().toISOString(),
    note: '本机浏览器数据，仅含主题偏好',
    data: { 'fmh-theme': theme.value }
  }
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'fmm-my-data-' + new Date().toISOString().slice(0, 10) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  settingsOpen.value = false
}

const icons = {
  'news.hot': 'M3 17l6-6 4 4 7-7',
  'news.daily': 'M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5',
  'news.sources': 'M4 6h16 M4 12h16 M4 18h10',
  'fund.desk': 'M12 3a9 9 0 1 0 9 9h-9z',
  'dividend.home': 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7',
  about: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8h.01 M12 11v6',
  changelog: 'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h6 M9 16h6',
  agent: 'M9 3v5 M15 3v5 M6 8h12v3a6 6 0 0 1-6 6 6 6 0 0 1-6-6V8z M12 17v4'
}

// 内容组留在主导航；Agent 接入 / 关于 / 更新日志 / 数据来源归到底部链接区，紧贴「更多」按钮上方
const mainItems = [
  { key: 'news.hot', label: '热点榜' },
  { key: 'news.daily', label: 'AI日报' },
  { key: 'fund.desk', label: '基金市场' },
  { key: 'dividend.home', label: '股票中心' }
]
const moreItems = [
  { key: 'agent', label: 'Agent 接入' },
  { key: 'about', label: '关于' },
  { key: 'changelog', label: '更新日志' },
  { key: 'news.sources', label: '数据来源与评分' }
]
</script>

<template>
<aside class="sidebar">
  <div class="brand">
    <svg class="logo" viewBox="0 0 110 44" role="img" aria-label="FMM">
      <defs>
        <linearGradient id="gF" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E79A7B">
            <animate attributeName="stop-color" values="#E79A7B;#B3402A;#E79A7B" dur="5s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#B3402A">
            <animate attributeName="stop-color" values="#B3402A;#E79A7B;#B3402A" dur="5s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
        <linearGradient id="gM1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2FA8A0">
            <animate attributeName="stop-color" values="#2FA8A0;#145F68;#2FA8A0" dur="6s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#145F68">
            <animate attributeName="stop-color" values="#145F68;#2FA8A0;#145F68" dur="6s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
        <linearGradient id="gM2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5C8FC7">
            <animate attributeName="stop-color" values="#5C8FC7;#1D4E7C;#5C8FC7" dur="7s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#1D4E7C">
            <animate attributeName="stop-color" values="#1D4E7C;#5C8FC7;#1D4E7C" dur="7s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
      </defs>
      <g class="letter l1">
        <rect x="4" y="8" width="7" height="28" rx="2" fill="url(#gF)" />
        <rect x="4" y="8" width="20" height="7" rx="2" fill="url(#gF)" />
        <rect x="4" y="19" width="16" height="6" rx="2" fill="url(#gF)" />
      </g>
      <g class="letter l2">
        <path d="M32 36 V8 h7 l9 13 9 -13 h7 v28 h-7 V20 l-9 12 -9 -12 v16 z" fill="url(#gM1)" />
      </g>
      <g class="letter l3">
        <path d="M70 36 V8 h7 l9 13 9 -13 h7 v28 h-7 V20 l-9 12 -9 -12 v16 z" fill="url(#gM2)" />
      </g>
    </svg>
    <div class="sub">FOR MORE MONEY</div>
  </div>

  <nav class="nav">
    <div class="nav-title">内容</div>
    <button v-for="item in mainItems" :key="item.key" class="nav-item"
      :class="{active: active === item.key}" @click="emit('change', item.key)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <path :d="icons[item.key]" />
      </svg>
      <span>{{ item.label }}</span>
    </button>
  </nav>

  <div class="side-foot" ref="footRef">
    <!-- Agent 接入 / 关于 / 更新日志 / 数据来源：明确放在底部，紧贴「更多」按钮上方 -->
    <div class="foot-links">
      <button v-for="item in moreItems" :key="item.key" class="nav-item"
        :class="{active: active === item.key}" @click="emit('change', item.key)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path :d="icons[item.key]" />
        </svg>
        <span>{{ item.label }}</span>
      </button>
    </div>
    <div class="foot-row">
      <button ref="moreBtnRef" class="more-btn" :class="{open: settingsOpen}" :aria-expanded="settingsOpen"
        aria-haspopup="dialog" @click="toggleSettings">
        更多
      </button>
    </div>

    <div class="privacy">数据只存本机 · 不保存持仓</div>
  </div>
</aside>

<!-- popover：Teleport 到 body + fixed 定位，展开不影响侧栏高度 -->
<Teleport to="body">
  <div v-if="settingsOpen" ref="panelRef" class="settings-panel" :style="panelStyle" role="dialog" aria-label="外观与数据">
    <div class="panel-label">外观</div>
    <div class="theme-switch" role="radiogroup" aria-label="外观">
      <span class="thumb" :style="{ transform: 'translateX(' + themeIndex * 100 + '%)' }"></span>
      <button v-for="o in themeOptions" :key="o.value" class="theme-opt" :class="{active: theme === o.value}"
        :title="o.label" :aria-checked="theme === o.value" role="radio" @click="chooseTheme(o.value)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path :d="o.icon" /></svg>
      </button>
    </div>
    <div class="panel-divider"></div>
    <button class="panel-row" @click="exportMyData">导出我的数据<span>↓</span></button>
  </div>
</Teleport>
</template>

<style scoped>
.sidebar{display:flex;flex-direction:column}
.brand{padding-bottom:16px;text-align:center}
.logo{width:118px;height:48px;display:block;margin:0 auto}
.logo .letter{transform-box:fill-box;transform-origin:center;animation:bob 3.2s ease-in-out infinite}
.logo .l2{animation-delay:.35s}
.logo .l3{animation-delay:.7s}
.brand .sub{font-size:9.5px;letter-spacing:.22em;color:var(--muted);margin-top:2px}
.nav{flex:1}
.nav-title{font-size:10px;letter-spacing:.14em;color:var(--muted);padding:0 10px 6px;font-weight:700}
.nav-item svg{transition:transform .2s cubic-bezier(.25,1,.5,1)}
.nav-item:hover svg{transform:translateY(-1px)}

/* 底部链接区：内容组与「更多」按钮之间，用 hairline 分隔 */
.side-foot{padding-top:12px;border-top:1px solid var(--line-soft)}
.foot-links{display:flex;flex-direction:column;gap:1px;margin-bottom:10px}
.foot-row{display:flex;align-items:center;gap:8px}
.more-btn{flex:1;min-width:0;height:34px;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--ink-2);font:inherit;font-size:12px;cursor:pointer}
.more-btn:hover{background:var(--bg-sunk);color:var(--ink)}
.more-btn.open{background:var(--bg-sunk);color:var(--ink)}

/* popover：fixed 浮层挂在 body，宽度与侧栏内容区对齐；不占布局高度 */
.settings-panel{position:fixed;z-index:80;margin:0;box-sizing:border-box;background:var(--card);border:1px solid var(--line);border-radius:var(--radius-tile);padding:10px;box-shadow:0 12px 32px rgba(32,42,48,.16),0 2px 8px rgba(32,42,48,.08);transform-origin:bottom left;animation:pop-in .16s cubic-bezier(.25,1,.5,1)}
@keyframes pop-in{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}
.panel-label{font-size:10px;color:var(--muted);letter-spacing:.1em;margin-bottom:7px;font-weight:700}
.theme-switch{position:relative;display:grid;grid-template-columns:repeat(3,1fr);height:32px;padding:3px;border:1px solid var(--line);border-radius:999px;background:var(--bg-sunk)}
.theme-switch .thumb{position:absolute;top:3px;left:3px;width:calc((100% - 6px)/3);height:calc(100% - 6px);border-radius:999px;background:var(--card);border:1px solid var(--line);box-shadow:0 1px 2px rgba(32,42,48,.06);transition:transform .2s cubic-bezier(.25,1,.5,1)}
.theme-opt{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;border:0;background:transparent;color:var(--muted);cursor:pointer;border-radius:999px}
.theme-opt svg{width:14px;height:14px;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.theme-opt.active{color:var(--ink)}
.panel-divider{height:1px;background:var(--line-soft);margin:10px 0 6px}
.panel-row{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;background:transparent;color:var(--ink-2);font:inherit;font-size:11.5px;padding:6px 4px;border-radius:var(--radius-mark);cursor:pointer;text-align:left}
.panel-row:hover{background:var(--bg-sunk);color:var(--accent)}
.panel-row span{color:var(--accent)}
.privacy{margin-top:10px;font-size:10px;color:var(--muted)}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@media(prefers-reduced-motion:reduce){.logo .letter{animation:none}.theme-switch .thumb{transition:none}.settings-panel{animation:none}}
</style>
