<script setup>
import { computed, ref, watch } from 'vue'
import MarketMap from '../components/MarketMap.vue'
import GoldHome from '../components/GoldHome.vue'

const props = defineProps({
  data: { type: Object, default: () => ({}) },
  tab: { type: String, default: 'home' }
})
const emit = defineEmits(['navigate'])

const tabs = [
  { key: 'home', label: '红利总览' },
  { key: 'history', label: '股息历史' },
  { key: 'map', label: '大盘云图' },
  { key: 'info', label: '股票资讯' },
  { key: 'gold', label: '黄金之家' }
]

// 本页 tab：红利总览 / 股息历史 / 大盘云图 / 股票资讯 / 黄金之家；旧 key 回落到总览
const VALID_TABS = ['home', 'history', 'map', 'info', 'gold']
const activeTab = ref(VALID_TABS.includes(props.tab) ? props.tab : 'home')
watch(() => props.tab, (v) => { activeTab.value = VALID_TABS.includes(v) ? v : 'home' })

function switchTab(key) {
  activeTab.value = key
  emit('navigate', 'dividend.' + key)
}

const head = computed(() => activeTab.value === 'gold'
  ? { kicker: 'GOLD HOME · 黄金之家', title: '黄金 · 行情与历史', desc: '国际 / 国内金价 · 现货金近一年走势 · 区间统计 · 操作建议' }
  : { kicker: 'STOCK CENTER · 股票中心', title: '八只红利资产 · 股息分析', desc: '招商银行 · 中国移动 · 中国神华 · 中国平安 · 长江电力 · 中国海油 · 格力电器 · 美的集团' })

// 全部数据来自 props.data.dividend（window.DIVIDEND_HISTORY）
const dividend = computed(() => (props.data && props.data.dividend) || {})
const version = computed(() => dividend.value.version || 1)
const records = computed(() => {
  const list = dividend.value.records
  if (!Array.isArray(list)) return []
  return list.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
})
const latest = computed(() => records.value[0] || null)
const stocks = computed(() => (latest.value && Array.isArray(latest.value.stocks)) ? latest.value.stocks : [])

function chgCls(v) {
  const n = Number(v)
  return n > 0 ? 'up' : n < 0 ? 'down' : ''
}
function chgFmt(v) {
  const n = Number(v)
  return (n > 0 ? '+' : '') + n.toFixed(2) + '%'
}
function fixed(v, d = 2) {
  if (v === null || v === undefined || v === '') return '—'
  return Number(v).toFixed(d)
}
function shortDate(d) {
  return d ? String(d).slice(5).replace('-', '月') + '日' : ''
}
function barWidth(v) {
  const n = Number(v)
  return Math.max(0, Math.min(100, isNaN(n) ? 0 : n)) + '%'
}
function levelClass(level) {
  return level === 'cheap' ? 'lv-cheap' : level === 'expensive' ? 'lv-expensive' : 'lv-mid'
}
function levelLabel(level) {
  return level === 'cheap' ? '低位' : level === 'expensive' ? '高位' : '中性'
}

// —— 股息优选：页面估算口径（非机构评级，完整评分以数据文件为准）——
function scoreYield(y) {
  const v = Number(y)
  if (v >= 6) return 30
  if (v >= 5) return 26
  if (v >= 4.5) return 22
  if (v >= 4) return 18
  if (v >= 3.5) return 14
  return 8
}
function scoreCertainty(signal) {
  const s = signal || ''
  if (s.includes('承诺')) return 25
  if (s.includes('稳定') || s.includes('分红')) return 22
  if (s.includes('回购')) return 20
  if (s.includes('下行') || s.includes('承压')) return 12
  return 18
}
function scoreValue(pbPct) {
  const v = Number(pbPct)
  if (v < 20) return 25
  if (v < 40) return 20
  if (v < 60) return 15
  if (v < 80) return 10
  if (v <= 95) return 5
  return 0
}
function scoreProfit(signal) {
  const s = signal || ''
  if (s.includes('向上')) return 20
  if (s.includes('承压')) return 12
  if (s.includes('下行')) return 8
  return 16
}
function rankOf(total) {
  return total >= 80 ? '优选' : total >= 65 ? '关注' : '观察'
}
function rankClass(rank) {
  return rank === '优选' ? 'rk-a' : rank === '关注' ? 'rk-b' : 'rk-c'
}

const scored = computed(() => stocks.value.map(s => {
  const sy = scoreYield(s.yield)
  const sc = scoreCertainty(s.signal)
  const sv = scoreValue(s.pbPct)
  const sp = scoreProfit(s.signal)
  const total = sy + sc + sv + sp
  return { ...s, sy, sc, sv, sp, total, rank: rankOf(total) }
}).sort((a, b) => b.total - a.total))

