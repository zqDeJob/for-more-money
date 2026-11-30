# AGENTS.md — 给 AI Agent 的接入说明

> 本文件面向「其他 AI Agent」，不是给人看的 README。读到它，就按下面的约定读写本项目。
> 采用 `llms.txt` 风格：把数据契约与硬约束写成机器可读的一段。

## 1. 项目是什么

「个人投资工作台」：一个 **Vue 3 + Vite 构建的离线单文件前端**，产物为根目录 `index.html`，可直接 `file://` 双击打开。

- 无后端、无数据库、无账号、无运行时网络请求、无 API Key。
- 页面**只读**已经生成好的本地数据；不调模型、不算行情、不联网。
- 外部信息源（如 stocklibs 盘面 / 板块）是**构建前抓取的离线快照**，页面里的外链仅供用户手动点击跳转查看原文，不是运行时请求。
- 应用不保存个人持仓与收藏，浏览器 `localStorage` 只保留 `fmh-theme`（主题偏好）。

## 2. 数据契约（读）

数据文件是包装成 `window.*` 全局对象的 `.js` 文件，由页面通过 `<script src>` 加载。
入口：`src/utils/data.js` 的 `loadWorkspaceData()`，用 `<script src>` 加载下列 **7 个**文件（`src` 相对 `index.html`）。

| 文件 | 全局名 | 顶层字段 | 谁更新 |
|---|---|---|---|
| `投资资讯台/data/资讯数据.js` | `NEWS_DATA` | `version / meta / thresholds / tiers / categories[] / sources[] / items[] / clusters[] / daily` | 资讯台 |
| `投资资讯台/data/日报历史.js` | `DAILY_HISTORY` | `version / note / issues[]` | 资讯台 · 按期追加当期快照（同日 key 去重） |
| `红利日报/data/股息历史.js` | `DIVIDEND_HISTORY` | `version / records[]` | 红利日报 |
| `基金配置台/data/基金数据.js` | `FUND_DATA` | `version / meta / sectors[] / ranks{add,reduce} / transfer[] / notes[]` | 基金配置台 |
| `关于/data/站点数据.js` | `SITE_INFO` | `version / updated / hero / stats[] / steps[] / maintainer / disclaimer` | 手工维护 |
| `大盘云图/data/云图数据.js` | `MAP_DATA` | `version / meta{marketDate,fetchedAt,apiRefreshed,note} / indices[] / breadth{markets[],sectors[],total} / groups[]（industry/concept/region，items 按 amountYi 降序）` | 抓取快照 · 手工 |
| `黄金之家/data/黄金数据.js` | `GOLD_DATA` | `version / meta{date,quoteTime,source,unit,notes} / quotes[] / history{symbol,series[]} / stats / events[] / etfs[] / advice` | 抓取快照 · 手工 |

注：`MAP_DATA` 是离线抓取快照、非实时行情，必须带 `meta.fetchedAt`（云图另带 `meta.marketDate` 收盘截面日期）。`MAP_DATA.groups[].items` 只纳入最新交易日且有成交额的板块（陈旧截面或无成交额的条目数量记录在 `excluded`）；矩形面积按成交额、颜色按涨跌幅。历史统计不代表未来，不构成投资建议。

`GOLD_DATA` 同为离线抓取快照、非实时行情：报价与近一年收盘序列来自公开贵金属行情；区间分位按 `(现价 − 区间低) / (区间高 − 区间低) × 100` 计算，均线为 MA5 / MA20 / MA60。建议为基于区间位置与均线的规则化推演，不构成投资建议。

可选文件 `关于/data/版本记录.js`（`window.RELEASES`）：本地维护的版本发布记录，一条记录对应一个版本，字段为 `version / date / kind / title / items[]`，按版本号倒序。用 `npm run release` 追加；缺失或为空数组时，更新日志页显示「暂无内容」。该文件不参与页面主数据加载。

在 Node 里离线读取任意数据文件（无需浏览器、无需联网）：

```js
const fs = require('fs')
const vm = require('vm')
const sandbox = { window: {} }
vm.runInNewContext(fs.readFileSync('投资资讯台/data/资讯数据.js', 'utf8'), sandbox)
const d = sandbox.window.NEWS_DATA
console.log(d.meta.date, d.items.length, d.clusters.length)
```

改数据文件后刷新页面即可生效，**无需重新构建**。

## 3. 写入约定（改）

