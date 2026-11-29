<script setup>
import { ref, computed, onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'
import NewsView from './views/NewsView.vue'
import HotView from './views/HotView.vue'
import DailyView from './views/DailyView.vue'
import DividendView from './views/DividendView.vue'
import FundView from './views/FundView.vue'
import AboutView from './views/AboutView.vue'
import ChangelogView from './views/ChangelogView.vue'
import AgentView from './views/AgentView.vue'
import { loadWorkspaceData } from './utils/data.js'

const active = ref('news.daily')
const workspace = ref({})
const loading = ref(true)

onMounted(async () => {
  workspace.value = await loadWorkspaceData()
  loading.value = false
})

const currentView = computed(() => {
  const k = active.value
  if (k === 'news.hot') return 'hot'
  if (k === 'news.daily') return 'daily'
  if (k.startsWith('news.')) return 'news'
  if (k.startsWith('fund.')) return 'fund'
  if (k.startsWith('dividend.')) return 'dividend'
  if (k === 'agent') return 'agent'
  if (k === 'about') return 'about'
  if (k === 'changelog') return 'changelog'
  return 'news'
})

const currentTab = computed(() => {
  const k = active.value
  if (k.includes('.')) return k.split('.')[1]
  return k
})

function go(key) { active.value = key }
</script>

<template>
<div class="app-shell">
  <Sidebar :active="active" @change="go" />
  <main class="main">
    <div class="main-wrap">
    <div v-if="loading" class="empty">正在加载本地数据…</div>

    <template v-else>
      <div v-if="workspace.errors && workspace.errors.length" class="notice warn">
        部分数据文件未加载：{{ workspace.errors.join('；') }}。页面其余部分仍可查看。
      </div>

      <NewsView v-if="currentView === 'news'" :data="workspace" :tab="currentTab" @navigate="go" />
      <HotView v-else-if="currentView === 'hot'" :data="workspace" @navigate="go" />
      <DailyView v-else-if="currentView === 'daily'" :data="workspace" @navigate="go" />
      <DividendView v-else-if="currentView === 'dividend'" :data="workspace" :tab="currentTab" @navigate="go" />
      <FundView v-else-if="currentView === 'fund'" :data="workspace" :tab="currentTab" @navigate="go" />
      <AgentView v-else-if="currentView === 'agent'" :data="workspace" @navigate="go" />
      <AboutView v-else-if="currentView === 'about'" :data="workspace" @navigate="go" />
      <ChangelogView v-else-if="currentView === 'changelog'" :data="workspace" @navigate="go" />
      <NewsView v-else :data="workspace" :tab="currentTab" @navigate="go" />
    </template>

    <div class="disc">
      <p>⚠️ 本项目所有内容仅为基于公开信息的个人研究记录，不构成投资建议、理财建议或交易邀约。市场有风险，投资需谨慎。</p>
      <p>数据留在本机，页面只读取本地文件；应用不保存任何个人持仓或收藏数据。</p>
    </div>
    </div>
  </main>
</div>
</template>
