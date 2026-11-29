/*
 * 投资资讯台 · 数据层
 * ------------------------------------------------------------------
 * 唯一数据出口。页面 index.html 用 <script src> 加载本文件，只读渲染。
 * 资讯数据快照。
 *
 * 资讯分级与双次评分规则：
 *   1) 信源分级 T1 / T1.5 / T2，各级入选门槛不同
 *   2) 同一份资料独立打两次分（scoreA / scoreB），两分之和不低于 2×门槛才入选
 *   3) 同一件事的多家报道聚成一个事件（cluster），按独立信源数计算热度
 *   4) 日报从已入选资料按规则编排，不额外生成内容
 *
 * 判重：以 url 为主键，同一 url 只保留一条。
 * 旧文：收录窗口为采集日前 48 小时；更早的归入 detail 背景，不进"今日"。
 */
window.NEWS_DATA = {
  version: 1,

  meta: {
    date: "2026-11-28",
    weekday: "星期六",
    marketStatus: "休市",
    marketDate: "2026-11-27",
    generatedAt: "2026-11-28 22:40",
    windowText: "采集窗口 2026-11-26 20:00 至 2026-11-28 22:00；周末休市，行情口径为 11-27 周五收盘",
    sourceText: "央行 / 证监会 / 上交所 / 港交所 / 上市公司公告 / 央视新闻 / 上海证券报 / 中国证券报 / 中国经济网 / 同花顺 iFinD / 华尔街见闻 / westock-data 行情与公告",
    caveat: "评分由两次独立判断合成，仅代表本工作台的筛选口径；不同数据商对涨停家数、主力净流入存在口径差异，不可混用。",
    itemCount: 24,
    selectedCount: 22,
    clusterCount: 6
  },

  // 信源分级与入选门槛（两次评分之和 >= 2 × threshold 才进精选）
  thresholds: { T1: 60, "T1.5": 65, T2: 76 },

  tiers: {
    T1: { label: "T1 官方一手", desc: "交易所 / 监管 / 上市公司公告 / 政府通稿，一手可核对", color: "green" },
    "T1.5": { label: "T1.5 准官方", desc: "官方账号、权威媒体、数据商接口", color: "blue" },
    T2: { label: "T2 媒体个人", desc: "市场评论与自媒体，门槛最高", color: "amber" }
  },

  categories: [
    { key: "holding", name: "持仓公告", desc: "8 只红利股的公告、分红、业绩变动" },
    { key: "macro", name: "宏观政策", desc: "央行、财政、证监会政策与流动性" },
    { key: "flow", name: "行业资金", desc: "ETF 申赎、主力资金、市场情绪" },
    { key: "global", name: "全球市场", desc: "美股、汇率、油价、黄金、美债" }
  ],

  sources: [
    { id: "pbc", name: "中国人民银行", tier: "T1", kind: "官网", interval: "按发布" },
    { id: "csrc", name: "中国证监会", tier: "T1", kind: "官网", interval: "按发布" },
    { id: "gov", name: "国务院 / 中国政府网", tier: "T1", kind: "通稿", interval: "按发布" },
    { id: "hkex", name: "港交所披露易", tier: "T1", kind: "公告", interval: "按发布" },
    { id: "sse", name: "上交所公告", tier: "T1", kind: "公告", interval: "按发布" },
    { id: "corp", name: "上市公司公告", tier: "T1", kind: "公告", interval: "按发布" },
    { id: "cctv", name: "央视新闻", tier: "T1", kind: "通稿", interval: "按发布" },
    { id: "cnstock", name: "上海证券报·中国证券网", tier: "T1.5", kind: "媒体", interval: "每日" },
    { id: "cs", name: "中国证券报", tier: "T1.5", kind: "媒体", interval: "每日" },
    { id: "ce", name: "中国经济网（Wind 数据）", tier: "T1.5", kind: "数据", interval: "每日" },
    { id: "jrj", name: "同花顺 iFinD / 中财网", tier: "T1.5", kind: "数据", interval: "每日" },
    { id: "wallstreetcn", name: "华尔街见闻", tier: "T1.5", kind: "媒体", interval: "每日" },
    { id: "westock", name: "westock-data 行情接口", tier: "T1.5", kind: "数据", interval: "实时" },
    { id: "jjckb", name: "经济参考报 / 新华社", tier: "T1.5", kind: "媒体", interval: "每日" },
    { id: "sina", name: "新浪财经 / 华夏时报", tier: "T2", kind: "媒体", interval: "每日" },
    { id: "eastmoney", name: "东方财富财富号", tier: "T2", kind: "自媒体", interval: "每日" }
  ],

  items: [
    {
      id: "N01", title: "国常会部署资本市场综合改革：加大分红回购，优化汇金类平准基金",
      date: "2026-11-27", time: "午间", sourceId: "gov", tier: "T1", category: "macro",
      url: "https://gu.qq.com/resources/shy/news/detail-v2/index.html?id=SN2026112807255598cf1dc2",
      summary: "国务院常务会议研究持续深化资本市场投融资综合改革，要求推动上市公司加大分红回购力度、加力发挥国家队稳市作用、优化中央汇金类平准基金功能。通稿罕见于交易时段发布。",
      detail: "11 月内第二次国常会提及资本市场（首次为 11-06）。要求完善保险、企业年金、社保等中长期资金入市支持政策。十大券商解读一致认为政策底进一步夯实，但强调稳市不等于无风险。",
      scoreA: 94, scoreB: 91,
      reasons: ["A：最高层级政策定调，直接指向分红回购，与红利持仓主线完全吻合", "B：交易时段发布属首次，信号强度高；已报过一次国常会，按跟进降 3 分"],
      related: ["600036", "601318", "000651", "000333", "601088"],
      clusterId: "E1", impact: "利好", freshness: "new"
    },
    {
      id: "N02", title: "中国神华折价 7.7% 配售 1.77 亿股新 H 股，募资 67 亿港元偿债",
      date: "2026-11-27", time: "港股收市后", sourceId: "hkex", tier: "T1", category: "holding",
      url: "https://www1.hkexnews.hk/listedco/listconews/sehk/2026/1127/2026112700004_c.pdf",
      summary: "配售价 38.10 港元，较 11-26 收盘价 41.28 港元折让 7.70%；募资净额约 67.26 亿港元，约 90% 用于偿还境内债务。控股股东持股由 70.02% 摊薄至 69.46%。",
      detail: "依据 2026-06-26 股东会一般性授权，无需额外批准。背景是上半年为收购控股股东 12 家标的支付现金对价 935.19 亿元，并购贷款推高短期借款至 675.49 亿元。与承诺的 2025-2027 年分红不低于归母净利 65% 形成张力。",
      scoreA: 92, scoreB: 89,
      reasons: ["A：持仓股重大股权融资事件，摊薄与分红承诺冲突，直接影响估值判断", "B：H 股配售对 A 股无直接摊薄，但信号意义强；金额占比仅 0.82%，略降"],
      related: ["601088"], clusterId: "E2", impact: "利空", freshness: "new"
    },
    {
      id: "N03", title: "格力电器中期分红获股东会通过：每 10 股派 10 元，合计 55.53 亿元",
      date: "2026-11-25", time: "18:48", sourceId: "corp", tier: "T1", category: "holding",
      url: "https://cj.sina.com.cn/articles/view/1905628462/7195952e01901s2uq",
      summary: "以约 55.53 亿股为基数每 10 股派 10 元（含税），中小股东同意率 99.96%。近三年分红占归母净利比例由 45.29% 升至 57.88%。",
      detail: "股东会上管理层对未来三年分红托底方案的回应谨慎：分红意愿再强仍要落在经营能力上。前三季营收 -8.07%、归母净利 -19.51%，行业空调销量 -8.4%。",
      scoreA: 88, scoreB: 85,
      reasons: ["A：现金分红落地，对应 7.4% 股息率的核心依据", "B：业绩下滑与未承诺托底使得可持续性存疑，扣分"],
      related: ["000651"], clusterId: "E3", impact: "利好", freshness: "new"
    },
    {
      id: "N04", title: "美的集团中期分红 11-30 除息：每 10 股派 5 元，合计 33.83 亿元",
      date: "2026-11-23", time: "18:32", sourceId: "corp", tier: "T1", category: "holding",
      url: "https://paper.cnstock.com/html/2026-11/24/content_2293463.htm",
      summary: "股权登记日 11-27，除权除息及现金红利发放日 11-30。按总股本折算每 10 股 4.847312 元，除息价 = 登记日收盘价 - 0.4847312 元。",
      detail: "A 股可分配股本 67.66 亿股（剔除已回购 2.13 亿股）。另截至 11-20 累计回购 1.48 亿股、支付 121.06 亿元，分红加回购综合股东回报较高。",
      scoreA: 86, scoreB: 84,
      reasons: ["A：临近除息，是持仓现金流的确定事件", "B：金额较上年同期稳定，但股价近一年高位，股息率被压低"],
      related: ["000333"], clusterId: "E3", impact: "利好", freshness: "new"
    },
    {
      id: "N05", title: "A 股放量普涨：上证 +3.73%，科创 50 +15.07%，成交重回 2 万亿",
      date: "2026-11-27", time: "收盘", sourceId: "cnstock", tier: "T1.5", category: "flow",
      url: "https://finance.sina.com.cn/roll/2026-11-28/doc-inkaftxr2821685.shtml",
      summary: "5382 只股票上涨创历史新高，426 只涨停；电子 +13.19%、通信 +12.65% 领涨，银行 -1.75%、煤炭 -1.41% 为仅有两个下跌行业。",
      detail: "本周上证 +2.06%、深成指 +5.44%、创业板指 +10.48%。上证收 3606.49 点站上 20 日均线。小盘成长显著占优，大盘价值垫底。",
      scoreA: 90, scoreB: 87,
      reasons: ["A：决定短期资金再平衡方向，直接关系到红利持仓的相对表现", "B：单日行情需与趋势区分，已连续反弹一周，降 3 分"],
      related: [], clusterId: "E1", impact: "中性", freshness: "new"
    },
    {
      id: "N06", title: "ETF 单日净流入 229.89 亿元，宽基型净流入 413.31 亿元",
      date: "2026-11-27", time: "收盘后", sourceId: "jrj", tier: "T1.5", category: "flow",
      url: "https://cfi.net.cn/p20261128000163.html",
      summary: "同花顺 iFinD 口径：ETF 整体净流入 229.89 亿元，股票型 297.07 亿元、宽基型 413.31 亿元。中证 1000ETF 南方 +122.90 亿元居首。",
      detail: "本周前四个交易日股票型 ETF 累计净流入 565.93 亿元（Wind）。资金明显偏向指数化宽基，主动权益未同步受益。",
      scoreA: 84, scoreB: 81,
      reasons: ["A：与基金配置台宽基板块建议直接联动，是加仓判断的核心证据", "B：单日与多日累计口径不同，仅采用同日值，降 3 分"],
      related: [], clusterId: "E1", impact: "利好", freshness: "new"
    },
    {
      id: "N07", title: "主力资金净流入 651.19 亿元，电子独揽 246.9 亿、银行净流出",
      date: "2026-11-27", time: "收盘", sourceId: "ce", tier: "T1.5", category: "flow",
      url: "https://www.ce.cn/xwzx/gnsz/gdxw/202611/t20261128_3311163.shtml",
      summary: "Wind 口径：24 个申万一级行业净流入，电子 +246.90 亿、通信 +125.40 亿、计算机 +98.79 亿；银行本周累计净流出 8.13 亿。",
      detail: "证券时报另用 Wind 实时监测口径给出超千亿，与 651 亿差异来自统计时点与口径，方向一致但数值不可混用。资金从红利与消费切向光模块、PCB、半导体设备。",
      scoreA: 83, scoreB: 79,
      reasons: ["A：解释了红利板块当日逆跌的资金来源", "B：不同机构口径差异大，标注后降 4 分"],
      related: [], clusterId: "E4", impact: "利空", freshness: "new"
    },
    {
      id: "N08", title: "央行发布《中国金融稳定报告（2026）》：保持流动性充裕",
      date: "2026-11-27", time: "发布", sourceId: "pbc", tier: "T1", category: "macro",
      url: "https://so.html5.qq.com/page/real/search_news?docid=70000021_5456b0a128429452",
      summary: "提出灵活高效运用多种货币政策工具、保持社会融资条件相对宽松；增强资本市场内在稳定性，严查过度炒作与操纵市场。",
      detail: "研究建立特定情景下向非银机构提供流动性的机制性安排。对债基与权益资产均构成流动性层面的正面背景。",
      scoreA: 82, scoreB: 79,
      reasons: ["A：货币政策定调，影响债基久期与权益估值", "B：表述延续前期基调，无新增量工具，降 3 分"],
      related: [], clusterId: "E5", impact: "利好", freshness: "new"
    },
    {
      id: "N09", title: "证监会稳市组合拳 11-30 实施：融资保证金下限 100% → 80%",
      date: "2026-11-22", time: "发布", sourceId: "csrc", tier: "T1", category: "macro",
      url: "https://www.csrc.gov.cn/shanxi/c106408/c7673389/content.shtml",
      summary: "杠杆率上限由 1 倍升至 1.25 倍，理论带来近 4000 亿元增量资金；同步推出创业板做市与沪深交易所合计约 27.58 亿元降费。",
      detail: "融资保证金下调设一周过渡期，11-30 起实施。全市场融资余额约 2.2 万亿元，可用保证金规模估算 5000 亿至 1 万亿元。",
      scoreA: 81, scoreB: 78,
      reasons: ["A：直接改变市场杠杆与资金供给，属于制度性变化", "B：11-22 发布，已过采集窗口 48 小时边界，按跟进降 3 分"],
      related: [], clusterId: null, impact: "利好", freshness: "followup"
    },
    {
      id: "N10", title: "招商银行董事会通过深化改革方案与不良资产处置议案",
      date: "2026-11-27", time: "16:56", sourceId: "corp", tier: "T1", category: "holding",
      url: "https://epaper.cs.com.cn/zgzqb/html/2026-11/28/nw.D110000zgzqb_20261128_5-B004.htm",
      summary: "公告 2026-045：16 名董事全票通过《进一步深化改革工作方案（2026-2029 年）》《股权投资管理办法》及不良资产处置议案。",
      detail: "2026 年度中期现金分红比例 35%，派息时间定在 2027 年 1-2 月，股权登记日待公告。中报拨备覆盖率 385.10%，股份行最高。",
      scoreA: 80, scoreB: 77,
      reasons: ["A：持仓股治理与资产质量信号，不良处置影响后续信用成本", "B：均为程序性议案，且分红要等到 2027 年，降 3 分"],
      related: ["600036"], clusterId: "E3", impact: "中性", freshness: "new"
    },
    {
      id: "N11", title: "中国移动调整折旧年限，预计增厚 2026 年利润约 12 亿元",
      date: "2026-11-20", time: "公告", sourceId: "corp", tier: "T1", category: "holding",
      url: "https://www.chinamobileltd.com/tc/file/view.php?id=347342",
      summary: "动力配套设备折旧年限由 5-10 年调至 6-15 年，房屋由 30 年调至 50 年；未来适用法、不追溯。毕马威出具结论性意见。",
      detail: "原因：算力服务规模增长、数据中心转向较长服务合同。会计估计变更属非经营性利润增厚，需与真实盈利改善区分。",
      scoreA: 78, scoreB: 74,
      reasons: ["A：影响利润口径，是估值判断的重要修正项", "B：非现金、非经营性因素，且已过 48 小时窗口，降 4 分"],
      related: ["600941"], clusterId: null, impact: "中性", freshness: "followup"
    },
    {
      id: "N12", title: "中国海油三季报净利 1191 亿元创新高，同比 +16.8%",
      date: "2026-10-30", time: "披露", sourceId: "corp", tier: "T1", category: "holding",
      url: "https://stockdata.cnstock.com/stock/sh600938.html",
      summary: "前三季营收 3555.74 亿元 +13.8%，归母净利 1191.18 亿元 +16.8%；中期每 10 股派 8.1324 元，派息率承诺不低于 45%。",
      detail: "单三季度归母净利 333 亿元、环比 -28.65%（计提资产减值 72.4 亿元）。平均实现油价 86.32 美元/桶 +26.4%，桶油成本 30.57 美元。",
      scoreA: 76, scoreB: 72,
      reasons: ["A：盈利与分红能力的核心依据，行业景气向上", "B：数据时点较早（10-30），且油价是主要变量，降 4 分"],
      related: ["600938"], clusterId: null, impact: "利好", freshness: "followup"
    },
    {
      id: "N13", title: "26 家银行中期分红合计 2723.87 亿元，六大行分红比例集体上调至 31%",
      date: "2026-11-17", time: "统计", sourceId: "sina", tier: "T2", category: "holding",
      url: "https://www.sohu.com/a/1105719482_114984",
      summary: "截至 11-17，26 家 A 股银行实施或公布中期分红方案，拟派现 2723.87 亿元；招行中期分红比例 35%，在股份行中居前。",
      detail: "六大行上半年合计归母净利 7125.98 亿元 +4.41%。国有大行一年期定存利率约 0.95%，银行理财平均年化 2.05%，高股息属性凸显。",
      scoreA: 79, scoreB: 76,
      reasons: ["A：银行板块分红常态化的行业级证据，支撑红利逻辑", "B：T2 信源为二次统计，门槛最高（76），两条评分均高于门槛才勉强入选"],
      related: ["600036"], clusterId: "E3", impact: "利好", freshness: "followup"
    },
    {
      id: "N14", title: "长江电力董事会聘任总法律顾问，12-09 召开临时股东会",
      date: "2026-11-23", time: "公告", sourceId: "corp", tier: "T1", category: "holding",
      url: "https://www.cypc.com.cn/uiFramework/js/pdfjs/web/viewer.html",
      summary: "公告 2026-038：14 名董事全票通过聘任魏超为总法律顾问，并定于 12-09 在武汉召开第二次临时股东会。",
      detail: "本次无新的业绩或分红公告，三季报已于 10-30 披露。股东会审议参与设立三峡（新疆）能源投资公司等议案。",
      scoreA: 58, scoreB: 55,
      reasons: ["A：人事与会务程序性公告，对估值与分红无实质影响", "B：两次评分均低于 T1 门槛 60，不进精选，仅留在全部动态"],
      related: ["600900"], clusterId: null, impact: "中性", freshness: "new"
    },
    {
      id: "N15", title: "央行修订《人民币存贷款利率管理规定》，首次界定高息揽储",
      date: "2026-11-27", time: "发布", sourceId: "pbc", tier: "T1", category: "macro",
      url: "https://gu.qq.com/resources/shy/news/detail-v2/index.html?id=SN2026112807255598cf1dc2",
      summary: "三项变化：逾期罚息不再一刀切由双方协商、计息天数与自然年对齐、首次在部门规章层面明确界定高息揽储。",
      detail: "同日发布《大额存单管理办法》，2027-03-21 起施行，个人与机构认购起点下调至 10 万元、500 万元。",
      scoreA: 74, scoreB: 70,
      reasons: ["A：存款利率定价规则变化，间接影响银行息差", "B：对红利持仓为二阶影响，非直接催化，降 4 分"],
      related: ["600036", "601318"], clusterId: "E5", impact: "中性", freshness: "new"
    },
    {
      id: "N16", title: "本周公开市场净投放 9145 亿元，MLF 缩量续作净回笼 2000 亿元",
      date: "2026-11-28", time: "周报", sourceId: "westock", tier: "T1.5", category: "macro",
      url: "https://m.10jqka.com.cn/20261128/c682325476.shtml",
      summary: "11-24 至 11-28 逆回购投放 34980 亿元、到期 25835 亿元，净投放 9145 亿元；11-25 开展 8000 亿元 MLF（利率 2.50%）对冲 1 万亿到期。",
      detail: "DR007 报 1.3799%，7 天逆回购利率 1.40%，资金面合理充裕。10 月 M2 同比 +7.1%，三季度末超额准备金率 1.3%。",
      scoreA: 76, scoreB: 73,
      reasons: ["A：债基短端流动性的直接观测指标", "B：MLF 缩量与逆回购净投放方向相反，需合并看，降 3 分"],
      related: [], clusterId: "E5", impact: "利好", freshness: "new"
    },
    {
      id: "N17", title: "财政政策年末加力：5500 亿债务结存限额落地，3000 亿注资特别国债收官",
      date: "2026-11-26", time: "报道", sourceId: "jjckb", tier: "T1.5", category: "macro",
      url: "https://cj.sina.com.cn/articles/view/1699432410/654b47da02001y9v9",
      summary: "10 月广义财政支出同比 +4.7%，增速较前值加快 8.4 个百分点；8000 亿元新型政策性金融工具 10 月末全部投放。",
      detail: "机构测算注资后六大行资本充足率提升 0.5 至 1.2 个百分点，8000 亿元资本金有望撬动 6 万亿至 7 万亿元新增信贷。2027 年新增地方债限额预计逾 3 万亿元提前下达。",
      scoreA: 75, scoreB: 71,
      reasons: ["A：财政金融协同影响银行资本与信贷扩张", "B：属中期宏观背景，非当日交易驱动，降 4 分"],
      related: ["600036"], clusterId: null, impact: "利好", freshness: "new"
    },
    {
      id: "N18", title: "美股三大指数单周大涨：纳指 +6.68%，标普 +5.6%",
      date: "2026-11-27", time: "美东收盘", sourceId: "wallstreetcn", tier: "T1.5", category: "global",
      url: "https://www.163.com/dy/article/LCQ8L4KR05198NMR.html",
      summary: "11-27 标普 500 报 7297.49 点 +1.60%，纳指 24129.50 点 +2.31%；全周涨幅分别为 2025 年 4 月以来、今年 4 月以来最大。",
      detail: "费城半导体 +4.69%，闪迪 +15.96%。但纳指 YTD 仍约 -7.85%、标普约 -5.48%，本周大涨尚未扭转年内负收益。10 年期美债收益率升至 4.937%。",
      scoreA: 82, scoreB: 79,
      reasons: ["A：纳斯达克与标普 500 板块的直接底层资产表现", "B：年内仍为负收益，且高溢价 QDII 不宜追，降 3 分"],
      related: [], clusterId: "E6", impact: "利好", freshness: "new"
    },
    {
      id: "N19", title: "美元指数升至 104.04，处约 22 个月高位附近",
      date: "2026-11-28", time: "22:27", sourceId: "westock", tier: "T1.5", category: "global",
      url: "https://www.163.com/dy/article/LCQ8L4KR05198NMR.html",
      summary: "美元指数实时报 104.04，较前收 103.78 涨 0.25%，日内区间 103.64-104.06；11-27 纽约尾盘报 103.99。",
      detail: "人民币兑美元中间价 11-27 报 6.7075，上调 21 个基点；在岸收 6.6600，离岸 6.6613。外汇存准率 11-15 起由 4% 上调至 6%，抑制单边升值预期。",
      scoreA: 72, scoreB: 69,
      reasons: ["A：美元与人民币走势影响全球板块 QDII 汇兑损益", "B：日内波动有限，属背景变量，降 3 分"],
      related: [], clusterId: "E6", impact: "中性", freshness: "new"
    },
    {
      id: "N20", title: "现货黄金涨 2.5% 报 3639 美元，三周来首次周线上涨",
      date: "2026-11-27", time: "美盘", sourceId: "wallstreetcn", tier: "T1.5", category: "global",
      url: "https://www.163.com/dy/article/LCQ8L4KR05198NMR.html",
      summary: "黄金从 15 个月低点强势反弹，现货白银 +4.7% 报 43.44 美元；COMEX 12 月期金约 3668 美元。",
      detail: "风险偏好回暖本应削弱避险需求，但金价与美股同涨，反映流动性宽松预期。COMEX 期铜涨约 3.3%。",
      scoreA: 68, scoreB: 65,
      reasons: ["A：大宗商品风向标，与全球板块的相关基金有间接关系", "B：与当前持仓无直接标的，降 3 分"],
      related: [], clusterId: "E6", impact: "中性", freshness: "new"
    },
    {
      id: "N21", title: "WTI 原油报 83.08 美元跌 0.72%，OPEC+ 拟维持一季度产量",
      date: "2026-11-27", time: "结算", sourceId: "wallstreetcn", tier: "T1.5", category: "global",
      url: "https://www.163.com/dy/article/LCQ8L4KR05198NMR.html",
      summary: "WTI 盘中最高 86.60 美元后回吐；布伦特前一日因沙特吉赞炼油厂遇袭大涨，周五冲高回落。OPEC+ 就维持 2027 年一季度产量目标达成原则性协议。",
      detail: "中国海油平均实现油价 86.32 美元/桶（前三季），油价每变动 1 美元对利润影响显著。伊拉克拒绝产能审计增添变数。",
      scoreA: 80, scoreB: 77,
      reasons: ["A：直接关联持仓中国海油的盈利假设", "B：单日回落幅度不大，但产量协议是关键变量，降 3 分"],
      related: ["600938"], clusterId: "E6", impact: "中性", freshness: "new"
    },
    {
      id: "N22", title: "首批 18 只主动 ETF 挂牌，合计募集约 360 亿元",
      date: "2026-11-23", time: "上市", sourceId: "csrc", tier: "T1", category: "flow",
      url: "https://www.csrc.gov.cn/shanxi/c106408/c7673389/content.shtml",
      summary: "首批主动 ETF 10-19 注册、10-23 起募集，16 只达到 20 亿元募集上限，11-23 挂牌，管理费率 1%。",
      detail: "产品创新丰富资产供给，但当前宽基资金主要流向被动指数，主动 ETF 的实际份额变化仍需观察。",
      scoreA: 70, scoreB: 66,
      reasons: ["A：基金产品结构变化，影响宽基板块竞争格局", "B：对现有持仓无直接影响，降 4 分"],
      related: [], clusterId: null, impact: "中性", freshness: "followup"
    },
    {
      id: "N23", title: "涨停 436 只、首板占比九成，市场情绪回暖但接力梯队未成形",
      date: "2026-11-28", time: "复盘", sourceId: "eastmoney", tier: "T2", category: "flow",
      url: "https://caifuhao.eastmoney.com/news/20261128115939872256640",
      summary: "20cm 涨停 101 只、主板 10cm 335 只，跌停 1 只；封板率约 82%，最高连板 6 板，处于新周期首日。",
      detail: "不同来源给出 426/436/455 只涨停，差异源于是否计入 20cm/30cm 及盘中封板。首板占比九成说明接力资金尚未跟进。",
      scoreA: 74, scoreB: 71,
      reasons: ["A：情绪指标可辅助判断加仓节奏", "B：T2 信源且统计口径分歧大，两分和 145 低于 T2 门槛 152，不进精选"],
      related: [], clusterId: "E1", impact: "中性", freshness: "new"
    },
    {
      id: "N24", title: "外汇存款准备金率由 4% 上调至 6%，冻结约 200 亿美元流动性",
      date: "2026-11-04", time: "公告", sourceId: "pbc", tier: "T1", category: "macro",
      url: "https://gu.qq.com/resources/shy/news/detail-v2/index.html?id=SN2026112807255598cf1dc2",
      summary: "外汇存准率提高 2 个百分点，11-15 起实施，预计冻结 200 亿至 250 亿美元外汇流动性，抑制单边升值预期。",
      detail: "与人民币中间价 6.7075 偏强形成对冲，对全球板块的汇率折算有间接影响。",
      scoreA: 64, scoreB: 61,
      reasons: ["A：汇率政策调整影响跨境资产折算", "B：时点较早且为间接影响，两分和 125 高于 T1 门槛 120，勉强入选"],
      related: [], clusterId: "E6", impact: "中性", freshness: "followup"
    }
  ],

  clusters: [
    {
      id: "E1", title: "国常会稳市定调与 A 股放量普涨", trend: "up",
      digest: "11-27 国常会午间罕见发布稳市部署，叠加国产算力规划催化，A 股放量大涨、成交重回 2 万亿，宽基 ETF 单日净流入 413 亿元。政策底信号明确，但资金明显偏向科技成长，红利板块未同步受益。",
      itemIds: ["N01", "N05", "N06", "N23"],
      independentSources: 4, heat: 96, heatNote: "4 个独立信源 + 1 条跟进，热度较 6 小时前上升"
    },
    {
      id: "E2", title: "中国神华折价配售 H 股", trend: "new",
      digest: "每股 38.10 港元折让 7.70%，募资净额 67.26 亿港元主要用于偿债。一边维持不低于 65% 的分红承诺，一边摊薄 H 股股东，是高股息蓝筹再融资的典型矛盾。",
      itemIds: ["N02"], independentSources: 1, heat: 82, heatNote: "单一官方信源，但直接涉及持仓，按影响度提权"
    },
    {
      id: "E3", title: "中期分红进入密集派息期", trend: "up",
      digest: "格力 55.53 亿元中期分红获股东会通过、美的 33.83 亿元 11-30 除息、26 家银行合计派现 2723.87 亿元、招行明确 35% 中期分红比例。红利资产的现金流兑现进入高峰。",
      itemIds: ["N03", "N04", "N10", "N13"], independentSources: 4, heat: 90, heatNote: "4 个独立信源，覆盖持仓股与行业层面"
    },
    {
      id: "E4", title: "资金从红利切向科技成长", trend: "new",
      digest: "11-27 银行、煤炭是仅有的两个下跌行业，电子、通信、计算机合计获得主力净流入超 470 亿元。红利板块的短期逆跌是资金再平衡，而非分红基本面恶化。",
      itemIds: ["N07", "N05"], independentSources: 2, heat: 74, heatNote: "2 个独立信源，与 E1 部分重叠"
    },
    {
      id: "E5", title: "央行流动性管理组合拳", trend: "flat",
      digest: "金融稳定报告强调流动性充裕，公开市场净投放 9145 亿元；同时 MLF 缩量续作净回笼 2000 亿元，存贷款利率规则修订。整体为合理充裕，非大水漫灌。",
      itemIds: ["N08", "N15", "N16"], independentSources: 3, heat: 78, heatNote: "3 个独立信源，政策方向一致"
    },
    {
      id: "E6", title: "全球风险偏好回升，美元与油价分化", trend: "up",
      digest: "美股三大指数创阶段最大单周涨幅，黄金同步反弹至 3639 美元；美元指数处 22 个月高位，油价受 OPEC+ 产量预期压制。纳指与标普年内仍为负收益。",
      itemIds: ["N18", "N19", "N20", "N21", "N24"], independentSources: 4, heat: 80, heatNote: "4 个独立信源 + 1 条跟进"
    }
  ],

  daily: {
    date: "2026-11-28",
    weekday: "星期六",
    status: "休市版",
    headline: "N01",
    introduction: "休市日复盘：国常会稳市定调是本周最高级别信号，但当日资金明显偏向科技成长，红利板块逆势下跌；持仓端神华折价配售 H 股与中期分红密集派息，构成一正一反两条线索。",
    highlights: ["N02", "N03", "N05", "N08"],
    sections: [
      { title: "政策与资金", items: ["N01", "N06", "N07", "N09"] },
      { title: "持仓动态", items: ["N10", "N04", "N11", "N13"] },
      { title: "全球与汇率", items: ["N18", "N19", "N21"] }
    ],
    briefs: ["N12", "N15", "N16", "N17", "N20", "N22"],
    note: "日报从当日已入选资料按规则编排，头条取影响面最广的一条；已报过的事件仅在有新进展时跟进。"
  }
};
