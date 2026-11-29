<script setup>
import { computed, ref, watch } from 'vue'
import { num, pct, cls } from '../utils/format.js'
import FeaturedFeed from '../components/FeaturedFeed.vue'

const props = defineProps({
  data: { type: Object, required: true },
  tab: { type: String, default: 'feed' }
})
const emit = defineEmits(['navigate'])

// 资讯台内部视图
const navTabs = [
  { key: 'feed', label: '今日精选' },
  { key: 'all', label: '全部动态' },
  { key: 'events', label: '事件聚簇' },
  { key: 'sources', label: '信源与评分' }
]

const activeTab = ref(props.tab || 'feed')
watch(() => props.tab, (v) => { if (v) activeTab.value = v })

function selectTab(key) {
  activeTab.value = key
  emit('navigate', 'news.' + key)
}

// ===== 数据入口（全部来自 props） =====
const D = computed(() => props.data.news || {})
const meta = computed(() => D.value.meta || {})
const daily = computed(() => D.value.daily || {})
const thresholds = computed(() => D.value.thresholds || {})
const tiers = computed(() => D.value.tiers || {})
const categories = computed(() => D.value.categories || [])
const items = computed(() => D.value.items || [])
const clusters = computed(() => D.value.clusters || [])
const sources = computed(() => D.value.sources || [])

const dividend = computed(() => props.data.dividend || null)
const fundData = computed(() => props.data.fund || null)
const snap = computed(() => {
  const rs = dividend.value && dividend.value.records
  return rs && rs.length ? rs[0] : null
})
const fundSectors = computed(() => (fundData.value && fundData.value.sectors) || [])
const fundDate = computed(() => (fundData.value && fundData.value.meta && fundData.value.meta.marketDate) || '')

// ===== 评分口径 =====
function total(x) { return (x.scoreA || 0) + (x.scoreB || 0) }
function threshold(x) { return 2 * (thresholds.value[x.tier] || 0) }
function passed(x) { return total(x) >= threshold(x) }
function avg(x) { return Math.floor(total(x) / 2) }
function tierCls(t) { return t === 'T1' ? 'tier-T1' : (t === 'T1.5' ? 'tier-T15' : 'tier-T2') }
function impactCls(v) { return v === '利好' ? 'good' : (v === '利空' ? 'bad' : 'flat') }
function trendLabel(t) { return t === 'up' ? '上升' : (t === 'new' ? '新' : '持平') }

const CODE_NAMES = {
  '600036': '招行', '601318': '平安', '600941': '移动', '601088': '神华',
  '600900': '长电', '600938': '海油', '000651': '格力', '000333': '美的'
}
function codeName(c) { return CODE_NAMES[c] || c }
function relatedText(arr) { return (arr || []).map(codeName).join('、') || '—' }
function catName(k) {
  const c = categories.value.find((x) => x.key === k)
  return c ? c.name : k
}
function srcName(id) {
  const s = sources.value.find((x) => x.id === id)
  return s ? s.name : id
}
function itemById(id) { return items.value.find((x) => x.id === id) }
function eventOf(x) { return x.clusterId ? clusters.value.find((c) => c.id === x.clusterId) : null }

// ===== 今日精选 =====
// selected 供页面统计条使用
const selected = computed(() => items.value.filter(passed))

const stats = computed(() => {
  const cnt = (t) => items.value.filter((x) => x.tier === t).length
  return [
    { label: '采集条目', value: items.value.length, note: '四类信源' },
    { label: '入选精选', value: selected.value.length, note: '双次过门槛' },
    { label: '落选', value: items.value.length - selected.value.length, note: '仅留全部动态' },
    { label: '事件聚簇', value: clusters.value.length, note: '按独立信源计热度' },
    { label: '分级分布', value: `T1 ${cnt('T1')} / T1.5 ${cnt('T1.5')} / T2 ${cnt('T2')}`, note: '官方一手占多数', dist: true }
  ]
})

// ===== 热点事件 =====
const events = computed(() => clusters.value.map((c) => ({
  ...c,
  linked: (c.itemIds || []).map(itemById).filter(Boolean)
})))