// 历史：按日期分组
const groups = computed(() => {
  const out = []
  records.value.forEach(r => {
    const last = out[out.length - 1]
    if (last && last.date === r.date) last.items.push(r)
    else out.push({ date: r.date, weekday: r.weekday || '', items: [r] })
  })
  return out
})

// —— 股票资讯：投资资讯台收集到的入选条目 ——
const news = computed(() => (props.data && props.data.news) || {})
const infoScope = ref('all')
const infoCategories = computed(() => [
  { key: 'all', name: '全部' },
  ...(news.value.categories || []).map(c => ({ key: c.key, name: c.name }))
])
const infoItems = computed(() => (news.value.items || [])
  .filter(x => infoScope.value === 'all' || x.category === infoScope.value)
  .slice()
  .sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))))
function catName(k) {
  const c = (news.value.categories || []).find(x => x.key === k)
  return c ? c.name : k
}
function srcName(id) {
  const s = (news.value.sources || []).find(x => x.id === id)
  return s ? s.name : id
}
const codeName = computed(() => {
  const m = {}
  stocks.value.forEach(s => { m[s.code] = s.name })
  return m
})
function relatedNames(x) {
  return (x.related || []).map(c => codeName.value[c] || c)
}

// —— 大盘云图：stocklibs 盘面 / 板块抓取快照（window.MAP_DATA）——
const mapData = computed(() => (props.data && props.data.mapData) || {})
const goldData = computed(() => (props.data && props.data.gold) || {})
</script>

