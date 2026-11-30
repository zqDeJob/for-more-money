<script setup>
import { ref, computed } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })
const emit = defineEmits(['navigate'])

const D = computed(() => props.data.news || {})
const stats = computed(() => ({
  date: D.value.meta?.date || '—',
  items: (D.value.items || []).length,
  clusters: (D.value.clusters || []).length,
  sources: (D.value.sources || []).length,
  issues: (props.data.dailyHistory?.issues || []).length,
  mapTiles: (props.data.mapData?.groups || []).reduce((s, g) => s + (g.included || 0), 0)
}))

const tracks = [
  { key: 'files', name: '本地文件', pitch: '直接读 data/*.js 里的 window.* 全局对象', fit: '本地 AI 编程助手 / 脚本 / 看板', icon: 'M4 4h16v16H4z M8 9h8 M8 13h8 M8 17h5' },
  { key: 'prompt', name: '接入提示词', pitch: '复制一段说明，发给任何对话式 Agent', fit: '任意对话式 AI 助手', icon: 'M4 5h16v11H9l-5 4V5z M8 9h8 M8 12h6' },
  { key: 'write', name: '写入规则', pitch: '按契约写数据文件，刷新页面即生效', fit: '外部采集工具 / 自建 Agent', icon: 'M4 20h16 M6 16l9-9 3 3-9 9H6v-3z M14 6l3 3' },
  { key: 'manifest', name: '机器可读清单', pitch: '项目根目录 AGENTS.md，Agent 打开即读', fit: '能访问项目目录的编码 Agent', icon: 'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7' }
]
const tab = ref('files')
function select(k) { tab.value = k }

const contracts = [
  { path: '投资资讯台/data/资讯数据.js', global: 'NEWS_DATA', desc: '资讯条目、事件聚簇、信源分级与日报正文', fields: 'meta / sources[] / items[] / clusters[] / daily / thresholds', by: '资讯台' },
  { path: '投资资讯台/data/日报历史.js', global: 'DAILY_HISTORY', desc: '往期日报快照，每期自包含可离线回看', fields: 'issues[]', by: '资讯台' },
  { path: '红利日报/data/股息历史.js', global: 'DIVIDEND_HISTORY', desc: '八只红利股每日快照与买入锚点', fields: 'records[]', by: '红利日报' },
  { path: '基金配置台/data/基金数据.js', global: 'FUND_DATA', desc: '六板块现状建议、加减仓榜（主力口径各 TOP 30）、资金流转', fields: 'meta / sectors[] / ranks{add[30],reduce[30]} / transfer[] / notes[]', by: '基金配置台' },
  { path: '关于/data/站点数据.js', global: 'SITE_INFO', desc: '关于页统计、四步流水线与维护者信息', fields: 'hero / stats[] / steps[] / maintainer / disclaimer', by: '手工维护' },
  { path: '大盘云图/data/云图数据.js', global: 'MAP_DATA', desc: '大盘云图快照：指数 / 涨跌分布 / 三类板块', fields: 'version / meta{marketDate,fetchedAt} / indices[] / breadth / groups[]（items 含 amountYi）', by: '抓取快照 · 手工' },
  { path: '黄金之家/data/黄金数据.js', global: 'GOLD_DATA', desc: '黄金之家快照：多品种报价 / 近一年收盘 / 区间统计 / 事件 / 黄金 ETF / 建议', fields: 'version / meta / quotes[] / history{series[]} / stats / events[] / etfs[] / advice', by: '抓取快照 · 手工' }
]

const FILE_CODE = `// 在 Node 里离线读取任意数据文件（不需要浏览器、不需要联网）
const fs = require('fs')
const vm = require('vm')

function readGlobal(path, globalName) {
  const sandbox = { window: {} }
  vm.runInNewContext(fs.readFileSync(path, 'utf8'), sandbox)
  return sandbox.window[globalName]
}

const news = readGlobal('投资资讯台/data/资讯数据.js', 'NEWS_DATA')
console.log(news.meta.date, news.items.length, news.clusters.length)`