- 只写自己的数据文件，**不要互相覆盖**：三组数据各写各的。
- `MAP_DATA` 为手工抓取快照；更新时重新抓取并整体覆盖对应文件，保持 `window.XXX = { … }` 结构并更新 `meta.fetchedAt`。
- 保持 `window.XXX = { ... }` 的整体结构，不要改成 `export default` 或纯 JSON。
- 写完必须跑 `npm run check:data` 校验语法与字段；失败要回滚，不要留半截文件。
- 日报历史按期 `unshift`，同日 `key` 去重替换并沿用原期号；每期自包含，保证离线可回看。
- 不要为了凑数编造行情、评分或事件；取不到就写「数据缺口」。快照类数据要标注抓取日期，不要当实时行情解读。
- 改 `src/` / `app.html` 才需要 `npm run build`；改数据文件不需要。

## 4. 命令

所有路径均相对当前项目目录，纯 Node 内置模块，不依赖任何特定工作台或会话环境。需要 Node.js 20.19+（推荐 22）。

| 命令 | 作用 |
|---|---|
| `npm install` | 安装依赖（换一台机器、换一个目录都一样） |
| `npm run dev` | Vite 开发服务器，打开 `/app.html`（热更新） |
| `npm run build` | `vite build` → `dist/app.html`，再由 `scripts/publish.mjs` 内联 favicon、复制为根目录 `index.html` |
| `npm run preview` | 预览构建产物 |
| `npm run check:data` | 校验 7 个数据文件的语法、全局名、顶层字段与关键条数 |
| `npm run init:data` | 在 `templates/data/` 生成最小数据模板骨架（不覆盖现有数据） |
| `npm run release` | 追加本地版本发布记录：`npm run release -- v1.0.0 "标题" "要点一" --kind=新增` |
| `npm run archive` | 重建「AI 决策日报」历史存档（首次建库 / 人工重建） |
| `npm run verify` | `check:data` + `build` 一次跑完 |

## 5. 硬约束（不要做）

- 不要引入 CDN、外链字体、远程 API、后端或账号系统——交付物必须能离线双击打开。
- 不要在页面运行时发起网络请求；外部信息源只能以「构建前抓取快照」的方式进入本地数据文件。
- 不要写入真实持仓 / 密钥 / token；隐私文件留在本机，不随项目分发。
- 不要在项目文件里写死任何本机绝对路径或机器相关信息；所有路径用相对当前项目目录的写法。
- 不要手改 `index.html`（它是构建产物）；改 `app.html` / `src/` 后重新构建。
- 涨跌配色遵循 A 股习惯：**红涨、绿跌**。
- 页面文案为个人研究记录，不构成投资建议。

## 6. 目录速查

```
app.html                    Vite 开发入口
favicon.svg                 FMM 图标源（发布时内联为 data URI）
index.html                  构建后的离线单文件入口（勿手改）
vite.config.js              单文件构建配置
scripts/publish.mjs         发布：favicon 内联 + 复制产物
scripts/check-data.mjs      数据校验：语法 / 全局名 / 字段 / 条数
scripts/init-data.mjs       生成数据模板骨架（templates/data/）
scripts/release.mjs         追加本地版本发布记录
scripts/generate-daily-archive.mjs  重建日报历史存档
templates/data/             npm run init:data 生成的最小数据模板
src/App.vue                 导航与视图切换
src/components/Sidebar.vue  侧栏、主题 popover、导出
src/components/FeaturedFeed.vue  今日精选列表组件
src/components/MarketMap.vue  大盘云图 treemap 组件
src/components/GoldHome.vue   黄金之家视图（报价 / 走势 / 统计 / 建议）
src/utils/data.js           运行时加载 7 个数据文件
src/views/*.vue             各页面（含 AgentView.vue 接入页）
大盘云图/data/云图数据.js     大盘云图板块快照（MAP_DATA）
黄金之家/data/黄金数据.js     黄金行情与历史快照（GOLD_DATA）
关于/data/站点数据.js         关于页统计与流水线（SITE_INFO）
关于/data/版本记录.js         本地版本发布记录（RELEASES）
docs/screenshots/           README 界面截图
README.md                   完整人类说明
```

## 7. 给对话式 Agent 的最短提示

> 读 `AGENTS.md`，按「数据契约」读取本地 7 个 `window.*` 数据文件回答投资工作台相关问题；只读、不联网、不写持仓，不编造行情。大盘云图与黄金之家是抓取快照，不是实时数据。