// ===== AI 决策日报 ① ② ③ ④ =====
function actionOfStock(s) {
  const p = Number(s.pbPct)
  if (p < 30) return { label: '分批加仓', cls: '', note: 'PB 分位＜30%，安全边际较高' }
  if (p > 70) return { label: '逢高减仓', cls: 'cut', note: 'PB 分位＞70%，持有者可减、未持有者不追' }
  return { label: '持有观察', cls: 'hold', note: '估值居中，等价格到位再动' }
}
const stockActions = computed(() => (snap.value && snap.value.stocks ? snap.value.stocks : []).map((s) => ({ s, a: actionOfStock(s) })))

function toneCls(tone) { return tone === 'pos' ? 'add' : (tone === 'neg' ? 'cut' : 'hold') }

const headline = computed(() => itemById(daily.value.headline))
const highlights = computed(() => (daily.value.highlights || []).map(itemById).filter(Boolean))
const daySections = computed(() => (daily.value.sections || []).map((s) => ({
  title: s.title,
  items: (s.items || []).map(itemById).filter(Boolean)
})))
const briefs = computed(() => (daily.value.briefs || []).map(itemById).filter(Boolean))

// ===== 信源与评分 =====
const thresholdRows = computed(() => Object.keys(thresholds.value).map((t) => ({
  t,
  info: tiers.value[t] || {},
  threshold: thresholds.value[t],
  total: 2 * thresholds.value[t],
  count: items.value.filter((x) => x.tier === t).length
})))
const sourceRows = computed(() => sources.value.map((s) => ({
  ...s,
  count: items.value.filter((x) => x.sourceId === s.id).length
})))
</script>