const WRITE_CODE = `// 每个数据文件保持「一个 window 全局对象」的整体结构，不要改成 export / JSON
window.NEWS_DATA = {
  version: 1,
  meta: { date: '2026-11-29', weekday: '星期日', generatedAt: '...', marketDate: '...', marketStatus: '休市' },
  thresholds: { T1: 60, 'T1.5': 65, T2: 76 },
  tiers:       { /* T1 / T1.5 / T2 门槛说明 */ },
  categories:  [ /* 四类主题 */ ],
  sources:     [ /* 16 个信源 */ ],
  items:       [ /* 每条含 id/title/date/time/sourceId/tier/category/url/summary/detail/scoreA/scoreB/clusterId/impact */ ],
  clusters:    [ /* 每个含 id/title/trend/digest/itemIds/independentSources/heat */ ],
  daily:       { /* 当日日报正文 */ }
}

// 写完立刻校验语法：npm run check:data
// 各组数据写入各自的文件，不交叉写入。`

const PROMPT = `你是「个人投资工作台」的协作 Agent，请按以下约定接入本项目（纯前端、离线、无后端）。

【项目位置】
以项目根目录（含 package.json、app.html 与 index.html 的目录）为基准，以下路径均为相对路径。
产物：根目录 index.html（file:// 双击即开，勿手改）

【怎么读数据】
数据是包装成 window.* 全局对象的 .js 文件。
- NEWS_DATA        → 投资资讯台/data/资讯数据.js   （meta / sources[] / items[] / clusters[] / daily / thresholds / tiers）
- DAILY_HISTORY    → 投资资讯台/data/日报历史.js   （issues[] 往期日报快照）
- DIVIDEND_HISTORY → 红利日报/data/股息历史.js     （records[] 八只红利股快照）
- FUND_DATA        → 基金配置台/data/基金数据.js   （sectors[] / ranks / transfer[] / notes[]）
- SITE_INFO        → 关于/data/站点数据.js         （hero / stats / steps / maintainer / disclaimer）
- MAP_DATA         → 大盘云图/data/云图数据.js     （meta / indices[] / breadth / groups[]，板块云图抓取快照）
- GOLD_DATA        → 黄金之家/data/黄金数据.js     （meta / quotes[] / history.series[] / stats / events[] / etfs[] / advice，黄金行情离线快照）
Node 里可用 vm.runInNewContext(fs.readFileSync(path,'utf8'), { window:{} }) 离线读取。

【能做什么】
回答热点榜 / AI 日报 / 基金板块 / 红利股 / 大盘云图 / 黄金行情相关问题，复盘评分与口径，生成摘要，协助写新的数据快照或页面。大盘云图与黄金之家都是抓取快照，不是实时行情，不要按实时数据解读。

【硬约束】
1. 只读为主；写入时只改自己的数据文件，不要覆盖其他组的数据文件。
2. 保持 window.XXX = {...} 结构，写完跑 npm run check:data 校验语法。
3. 不联网、不调外部 API、不引入 CDN 或后端，交付物必须能离线打开。
4. 应用不保存持仓；不写入真实持仓 / 密钥 / token，也不要编造行情、评分或事件，取不到就写「数据缺口」。
5. 涨跌配色遵循 A 股习惯：红涨、绿跌。
6. 改数据不必重新构建，刷新页面即可；改 src/ 或 app.html 才需要 npm run build。

【命令】
npm run dev（开发，打开 /app.html） · npm run build（生成单文件 index.html） · npm run check:data（校验数据） · npm run init:data（生成数据模板） · npm run release（追加版本记录）

请先用一两句话确认你读到的最新数据日期与条目数，再开始回答。`