<template>
<section>
  <div class="page-head">
    <div class="kicker">{{ head.kicker }}</div>
    <h2>{{ head.title }}</h2>
    <div class="desc">{{ head.desc }}</div>
  </div>

  <div class="tabs">
    <button v-for="t in tabs" :key="t.key" class="tab" :class="{ active: activeTab === t.key }"
      @click="switchTab(t.key)">{{ t.label }}</button>
  </div>

  <!-- ============ 红利总览 ============ -->
  <template v-if="activeTab === 'home'">
    <div v-if="latest" class="lead-box">
      <strong>今日概览：</strong>{{ latest.conclusion }} {{ latest.note }}
    </div>
    <div v-if="latest" class="small muted" style="margin-bottom:16px">
      数据源截面：{{ latest.marketDate }} 收盘
      <template v-if="latest.marketStatus"> ｜ {{ latest.marketStatus }}</template>
    </div>
    <div v-if="!latest" class="empty">暂无红利数据。</div>

    <h3 class="section">八只跟踪标的 · 全景</h3>
    <div class="card" style="margin-bottom:14px">
      <div class="hd-row">
        <b>评分 / 行情 / 估值 / 锚点，一只一张卡片</b>
        <span class="small muted">页面估算，完整评分以数据文件为准；非机构评级，也非买卖指令</span>
      </div>
      <div class="rule-box small muted">
        <b>四维评分（满分 100）：</b>股息率吸引力 30 ＋ 分红确定性 25 ＋ 估值安全边际 25（PB 分位越低越高）＋ 盈利趋势 20。
        <b>≥80 优选 / 65–79 关注 / &lt;65 观察。</b>按总分排序。
      </div>
    </div>
    <div v-if="scored.length" class="grid two stock-grid">
      <article v-for="(s, i) in scored" :key="s.code" class="card stock-card">
        <div class="sc-head">
          <span class="rk">{{ i + 1 }}</span>
          <div class="sc-name"><b>{{ s.name }}</b><span class="small muted">{{ s.code }}</span></div>
          <span class="tag" :class="rankClass(s.rank)">{{ s.rank }} · {{ s.total }} 分</span>
        </div>
        <div class="sc-nums">
          <div><span>现价</span><b>{{ fixed(s.price) }}</b></div>
          <div><span>涨跌</span><b :class="chgCls(s.change)">{{ chgFmt(s.change) }}</b></div>
          <div><span>股息率</span><b>{{ fixed(s.yield) }}%</b></div>
          <div><span>PB</span><b>{{ fixed(s.pb) }}×</b></div>
        </div>
        <div class="sc-bar">
          <div class="sc-bar-label">
            <span>PB 历史分位</span>
            <span>{{ fixed(s.pbPct, 0) }}% <span class="level-pill" :class="levelClass(s.level)">{{ levelLabel(s.level) }}</span></span>
          </div>
          <div class="bar-track"><div class="bar-fill" :class="levelClass(s.level)" :style="{ width: barWidth(s.pbPct) }"></div></div>
        </div>
        <div class="sc-score small muted">评分拆解：股息率 {{ s.sy }} · 确定性 {{ s.sc }} · 估值 {{ s.sv }} · 盈利 {{ s.sp }}</div>
        <div class="sc-signal"><span class="sc-lbl">原始信号</span>{{ s.signal }}</div>
        <div class="sc-anchor"><span class="sc-lbl">买入锚点</span>{{ s.anchor || '—' }}</div>
      </article>
    </div>
    <div v-else class="empty">暂无标的快照。</div>
    <p class="small muted">股息率为 TTM，与预测年度股息率口径不同，不可直接混用。</p>

    <h3 class="section">新发现 · 观察池</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>#</th><th>标的</th><th class="num">现价</th><th class="num">股息率</th><th class="num">PE / PB</th><th class="num">总分</th><th>为什么值得看</th></tr>
        </thead>
        <tbody>
          <tr><td>1</td><td><b>兴业银行</b><br><span class="small muted">601166.SH</span></td><td class="num">20.13</td><td class="num">5.30%</td><td class="num">5.67× / 0.50×</td><td class="num rk-b" style="font-weight:700">76</td><td class="small muted">纯债券替代型：PB 仅 0.50、PE 5.67；代价是净利 −3.8%，成长性弱</td></tr>
          <tr><td>2</td><td><b>中国石油</b><br><span class="small muted">601857.SH</span></td><td class="num">12.51</td><td class="num">4.08%</td><td class="num">12.36× / 1.40×</td><td class="num rk-b" style="font-weight:700">71</td><td class="small muted">中期派息 2.60 元/10 股同比提高，前三季净利 +21.9%，分红与业绩匹配最好</td></tr>
          <tr><td>3</td><td><b>工商银行</b><br><span class="small muted">601398.SH</span></td><td class="num">9.10</td><td class="num">3.52%</td><td class="num">8.44× / 0.81×</td><td class="num rk-b" style="font-weight:700">70</td><td class="small muted">连续 8 期派息不间断、净利 +5.8%；股息率不高，胜在稳</td></tr>
          <tr><td>4</td><td><b>建设银行</b><br><span class="small muted">601939.SH</span></td><td class="num">12.41</td><td class="num">3.13%</td><td class="num">9.13× / 0.88×</td><td class="num rk-c" style="font-weight:700">64</td><td class="small muted">派息逐阶抬升，但年内已涨 36.7%，股息率被压到 3.13%</td></tr>
          <tr><td>5</td><td><b>农业银行</b><br><span class="small muted">601288.SH</span></td><td class="num">7.86</td><td class="num">3.30%</td><td class="num">8.97× / 0.95×</td><td class="num rk-c" style="font-weight:700">60</td><td class="small muted">双次分红未下调、净利正增长；同样受年内涨幅拖累股息率</td></tr>
        </tbody>
      </table>
    </div>
    <p class="small muted">观察池估值维度按绝对 PB 与行业属性给分（历史分位未获取，置信度低于主榜）。</p>
    <div class="warn-box small muted">
      <b>避雷区 · 高股息 ≠ 好股息：</b>荣晟环保 18.81%、南山铝业 15.75%、天山铝业 9.36% 属周期顶部或股价暴跌堆出的“纸面高息”；君正集团派息率 96.65%、富安娜 95.42% 已接近把利润分光；好想你经营现金流为负仍分红，来源存疑；泸州老窖 7.34%、五粮液 7.11% 是股价年内跌近 29% 抬高的“分母驱动”，须先确认行业触底。以上均未进入推荐名单。
    </div>

    <div class="daily-hint">
      <span class="small muted">决策日报见「AI 日报」。</span>
      <button class="btn ghost" @click="emit('navigate', 'news.daily')">看 AI 日报 →</button>
    </div>
  </template>

  <!-- ============ 大盘云图：treemap 板块云图（抓取快照） ============ -->
  <template v-else-if="activeTab === 'map'">
    <MarketMap :data="mapData" />
  </template>

  <!-- ============ 股票资讯：收集到的入选条目（卡片导航） ============ -->
  <template v-else-if="activeTab === 'info'">
    <div class="tabs info-tabs">
      <button v-for="c in infoCategories" :key="c.key" class="tab" :class="{ active: infoScope === c.key }"
        @click="infoScope = c.key">{{ c.name }}</button>
      <span class="small muted info-count">共 {{ infoItems.length }} 条</span>
    </div>
    <div v-if="!infoItems.length" class="empty">暂无资讯条目。</div>
    <div v-else class="info-grid">
      <a v-for="x in infoItems" :key="x.id" class="card info-card"
        :href="x.url || undefined" :target="x.url ? '_blank' : undefined" :rel="x.url ? 'noopener' : undefined">
        <div class="ic-top">
          <span class="tag mid">{{ catName(x.category) }}</span>
          <span class="small muted">{{ x.date }} {{ x.time }}</span>
        </div>
        <h4 class="ic-title">{{ x.title }}</h4>
        <p v-if="x.summary" class="ic-sum">{{ x.summary }}</p>
        <div class="ic-foot">
          <span class="ic-src">{{ srcName(x.sourceId) }}<span v-if="x.tier"> · {{ x.tier }}</span></span>
          <span v-if="relatedNames(x).length" class="ic-related">
            <span v-for="n in relatedNames(x)" :key="n" class="ic-chip">{{ n }}</span>
          </span>
        </div>
        <span v-if="x.url" class="ic-go" aria-hidden="true">↗</span>
      </a>
    </div>
  </template>

  <!-- ============ 黄金之家：离线黄金快照（window.GOLD_DATA） ============ -->
  <template v-else-if="activeTab === 'gold'">
    <GoldHome :data="goldData" />
  </template>

  <!-- ============ 股息历史 ============ -->
  <template v-else>
    <p class="lead-text">每一条是一次收盘后的快照。绿色=估值低位、黄色=中性、橙色=估值高位；股息率与 PB 分位按当日行情计算。</p>
    <div v-if="!groups.length" class="empty">暂无历史记录。</div>
    <div v-for="g in groups" :key="g.date" class="daygroup">
      <div class="dayhead">
        <span class="d">{{ shortDate(g.date) }}</span>
        <span class="small muted">{{ g.weekday }} · <b>{{ g.items.length }}条</b></span>
        <span class="rule"></span>
      </div>
      <div class="timeline">
        <div v-for="(r, i) in g.items" :key="r.id || (r.date + '-' + i)" class="tl-entry">
          <div class="meta">
            <span class="tag">{{ r.tag || '收盘快照' }}</span>
            <span v-if="r.marketStatus === '休市'" class="tag halt-badge">休市</span>
            <span class="small muted">{{ r.time }} · 行情截面 {{ r.marketDate || r.date }}</span>
          </div>
          <h4>{{ (r.stocks || []).length }} 只红利股 · 收盘快照</h4>
          <p class="small" style="margin:0 0 9px">{{ r.conclusion }}</p>
          <div v-if="(r.stocks || []).length" class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>标的</th><th class="num">现价</th><th class="num">涨跌</th>
                  <th class="num">股息率</th><th class="num">PB / 分位</th><th>原始信号</th><th>估值</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="s in (r.stocks || [])" :key="s.code">
                  <td><b>{{ s.name }}</b><br><span class="small muted">{{ s.code }}</span></td>
                  <td class="num">{{ fixed(s.price) }}</td>
                  <td class="num" :class="chgCls(s.change)">{{ chgFmt(s.change) }}</td>
                  <td class="num">{{ fixed(s.yield) }}%</td>
                  <td class="num">{{ fixed(s.pb) }}× / {{ fixed(s.pbPct, 0) }}%</td>
                  <td class="small">{{ s.signal }}</td>
                  <td><span class="level-pill" :class="levelClass(s.level)">{{ levelLabel(s.level) }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="small muted note-box"><b>要点：</b>{{ r.note }}</p>
          <div class="meta" style="margin-top:10px">
            <span class="small muted">数据版本 v{{ version }}</span>
          </div>
        </div>
      </div>
    </div>
  </template>

</section>
</template>

<style scoped>
/* AIHOT 风格：单一青碧强调 + 中性灰，等级徽章用强调色深浅分层，不引入暖绿/赤陶 */

/* 八只标的全景卡片：评分 / 行情 / 估值 / 锚点 集中在一张卡 */
.stock-grid{gap:12px;grid-auto-rows:1fr}
.stock-card{padding:15px 17px;display:flex;flex-direction:column}
.sc-head{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.sc-name{display:flex;flex-direction:column;line-height:1.3;flex:1;min-width:0}
.sc-name b{font-size:15px;color:var(--ink)}
.sc-nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:10px 0;border-top:1px solid var(--line-soft);border-bottom:1px solid var(--line-soft)}
.sc-nums>div{display:flex;flex-direction:column;gap:2px}
.sc-nums span{font-size:10.5px;color:var(--muted)}
.sc-nums b{font-size:14px;color:var(--ink);font-variant-numeric:tabular-nums}
.sc-bar{margin:11px 0}
.sc-bar-label{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--muted);margin-bottom:5px}
.sc-score{line-height:1.7}
.sc-signal,.sc-anchor{font-size:11.5px;line-height:1.7;color:var(--ink-2);margin-top:6px}
.sc-lbl{display:inline-block;font-size:10px;color:var(--accent);font-weight:700;margin-right:8px;letter-spacing:.05em}
@media(max-width:820px){.sc-nums{grid-template-columns:repeat(2,minmax(0,1fr))}}