<template>
<div class="news-view">
  <!-- 页头 -->
  <div class="page-head">
    <div class="kicker">INTELLIGENCE DESK · DAILY</div>
    <h2>投资资讯台 · 四源采集与双次评分</h2>
    <div class="desc">持仓公告 · 宏观政策 · 行业资金 · 全球市场 ｜ 每条资料独立打两次分，按信源分级门槛决定入选</div>
    <div class="stamp">
      <span>{{ meta.date }} {{ meta.weekday }}</span>
      <span>行情截面 {{ meta.marketDate }}</span>
      <span class="hot">{{ meta.marketStatus }}</span>
      <span>生成于 {{ meta.generatedAt }}</span>
    </div>
  </div>

  <!-- 导语 -->
  <div class="notice">
    <strong>今日结论：</strong>{{ daily.introduction }}
    <br><span class="lead-sub">{{ meta.windowText }}</span>
  </div>

  <!-- 概览数字 -->
  <div class="stats">
    <div v-for="s in stats" :key="s.label" class="stat" :class="{ dist: s.dist }">
      <div class="label">{{ s.label }}</div>
      <div class="value">{{ s.value }}</div>
      <div class="note">{{ s.note }}</div>
    </div>
  </div>

  <!-- 内部标签页 -->
  <div class="tabs">
    <button v-for="t in navTabs" :key="t.key" class="tab" :class="{ active: activeTab === t.key }" @click="selectTab(t.key)">
      {{ t.label }}
    </button>
    <span class="tab-spacer"></span>
    <button class="tab jump" @click="emit('navigate', 'news.hot')">热点榜 ↗</button>
    <button class="tab jump" @click="emit('navigate', 'news.daily')">AI 日报与往期 ↗</button>
  </div>

  <!-- ① 今日精选（共享组件，热点榜的精选 tab 同一份渲染） -->
  <section v-show="activeTab === 'feed'">
    <FeaturedFeed :data="props.data" @select-event="selectTab('events')" />
  </section>

  <!-- ② 全部动态 -->
  <section v-show="activeTab === 'all'">
    <div class="tip">全部动态列出所有通过预筛的资料，含未过评分门槛的条目（标注"落选"）。搜索和筛选不受门槛限制。</div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>时间</th><th>标题</th><th>类别</th><th>分级</th><th class="num">双次和</th><th class="num">门槛</th><th>判定</th><th>关联标的</th></tr>
        </thead>
        <tbody>
          <tr v-for="x in items" :key="x.id">
            <td>{{ x.date }}</td>
            <td><a :href="x.url" target="_blank" rel="noopener">{{ x.title }} ↗</a></td>
            <td>{{ catName(x.category) }}</td>
            <td><span class="tier" :class="tierCls(x.tier)">{{ x.tier }}</span></td>
            <td class="num">{{ total(x) }}</td>
            <td class="num">{{ threshold(x) }}</td>
            <td :class="passed(x) ? 'pass' : 'fail'">{{ passed(x) ? '入选' : '落选' }}</td>
            <td>{{ relatedText(x.related) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- ③ 热点事件 -->
  <section v-show="activeTab === 'events'">
    <div class="tip">热度按同一件事的独立信源数计算，不是单条新闻的阅读量。同一事件的多家报道折成一个卡片，点标题可跳转回原报道。</div>
    <div class="events">
      <div v-for="c in events" :key="c.id" class="event card">
        <div class="eh">
          <h3>{{ c.title }}</h3>
          <span class="heat">热度 {{ c.heat }}<br><span class="trend" :class="'trend-' + c.trend">{{ trendLabel(c.trend) }}</span></span>
        </div>
        <div class="bar"><i :style="{ width: c.heat + '%' }"></i></div>
        <div class="digest">{{ c.digest }}</div>
        <div class="links">
          {{ c.heatNote }}<br>独立信源 {{ c.independentSources }} 个 · 关联 {{ c.linked.length }} 条<br>
          <template v-for="x in c.linked" :key="x.id">
            <a :href="x.url" target="_blank" rel="noopener">{{ x.id }} {{ x.title.slice(0, 26) }}…↗</a><br>
          </template>
        </div>
      </div>
    </div>
  </section>

  <!-- ④ AI 决策日报（保持四段顺序） -->
  <section v-show="activeTab === 'daily'">
    <div class="daily card">
      <div class="dl-head">
        <div class="kicker">DAILY BRIEF · {{ daily.status }}</div>
        <h3>{{ daily.date }} {{ daily.weekday }} AI 决策日报</h3>
        <div class="sub muted">{{ meta.sourceText }}</div>
      </div>
      <div class="intro">{{ daily.introduction }}</div>

      <!-- ① 持仓股票今日行情 -->
      <div class="block">
        <div class="bhead"><span class="bno">①</span><h4>持仓股票 · 今日行情</h4></div>
        <p class="bsub">
          <template v-if="snap">{{ snap.marketDate }} 收盘 · {{ snap.marketStatus }} · 共 {{ snap.stocks.length }} 只 · 数据源：红利观察</template>
          <template v-else>数据缺口，未获取</template>
        </p>
        <div v-if="snap" class="table-wrap mkt-wrap">
          <table class="mkt">
            <thead><tr><th>标的</th><th class="num">现价</th><th class="num">涨跌</th><th class="num">股息率</th><th class="num">PB 分位</th><th>原始信号</th></tr></thead>
            <tbody>
              <tr v-for="s in snap.stocks" :key="s.code">
                <td><b>{{ s.name }}</b> <span class="muted">{{ s.code }}</span></td>
                <td class="num">{{ num(s.price) }}</td>
                <td class="num" :class="cls(s.change)">{{ pct(s.change) }}</td>
                <td class="num">{{ num(s.yield) }}%</td>
                <td class="num">{{ s.pbPct }}%</td>
                <td>{{ s.signal }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="tip">数据缺口，未获取</div>
      </div>

      <!-- ② 股票加减仓判断 -->
      <div class="block">
        <div class="bhead"><span class="bno">②</span><h4>股票 · 加仓 / 减仓判断</h4></div>
        <p class="bsub">数据截面 {{ (snap && snap.marketDate) || '未获取' }} · 按 PB 历史分位推导：＜30% 分批加仓 · 30–70% 持有观察 · ＞70% 逢高减仓。括号保留原始信号与买入锚点，不是成交指令。</p>
        <div v-if="snap" class="sig-grid">
          <div v-for="row in stockActions" :key="row.s.code" class="sig" :class="row.a.cls">
            <span class="act" :class="'act-' + (row.a.cls || 'add')">{{ row.a.label }}</span>
            <b>{{ row.s.name }}</b> {{ num(row.s.price) }} 元
            <div class="meta">原始信号：{{ row.s.signal }}　｜　锚点：{{ row.s.anchor }}<br>{{ row.a.note }}</div>
          </div>
        </div>
        <div v-else class="tip">数据缺口，未获取</div>
      </div>

      <!-- ③ 基金六板块加减仓 -->
      <div class="block">
        <div class="bhead"><span class="bno">③</span><h4>基金 · 六板块加减仓</h4></div>
        <p class="bsub">
          <template v-if="fundSectors.length">{{ fundDate }} 数据截面 · 建议依据 ETF 资金流向，非成交指令 · 数据源：基金配置台</template>
          <template v-else>数据缺口，未获取</template>
        </p>
        <div v-if="fundSectors.length" class="fund-grid">
          <div v-for="s in fundSectors" :key="s.key" class="fund">
            <div class="ft">
              <span class="act" :class="'act-' + toneCls((s.advice || {}).tone)">{{ (s.advice || {}).action || '观望' }}</span>
              {{ s.name }}
            </div>
            {{ (s.advice || {}).title || '' }}
            <div class="fr">触发：{{ (s.advice || {}).trigger || '未获取' }}<br>资金：{{ (s.advice || {}).flow || '未获取' }}</div>
          </div>
        </div>
        <div v-else class="tip">数据缺口，未获取</div>
      </div>

      <!-- ④ 今日新闻（放最后作背景） -->
      <div class="block">
        <div class="bhead"><span class="bno">④</span><h4>今日新闻 · 事件与背景</h4></div>
        <p class="bsub">当日通过双次评分门槛的精选资讯，按日报规则编排。新闻只作背景，不替代上面的加减仓判断。</p>
        <h4>头条</h4>
        <div v-if="headline" class="headline"><b>{{ headline.title }}</b><br>{{ headline.summary }}</div>
        <h4>今日看点</h4>
        <div class="hl-list">
          <div v-for="x in highlights" :key="x.id" class="hl"><b>{{ x.id }}</b> {{ x.title }}</div>
        </div>
        <template v-for="sec in daySections" :key="sec.title">
          <h4>{{ sec.title }}</h4>
          <div v-for="x in sec.items" :key="x.id" class="sec">· {{ x.title }}</div>
        </template>
        <h4>快讯</h4>
        <div class="briefs">
          <template v-for="x in briefs" :key="x.id">· {{ x.title }}<br></template>
        </div>
        <div class="tip">{{ daily.note }}</div>
      </div>
    </div>
  </section>

  <!-- ⑤ 信源与评分 -->
  <section v-show="activeTab === 'sources'">
    <h3 class="section" style="margin-top: 8px">评分口径</h3>
    <div class="tip">
      <strong>机制说明：</strong>同一条资料由两次独立判断分别打 0–100 分（scoreA / scoreB），两分之和不低于「2 × 该信源分级门槛」才进精选，页面显示的是两分均值（向下取整）。理由 A / B 分别对应两次判断的关注点，全部公开可核对。{{ meta.caveat }}
    </div>
    <div class="table-wrap" style="margin-bottom: 22px">
      <table>
        <thead><tr><th>信源分级</th><th>含义</th><th class="num">双次和门槛</th><th>说明</th></tr></thead>
        <tbody>
          <tr v-for="r in thresholdRows" :key="r.t">
            <td><span class="tier" :class="tierCls(r.t)">{{ r.info.label || r.t }}</span></td>
            <td>{{ r.info.desc }}</td>
            <td class="num">{{ r.total }}</td>
            <td>当期 {{ r.count }} 条，平均门槛 {{ r.threshold }} 分</td>
          </tr>
        </tbody>
      </table>
    </div>
    <h3 class="section">信源清单</h3>
    <div class="table-wrap">
      <table>
        <thead><tr><th>信源</th><th>分级</th><th>类型</th><th>抓取频率</th><th>当期供稿</th></tr></thead>
        <tbody>
          <tr v-for="s in sourceRows" :key="s.id">
            <td>{{ s.name }}</td>
            <td><span class="tier" :class="tierCls(s.tier)">{{ s.tier }}</span></td>
            <td>{{ s.kind }}</td>
            <td>{{ s.interval }}</td>
            <td class="num">{{ s.count }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</div>
</template>

<style scoped>
/* 单一青碧强调 + 中性灰，无渐变 */
.news-view .stats{grid-template-columns:repeat(5,minmax(0,1fr))}
.tab-spacer{flex:1}
.tab.jump{border-style:dashed;color:var(--accent)}
.tab.jump:hover{background:var(--accent-soft);border-style:solid}
.stat.dist .value{font-size:15px;padding-top:6px}
.stamp{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.stamp span{font-size:11px;padding:3px 10px;border-radius:999px;background:var(--bg-sunk);color:var(--accent)}
.stamp .hot{background:var(--up);color:var(--on-solid)}
.lead-sub{font-size:11.5px;opacity:.8}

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
.tip{font-size:11.5px;color:var(--muted);background:var(--bg-sunk);padding:10px 13px;border-radius:var(--radius-control);margin:12px 0}
.tip strong{color:var(--accent)}
.pass{color:var(--down);font-weight:700}
.fail{color:var(--up);font-weight:700}

.events{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.event .eh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px}
.event h3{font-size:14px;margin:0;color:var(--accent)}
.heat{font-size:11px;font-weight:700;color:var(--up);white-space:nowrap}
.bar{height:5px;background:var(--bg-sunk);border-radius:3px;margin:6px 0 9px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--accent)}
.event .digest{font-size:12px;margin-bottom:9px}
.event .links{font-size:11px;color:var(--muted);line-height:1.9}
.trend{font-size:10px;padding:1px 7px;border-radius:999px;background:var(--bg-sunk);color:var(--muted)}
.trend.trend-up{background:var(--up-soft);color:var(--up)}
.trend.trend-new{background:var(--down-soft);color:var(--down)}

.daily .dl-head{border-bottom:2px solid var(--accent);padding-bottom:12px;margin-bottom:16px}
.daily .dl-head .kicker{color:var(--accent)}
.daily h3{font-size:19px;color:var(--accent);margin:6px 0}
.daily .intro{background:var(--bg-sunk);padding:12px 14px;border-radius:var(--radius-control);font-size:13px;margin-bottom:18px}
.daily h4{font-size:13px;color:var(--accent);margin:18px 0 8px}
.daily .headline{padding:12px 14px;border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:var(--radius-control)}
.daily .headline b{color:var(--accent);font-size:14px}
.hl-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.hl{padding:9px 11px;background:var(--bg-sunk);border-radius:var(--radius-control);font-size:12px}
.sec{font-size:12px;margin-bottom:6px}
.briefs{font-size:11.5px;color:var(--muted);line-height:1.9}
.block{border-top:1px solid var(--line);padding-top:14px;margin-top:20px}
.bhead{display:flex;align-items:baseline;gap:9px;margin-bottom:2px}
.bno{font-family:Georgia,serif;font-size:22px;color:var(--accent);line-height:1}
.bhead h4{margin:0;font-size:16px;color:var(--accent)}
.bsub{font-size:11px;color:var(--muted);margin:0 0 11px;line-height:1.6}
.mkt-wrap table.mkt{width:100%;border-collapse:collapse;font-size:12px}
table.mkt th{text-align:left;color:var(--muted);font-weight:500;border-bottom:1px solid var(--line);padding:7px 6px;white-space:nowrap}
table.mkt td{padding:7px 6px;border-bottom:1px solid var(--line-soft)}
table.mkt td.num{text-align:right;font-variant-numeric:tabular-nums}
.act{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;color:var(--on-solid);white-space:nowrap}
.act-add{background:var(--up)}
.act-hold{background:var(--bg-sunk);border:1px solid var(--line-soft);color:var(--muted)}
.act-cut{background:var(--down)}
.sig-grid,.fund-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.sig{padding:10px 12px;border:1px solid var(--line);border-left:3px solid var(--up);border-radius:var(--radius-control);font-size:12px}
.sig.cut{border-left-color:var(--down)}
.sig.hold{border-left-color:var(--line-strong)}
.sig b{color:var(--ink)}
.sig .meta{color:var(--muted);font-size:11px;margin-top:4px;line-height:1.6}
.fund{padding:10px 12px;background:var(--bg-sunk);border-radius:var(--radius-control);font-size:12px}
.fund .ft{color:var(--accent);font-weight:700;margin-bottom:3px}
.fund .fr{color:var(--muted);font-size:11px;line-height:1.6;margin-top:4px}

@media(max-width:1100px){.news-view .stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:820px){.events,.hl-list,.sig-grid,.fund-grid{grid-template-columns:minmax(0,1fr)}}
</style>