const MANIFEST = `# 个人投资工作台 · 给大模型的极简说明（llms.txt 风格）

> 离线单文件 Vue 3 前端；只读本地 window.* 数据；无后端、无 API、无需 Key。

- 项目：个人投资研究工作台
- 入口：根目录 index.html（file:// 双击即开）
- 数据：7 个 window.* 的 .js 文件 —— NEWS_DATA / DAILY_HISTORY / DIVIDEND_HISTORY / FUND_DATA / SITE_INFO / MAP_DATA / GOLD_DATA
- 读法：Node 里 vm.runInNewContext(fs.readFileSync(path,'utf8'), { window:{} }) 取 window.XXX
- 更新：各组数据写入各自的文件；大盘云图为手工抓取快照；数据更新无需重新构建
- 约束：不联网、不写持仓、不编造数据、写完 npm run check:data、A 股红涨绿跌
- 完整契约：项目根目录 AGENTS.md；人类说明：README.md

## 页面
- 热点榜：3 个 tab —— 热点榜（10 张统一卡片 + 图例 / 热度算法）、今日精选（双次评分过门槛的精选列表）、全部资讯（时间树）
- AI 日报：往期归档 + 三段式决策日报
- 基金市场：六板块现状与建议
- 股票中心：八只标的全景卡片 + 股息历史 + 大盘云图（板块 treemap 快照）+ 股票资讯（收集到的资讯卡片）+ 黄金之家（报价 / 近一年走势 / 区间统计 / 建议）
- Agent 接入 / 关于 / 更新日志 / 数据来源与评分`

function copyText(text, e) {
  const btn = e.currentTarget
  const done = () => {
    const old = btn.textContent
    btn.textContent = '已复制 ✓'
    setTimeout(() => { btn.textContent = old }, 1400)
  }
  const fallback = () => {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    try { document.execCommand('copy'); done() } catch (err) { btn.textContent = '请手动复制' }
    document.body.removeChild(ta)
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, fallback)
  } else fallback()
}
</script>