.lead-box {
  background: var(--card);
  border: 1px solid var(--line);
  border-left: 3px solid var(--accent);
  border-radius: var(--radius-card);
  padding: 13px 17px;
  font-size: 13px;
  margin-bottom: 14px;
}
.lead-box strong { color: var(--accent); }
.hd-row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
.hd-row b { color: var(--accent); }
.rule-box { background: var(--bg-sunk); border-radius: var(--radius-control); padding: 9px 12px; margin-bottom: 12px; line-height: 1.8; }
.rule-box b { color: var(--accent); }

/* 排名圆圈八张卡片统一样式 */
.rk { display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: var(--accent); color: var(--on-solid); font-size: 11px; font-weight: 700; flex: 0 0 22px; }
.rk-a { color: var(--accent); }
.rk-b { color: var(--muted); }
.rk-c { color: var(--up); }
.tag.rk-a { background: var(--accent-soft); color: var(--accent); border-color: var(--accent-soft); }
.tag.rk-b { background: var(--bg-sunk); color: var(--muted); }
.tag.rk-c { background: var(--warn-soft); color: var(--up); border-color: var(--warn-line); }

.warn-box { background: var(--warn-soft); border-left: 3px solid var(--up); border-radius: var(--radius-control); padding: 11px 14px; margin: 10px 0 4px; line-height: 1.8; }
.warn-box b { color: var(--up); }