<template>
<div class="agent-view">
  <div class="page-head">
    <div class="kicker">AGENT 接入 · FOR AGENTS</div>
    <h2>把工作台接进你的 Agent</h2>
    <div class="desc">
      把数据契约、接入方式与硬约束摊开给其他 Agent 看。
      当前 {{ stats.date }} 的数据 —— {{ stats.items }} 条资讯 / {{ stats.clusters }} 个事件 / {{ stats.sources }} 个信源 / {{ stats.issues }} 期日报 / {{ stats.mapTiles }} 个云图板块，全部来自本机文件。
    </div>
  </div>

  <div class="chips">
    <span class="chip"><i></i>本地离线 · 匿名只读</span>
    <span class="chip">数据契约 v1 · 7 个 window.* 文件</span>
    <span class="chip">无需 API Key · 无需联网</span>
    <span class="chip">不保存持仓</span>
  </div>

  <div class="notice">
    接入点是<strong>本地数据文件 + 可复制的接入说明</strong>。下面四种方式读的是同一份数据，按你用的工具选一种即可。完整机器可读契约在项目根目录 <strong>AGENTS.md</strong>。
  </div>

  <!-- 接入方式：track 卡片式选项卡 -->
  <div class="track-tabs" role="tablist" aria-label="接入方式">
    <button v-for="t in tracks" :key="t.key" class="track-card card" :class="{ on: tab === t.key }"
      role="tab" :aria-selected="tab === t.key" @click="select(t.key)">
      <span class="tc-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path :d="t.icon" /></svg></span>
      <b>{{ t.name }}</b>
      <span class="pitch">{{ t.pitch }}</span>
      <span class="fit">{{ t.fit }}</span>
    </button>
  </div>

  <section class="panel card">
    <!-- ① 本地文件 -->
    <template v-if="tab === 'files'">
      <h3 class="ag-sec">数据契约 · 7 个 <code>window.*</code> 文件</h3>
      <div class="table-wrap">
        <table class="contract">
          <thead><tr><th>文件</th><th>全局名</th><th>内容</th><th>主要字段</th><th>更新</th></tr></thead>
          <tbody>
            <tr v-for="c in contracts" :key="c.global">
              <td class="mono">{{ c.path }}</td>
              <td><code>{{ c.global }}</code></td>
              <td>{{ c.desc }}</td>
              <td class="mono dim">{{ c.fields }}</td>
              <td class="dim">{{ c.by }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="ag-sec">离线读取示例</h3>
      <pre class="code">{{ FILE_CODE }}</pre>
      <button class="btn ghost" @click="copyText(FILE_CODE, $event)">复制代码</button>
      <p class="muted small tip">数据文件为 <code>window.XXX = {…}</code> 全局对象；改完刷新页面即可生效，无需重新构建。</p>
    </template>

    <!-- ② 接入提示词 -->
    <template v-else-if="tab === 'prompt'">
      <h3 class="ag-sec">给其他 Agent 的接入提示词</h3>
      <p class="muted small tip">复制下面整段，粘到任意对话式 Agent 的第一条消息里；它会自己按契约读本地数据并守住边界。</p>
      <pre class="code tall">{{ PROMPT }}</pre>
      <button class="btn ghost" @click="copyText(PROMPT, $event)">复制提示词</button>
    </template>

    <!-- ③ 写入规则 -->
    <template v-else-if="tab === 'write'">
      <h3 class="ag-sec">写入约定</h3>
      <ul class="rules">
        <li><b>只写自己的文件</b>：各组数据写入各自的数据文件，不交叉写入。</li>
        <li><b>保持结构</b>：整体仍是 <code>window.XXX = {…}</code>，不要改成 <code>export default</code> 或纯 JSON。</li>
        <li><b>写完校验</b>：<code>npm run check:data</code>；失败要回滚，不留半截文件。</li>
        <li><b>日报历史</b>：按期 <code>unshift</code>，同日 key 去重替换并沿用原期号，每期自包含。</li>
        <li><b>不编造</b>：取不到就写「数据缺口」，不拿估算值凑数；快照要标注抓取日期，别当实时行情。</li>
      </ul>
      <pre class="code">{{ WRITE_CODE }}</pre>
      <button class="btn ghost" @click="copyText(WRITE_CODE, $event)">复制模板</button>
    </template>

    <!-- ④ 机器可读清单 -->
    <template v-else>
      <h3 class="ag-sec">机器可读清单（llms.txt 风格）</h3>
      <p class="muted small tip">项目根目录已有完整的 <a href="./AGENTS.md" target="_blank" rel="noopener">AGENTS.md ↗</a>；下面是极简版，适合贴给只读摘要的 Agent。</p>
      <pre class="code tall">{{ MANIFEST }}</pre>
      <button class="btn ghost" @click="copyText(MANIFEST, $event)">复制清单</button>
    </template>
  </section>

  <div class="grid two ag-foot">
    <div class="card">
      <h3 class="ag-sec">接入资源</h3>
      <ul class="res">
        <li><a href="./AGENTS.md" target="_blank" rel="noopener">AGENTS.md ↗</a><span>完整机器可读契约（项目根目录）</span></li>
        <li><a href="./README.md" target="_blank" rel="noopener">README.md ↗</a><span>人类完整说明与目录速查</span></li>
        <li><code>src/utils/data.js</code><span>运行时加载 7 个数据文件的入口</span></li>
        <li><code>大盘云图/data/云图数据.js</code><span>大盘云图板块快照（指数 / 涨跌分布 / 三类板块）</span></li>
        <li><code>关于/data/站点数据.js</code><span>流水线、统计与维护者信息</span></li>
      </ul>
    </div>
    <div class="card">
      <h3 class="ag-sec">边界与隐私</h3>
      <ul class="res plain">
        <li>只读本地文件，不联网、不调外部 API、不需要 Key</li>
        <li>无后端 / 无数据库 / 无账号系统</li>
        <li>外部信息源为构建前抓取的离线快照，非实时行情</li>
        <li>应用不保存持仓；浏览器 localStorage 只有 <code>fmh-theme</code></li>
        <li>不写入真实持仓、密钥、token；不编造行情与评分</li>
        <li>页面内容仅为个人研究记录，不构成投资建议</li>
      </ul>
    </div>
  </div>

  <div class="cross-links">
    <button class="btn ghost" @click="emit('navigate', 'about')">看关于 →</button>
    <button class="btn ghost" @click="emit('navigate', 'news.sources')">信源分级与评分 →</button>
    <button class="btn ghost" @click="emit('navigate', 'changelog')">更新日志 →</button>
  </div>
</div>
</template>

<style scoped>
.agent-view .page-head .desc{line-height:1.8;max-width:64em}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}
.chip{display:inline-flex;align-items:center;gap:6px;font-size:10.5px;padding:4px 11px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink-2)}
.chip i{width:6px;height:6px;border-radius:50%;background:var(--accent);display:inline-block}
.notice strong{color:var(--accent)}

.track-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:16px}
.track-card{text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:5px;padding:14px;border:1px solid var(--line);transition:border-color .15s,background .15s,transform .15s}
.track-card:hover{transform:translateY(-2px);border-color:var(--accent)}
.track-card.on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);background:var(--accent-soft)}
.tc-icon{width:30px;height:30px;border-radius:var(--radius-control);display:inline-flex;align-items:center;justify-content:center;background:var(--bg-sunk);color:var(--muted);margin-bottom:4px}
.tc-icon svg{width:17px;height:17px;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.track-card.on .tc-icon{background:var(--accent);color:var(--on-solid)}
.track-card b{font-size:13px;color:var(--ink)}
.pitch{font-size:11.5px;color:var(--ink-2);line-height:1.6}
.fit{font-size:10.5px;color:var(--muted);line-height:1.5}

.panel{padding:18px 20px}
.ag-sec{font-size:15px;color:var(--ink);margin:0 0 12px;font-weight:700}
.ag-sec:not(:first-child){margin-top:22px;padding-top:16px;border-top:1px solid var(--line-soft)}
.table-wrap{overflow-x:auto}
.contract{width:100%;border-collapse:collapse;font-size:11.5px;min-width:720px}
.contract th{text-align:left;font-size:10.5px;color:var(--muted);font-weight:700;padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}
.contract td{padding:9px 10px;border-bottom:1px solid var(--line-soft);color:var(--ink-2);vertical-align:top;line-height:1.6}
.contract tr:last-child td{border-bottom:0}
.contract td:nth-child(2){white-space:nowrap}
.dim{color:var(--muted)}
code,.mono,.code{font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",monospace}
code{font-size:11px;background:var(--bg-sunk);border:1px solid var(--line-soft);border-radius:4px;padding:1px 5px;color:var(--accent)}
.mono{font-size:10.5px}
.code{display:block;background:var(--bg-sunk);border:1px solid var(--line-soft);border-radius:var(--radius-control);padding:13px 15px;font-size:11px;line-height:1.75;color:var(--ink-2);white-space:pre-wrap;word-break:break-word;overflow-x:auto;margin:0 0 12px}
.code.tall{max-height:340px;overflow-y:auto}
.tip{line-height:1.8;margin:12px 0 0}
.rules{margin:0 0 16px;padding-left:18px;font-size:12.5px;line-height:1.95;color:var(--ink-2)}
.rules code{font-size:10.5px}
.ag-foot{margin-top:16px}
.ag-foot .card{padding:16px 18px}
.res{list-style:none;margin:0;padding:0;font-size:11.5px}
.res li{display:flex;flex-direction:column;gap:2px;padding:8px 0;border-bottom:1px solid var(--line-soft)}
.res li:last-child{border-bottom:0}
.res li a,.res li code{color:var(--accent);font-weight:700}
.res li span,.res.plain li{color:var(--muted);line-height:1.7}
.res.plain li{padding:6px 0}
.cross-links{display:flex;gap:9px;flex-wrap:wrap;margin:18px 0 4px}
@media(max-width:980px){.track-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.track-tabs{grid-template-columns:minmax(0,1fr)}.grid.two{grid-template-columns:minmax(0,1fr)}}
</style>