.level-pill { display: inline-block; font-size: 11px; font-weight: 700; padding: 2px 9px; border-radius: 999px; white-space: nowrap; }
.lv-cheap { background: var(--down-soft); color: var(--down); }
.lv-mid { background: var(--bg-sunk); color: var(--muted); }
.lv-expensive { background: var(--warn-soft); color: var(--up); }

.bar-row { display: flex; align-items: center; gap: 8px; }
.bar-track { flex: 1; min-width: 70px; height: 7px; border-radius: 4px; background: var(--bg-sunk); overflow: hidden; }
.bar-fill { height: 100%; border-radius: 4px; }
.halt-badge { background: var(--warn-soft); color: var(--up); border-color: var(--warn-line); }

.daygroup { margin-bottom: 24px; }
.dayhead { display: flex; align-items: center; gap: 10px; margin: 0 0 10px 2px; }
.dayhead .d { font-size: 16px; font-weight: 700; color: var(--accent); }
.dayhead .rule { flex: 1; height: 1px; background: var(--line); }
.note-box { background: var(--bg-sunk); border-radius: var(--radius-control); padding: 8px 11px; margin: 9px 0 0; }
.note-box b { color: var(--accent); }

.daily-hint { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; border-top: 1px solid var(--line-soft); padding-top: 14px; margin-top: 18px; }

/* 股票资讯：导航页式卡片网格 */
.info-tabs{align-items:center;margin-bottom:14px}
.info-count{margin-left:auto}
.info-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.info-card{display:flex;flex-direction:column;gap:8px;padding:15px 17px;min-height:172px;position:relative;color:var(--ink);text-decoration:none}
a.info-card:hover{border-color:var(--accent)}
.ic-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.ic-title{font-size:14px;line-height:1.55;margin:0;color:var(--ink);font-weight:650;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.info-card:hover .ic-title{color:var(--accent)}
.ic-sum{font-size:11.5px;line-height:1.75;color:var(--muted);margin:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ic-foot{display:flex;flex-direction:column;gap:7px;margin-top:auto;padding-top:9px;border-top:1px solid var(--line-soft)}
.ic-src{font-size:10.5px;color:var(--muted)}
.ic-related{display:flex;gap:5px;flex-wrap:wrap}
.ic-chip{font-size:10px;padding:1px 7px;border-radius:999px;background:var(--accent-soft);color:var(--accent)}
.ic-go{position:absolute;right:15px;top:14px;font-size:13px;color:var(--accent)}
@media(max-width:1100px){.info-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:820px){.info-grid{grid-template-columns:minmax(0,1fr)}}
</style>
