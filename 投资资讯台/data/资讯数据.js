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
    date: "2026-11-30",
    weekday: "星期一",
    marketStatus: "盘后",
    marketDate: "2026-11-30",
    generatedAt: "2026-11-30 20:00",
    windowText: "采集窗口 2026-11-30 09:30 至 2026-11-30 20:00；A 股交易日盘后，行情采用当日收盘数据；美股 11-30 尚未开盘，全球段采用 11-27 收盘口径",
    sourceText: "中国人民银行 / 国家统计局 / 中国证监会 / 上市公司公告 / 上交所 / 新华财经 / 财联社 / 上海证券报 / 中国经济网 / 同花顺 iFinD / 央广财经 / 七禾网 / westock-data 行情与公告",
    caveat: "评分由两次独立判断合成，仅代表本工作台筛选口径；11-30 当日全量 ETF 净申赎按 T+1 结算尚未产生，资金段引用最近可得的 11-27 口径；美股 11-30 尚未开盘，全球段采用 11-27 收盘；半导体主力净流入不同口径差约 2 亿元，涨停家数在不同来源为 226/233/235 只，不可混用。四类信息均已获取，无整类数据缺口。",
    itemCount: 25,
    selectedCount: 24,
    clusterCount: 7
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
    { id: "eastmoney", name: "东方财富财富号", tier: "T2", kind: "自媒体", interval: "每日" },
    { id: "nbs", name: "国家统计局", tier: "T1", kind: "通稿", interval: "按发布" },
    { id: "cls", name: "财联社", tier: "T1.5", kind: "媒体", interval: "每日" },
    { id: "cnfin", name: "新华财经 / 中国金融信息网", tier: "T1.5", kind: "媒体", interval: "每日" },
    { id: "qqfin", name: "央广财经 / 腾讯财经", tier: "T1.5", kind: "媒体", interval: "每日" },
    { id: "qh", name: "七禾网 / 华鑫期货", tier: "T1.5", kind: "媒体", interval: "每日" }
  ],

  items: [
    {
      id: "N01", title: "中国神华博州 2×660MW 项目 1 号机组通过 168 小时试运行，投入商业运营",
      date: "2026-11-30", time: "17:08", sourceId: "corp", tier: "T1", category: "holding",
      url: "https://data.eastmoney.com/notices/detail/01088/AN202611301832215365.html",
      summary: "公告临 2026-076：间接全资子公司国能博州新能源所属 1 号机组顺利通过 168 小时试运行投商运；设计供电煤耗 284.9 克/千瓦时，2 号机组计划 12 月投运。",
      detail: "国家发改委按“两个联营”首批规划核准备案示范项目，配套城市集中供热。全部投运后提升区域电力保供能力，是煤电一体化装机增量。",
      scoreA: 84, scoreB: 82,
      reasons: ["A：直接涉及持仓股新增发电产能，拓宽煤电一体化利润来源", "B：当日 17:08 公告，2 号机组 12 月投运，增量兑现仍需时间"],
      related: ["601088"], clusterId: "E2", impact: "利好", freshness: "new"
    },
    {
      id: "N02", title: "神华股份与天津港按持股比例向国能港务合计增资最高 13.94 亿元",
      date: "2026-11-30", time: "盘后", sourceId: "jrj", tier: "T1.5", category: "holding",
      url: "https://m.10jqka.com.cn/20261130/c682368958.shtml",
      summary: "神华出资上限 7.67 亿元、天津港 6.28 亿元，维持 55%/45% 比例；国能港务注册资本由 15.25 亿元增至 29.19 亿元，用于南疆港区国能二期煤炭码头资本金。",
      detail: "国能港务 2025 年除税后净溢利 2.48 亿元，2026 年前九月 1.74 亿元。增资按面值进行，需股东会及国资监管批准。",
      scoreA: 75, scoreB: 73,
      reasons: ["A：持仓股现金增资 7.67 亿元，增加资本开支但强化港口协同", "B：按持股比例增资、股权不摊薄，但项目回报周期长"],
      related: ["601088"], clusterId: "E2", impact: "中性", freshness: "new"
    },
    {
      id: "N03", title: "招商银行拟 12 月 2 日发行 180 亿元无固定期限资本债券（债券通）",
      date: "2026-11-27", time: "公告", sourceId: "qqfin", tier: "T1.5", category: "holding",
      url: "https://news.qq.com/rain/a/20261127A0CI4U00",
      summary: "基本发行规模 180 亿元，全场申购倍数不低于 1.4 倍时可行使不超过 50 亿元超额增发权；5+N 年期限，第 5 年起附发行人有条件赎回权，AAA/AAA 评级。",
      detail: "牵头主承销商中金公司、招商证券，用于补充其他一级资本。截至 9 月末核心一级资本充足率 14.39%、资本充足率 18.65%。11-27 董事会另通过深化改革方案与不良资产处置议案。",
      scoreA: 78, scoreB: 72,
      reasons: ["A：补充其他一级资本，影响招行资本充足率与后续分红能力", "B：11-27 公告、12-02 发行，属上期已报事项的跟进"],
      related: ["600036"], clusterId: "E6", impact: "中性", freshness: "followup"
    },
    {
      id: "N04", title: "中国平安获主力净流入 5.75 亿元，摩根大通 H 股好仓升至 6.07%",
      date: "2026-11-30", time: "17:19", sourceId: "westock", tier: "T1.5", category: "holding",
      url: "http://gu.qq.com/resources/shy/news/detail-v2/index.html#/?id=nesSN20261130173410a4c04317&s=b",
      summary: "主力净流入 5.75 亿元，“开门红”预期升温催化股价；摩根大通在中国平安 H 股好仓比例上升 0.09 个百分点至 6.07%。",
      detail: "同期银行、煤炭等红利资产普遍遭净流出，平安资金流向与板块背离。平安人寿 95 亿元保单贷款 ABS 获上交所受理（子公司层面）。",
      scoreA: 72, scoreB: 68,
      reasons: ["A：持仓股获主力净流入 5.75 亿元，与银行板块整体流出背离", "B：单日资金与外资持仓变动属短期信号，持续性待验证"],
      related: ["601318"], clusterId: "E6", impact: "利好", freshness: "new"
    },
    {
      id: "N05", title: "惠誉确认长江电力“A”长期本外币发行人评级，展望稳定",
      date: "2026-11-30", time: "17:16", sourceId: "westock", tier: "T1.5", category: "holding",
      url: "http://gu.qq.com/resources/shy/news/detail-v2/index.html#/?id=nesSN2026113017353594e933a6&s=b",
      summary: "惠誉确认长江电力长期本外币发行人评级为“A”、展望“稳定”；当日主力净流入 5744.51 万元，抽蓄项目稳步推进。",
      detail: "评级为确认而非上调，未带来新的边际信息；11-23 董事会聘任总法律顾问并定于 12-09 召开临时股东会。",
      scoreA: 70, scoreB: 66,
      reasons: ["A：评级确认支撑长电融资成本与分红稳定性", "B：评级为确认而非上调，无新增边际信息"],
      related: ["600900"], clusterId: "E6", impact: "中性", freshness: "new"
    },
    {
      id: "N06", title: "格力电器：前三季度中国家用空调行业总销量同比下降 8.4%",
      date: "2026-11-30", time: "17:46", sourceId: "westock", tier: "T1.5", category: "holding",
      url: "http://gu.qq.com/resources/shy/news/detail-v2/index.html#/?id=nesSN20261130174707b6a26c5b&s=b",
      summary: "格力在互动易回复中披露行业销量 -8.4%，并说明铜占空调成本约 20%、格力钛以高安全超快充为技术主线、安装服务计入营业成本。",
      detail: "格力前三季营收 -8.07%、归母净利 -19.51%，中期分红每 10 股派 10 元已获股东会通过；行业需求疲弱对高股息可持续性构成压力。",
      scoreA: 76, scoreB: 72,
      reasons: ["A：行业销量 -8.4% 直接压制格力空调收入预期，影响高股息可持续性", "B：互动易问答披露旧数据，非新经营数据"],
      related: ["000651"], clusterId: "E6", impact: "利空", freshness: "new"
    },
    {
      id: "N07", title: "我国首个海上 CCUS 项目进入核心设施安装阶段",
      date: "2026-11-30", time: "16:46", sourceId: "westock", tier: "T1.5", category: "holding",
      url: "http://gu.qq.com/resources/shy/news/detail-v2/index.html#/?id=nesSN2026113017010198d20d78&s=b",
      summary: "我国首个海上二氧化碳捕集利用与封存项目进入核心设施安装阶段；中国海油当日主力净流入 4747 万元。",
      detail: "属行业进展信息而非公司正式公告，短期业绩贡献有限。中国海油承诺派息率不低于 45%，油价是盈利主要变量。",
      scoreA: 70, scoreB: 66,
      reasons: ["A：海上 CCUS 进展影响海油长期成本与产能布局", "B：行业信息而非公司公告，短期业绩贡献有限"],
      related: ["600938"], clusterId: "E6", impact: "中性", freshness: "new"
    },
    {
      id: "N08", title: "央行开展 10835 亿元隔夜逆回购，单日净投放 2895 亿元",
      date: "2026-11-30", time: "09:00", sourceId: "pbc", tier: "T1", category: "macro",
      url: "https://www.pbc.gov.cn/zhengcehuobisi/125207/125213/125431/125475/2026113008494995067/index.html",
      summary: "公开市场业务交易公告 [2026] 第 232 号：固定利率、数量招标开展 10835 亿元隔夜逆回购，利率 1.25%，全额满足一级交易商需求；对冲 7940 亿元到期后净投放 2895 亿元。",
      detail: "创隔夜逆回购常态化以来月末单日投放规模新高。同业活期存款利率拟自 12-01 由约 1.4% 下调至约 1.25%，跨年风险溢价收敛。",
      scoreA: 86, scoreB: 88,
      reasons: ["A：万亿级隔夜逆回购直接决定债基短端与权益估值流动性底色", "B：官方公告当日发布、全额满足需求，跨月投放创新高"],
      related: [], clusterId: "E3", impact: "利好", freshness: "new"
    },
    {
      id: "N09", title: "11 月制造业 PMI 升至 49.4%，综合 PMI 产出指数回升至 50.0 临界点",
      date: "2026-11-30", time: "09:30", sourceId: "nbs", tier: "T1", category: "macro",
      url: "https://jingji.cctv.com/2026/11/30/ARTI7XoR079KpFCVi8DMkyqn261130.shtml",
      summary: "制造业 PMI 49.4% 环比 +0.1pct，非制造业 49.7% 持平，综合 PMI 50.0% 环比 +0.3pct；生产指数 50.5% 重回扩张，新订单 49.4% 持平。",
      detail: "高技术制造业 PMI 50.9% 连续 22 个月扩张、装备制造业 50.3%；主要原材料购进价格 49.5%（-7.3pct）、出厂价格 46.3%（-5.4pct）跌破临界点。",
      scoreA: 78, scoreB: 80,
      reasons: ["A：PMI 是判断库存周期与政策力度的核心总量指标", "B：官方当日 09:30 发布，但连续性弱回升、新订单仍收缩"],
      related: [], clusterId: "E4", impact: "中性", freshness: "new"
    },
    {
      id: "N10", title: "融资保证金比例降至 80% 正式实施，新老合约同步适用",
      date: "2026-11-30", time: "开盘起", sourceId: "cnfin", tier: "T1.5", category: "macro",
      url: "https://m.cnfin.com/gs-lb//zixun/20261130/4502323_1.html",
      summary: "经证监会批准，沪深北交易所将融资买入最低保证金比例由 100% 降至 80%，11-30 起施行；100 万元保证金最高可融资买入 125 万元，理论释放增量资金近 4000 亿元。",
      detail: "与 2026 年 1 月仅适用新开合约不同，本次存量未了结合约同步适用。截至 11-26 两融余额 2.13 万亿元、平均维持担保比例 241.19%，较年内峰值回落 29.6%。",
      scoreA: 92, scoreB: 82,
      reasons: ["A：全市场交易制度变化，理论上释放近 4000 亿元融资空间", "B：11-22 已发布、上期已报，本期为实施日跟进"],
      related: [], clusterId: "E1", impact: "利好", freshness: "followup"
    },
    {
      id: "N11", title: "证监会党委会议部署五项稳市举措，落实国常会投融资综合改革定调",
      date: "2026-11-27", time: "发布", sourceId: "csrc", tier: "T1", category: "macro",
      url: "https://www.csrc.gov.cn/csrc/c100028/c7673674/content.shtml",
      summary: "11-27 吴清主持党委（扩大）会议，部署完善稳市机制、壮大中长期投资力量、防范输入性风险、深化资本市场改革、强化全链条监管五项举措。",
      detail: "要求鼓励引导上市公司加大分红回购、用好用足两项结构性货币政策工具，推动保险、企业年金、社保基金入市与长周期考核。国常会定调已在上期日报报过，本次为落实跟进。",
      scoreA: 84, scoreB: 80,
      reasons: ["A：五项部署直接指向稳市与分红回购，影响红利持仓政策环境", "B：11-27 会议、上期已报国常会，本次为证监会落实跟进"],
      related: ["600036", "601318"], clusterId: "E1", impact: "利好", freshness: "followup"
    },
    {
      id: "N12", title: "同业活期存款利率拟自 12 月 1 日起下调约 15BP，1 月期存单利率下行 6BP",
      date: "2026-11-30", time: "报道", sourceId: "cls", tier: "T1.5", category: "macro",
      url: "https://news.qq.com/rain/a/20261130A0AGMD00",
      summary: "据监管部门自律要求，同业活期存款利率将自 12-01 由约 1.4% 下调至约 1.25%；国股行 1 个月期同业存单午间成交利率下探 1.33%，单日下行 6BP。",
      detail: "1 个月期存单到期日集中在 12 月 30 日前后，被视为跨年资金定价锚；信号意义或大于实际增量。",
      scoreA: 76, scoreB: 74,
      reasons: ["A：同业负债成本下移利好债基票息与银行息差预期", "B：自律要求尚未正式发文，且信号意义大于实际增量"],
      related: ["600036"], clusterId: "E3", impact: "利好", freshness: "new"
    },
    {
      id: "N13", title: "首批场外股债恒定比例指数基金本周组织上报",
      date: "2026-11-29", time: "报道", sourceId: "ce", tier: "T1.5", category: "macro",
      url: "https://finance.ce.cn/stock/gsgdbd/202611/t20261129_3312063.shtml",
      summary: "证监会将推出首批场外股债恒定比例指数基金，优先面向中小基金公司；产品股市上涨时自动减持、下跌时自动增持，形成逆向调节力量。",
      detail: "与 23 只 ETF 集中获批、第三批互换便利 1000 亿元投放形成交易端、产品端、资金端接力；产品仍处上报阶段。",
      scoreA: 72, scoreB: 70,
      reasons: ["A：逆向调节型产品为宽基与股债配置提供标准化工具", "B：仍处于上报阶段，落地节奏不确定"],
      related: [], clusterId: "E1", impact: "中性", freshness: "new"
    },
    {
      id: "N14", title: "A 股放量普涨：上证 +1.89%、科创 50 +5.63%，成交 2.35 万亿元",
      date: "2026-11-30", time: "收盘", sourceId: "cnfin", tier: "T1.5", category: "flow",
      url: "https://m.cnfin.com/yw-lb//zixun/20261130/4502166_1.html",
      summary: "沪指收 3674.49 点 +1.89%，深成指 +3.14%，创业板指 +4.02%，科创 50 +5.63%；沪深京三市成交 2.35 万亿元、放量 3298 亿元；4958 只上涨、525 只下跌。",
      detail: "银行、煤炭开采、公路铁路运输逆市下跌，浦发银行跌超 3%。11 月全月沪指涨 2.1%、科创 50 涨 22.5%，三大指数月线收阳。",
      scoreA: 90, scoreB: 88,
      reasons: ["A：全市场放量普涨决定短期风格与红利相对表现", "B：连续第二日放量上涨，需与趋势区分"],
      related: [], clusterId: "E1", impact: "中性", freshness: "new"
    },
    {
      id: "N15", title: "半导体主力净流入 127 亿元居首，国有大行净流出 4.43 亿元",
      date: "2026-11-30", time: "收盘", sourceId: "westock", tier: "T1.5", category: "flow",
      url: "https://gu.qq.com/resources/shy/news/detail-v2/index.html?t=1#/index?_tentrees_trans=0&id=SN20261130164611a4c03098",
      summary: "申万口径：半导体 +125.28 亿元、通用设备 +40.11 亿元、消费电子 +27.99 亿元居前；国有大型银行 -4.43 亿元、煤炭开采 -4.27 亿元、白色家电 -4.16 亿元居后。",
      detail: "Wind 一级行业口径电子 +221 亿、机械设备 +129 亿；银行整体净流出逾 27 亿元。申万半导体 125.28 亿与媒体 127.5 亿差约 2 亿元源于成分口径。",
      scoreA: 88, scoreB: 85,
      reasons: ["A：半导体净流入 127 亿与银行净流出 27 亿，解释红利持仓逆跌", "B：不同机构口径差异约 2 亿元，方向一致"],
      related: [], clusterId: "E5", impact: "利空", freshness: "new"
    },
    {
      id: "N16", title: "两市 ETF 成交额 6974.56 亿元，债券型单日增加 844.56 亿元",
      date: "2026-11-30", time: "收盘", sourceId: "cls", tier: "T1.5", category: "flow",
      url: "https://www.cls.cn/detail/2548118",
      summary: "财联社盯盘：ETF 两市成交额 6974.56 亿元、增加 594.10 亿元；股票型 2659.52 亿元、债券型 2336.54 亿元（+844.56 亿）、QDII 1107.22 亿元、货币型 609.36 亿元。",
      detail: "成交额前三股票型 ETF：创业板ETF易方达 225.64 亿元、科创半导体ETF华夏 204.33 亿元、科创50ETF华夏 188.05 亿元。成交额不等于净申赎。",
      scoreA: 78, scoreB: 76,
      reasons: ["A：ETF 成交放量显示工具化资金活跃，影响基金配置判断", "B：成交额不等于净申赎，不能直接推断资金方向"],
      related: [], clusterId: "E5", impact: "中性", freshness: "new"
    },
    {
      id: "N17", title: "上周股票 ETF 净流入 862.99 亿元，沪深 300 相关净流入 370.8 亿元居首",
      date: "2026-11-30", time: "统计", sourceId: "cls", tier: "T1.5", category: "flow",
      url: "https://www.cls.cn/detail/2547736",
      summary: "Wind 数据：上周股票 ETF 净流入 862.99 亿元，沪深 300 相关 +370.8 亿元、中证 1000 +286.9 亿元、中证 500 +185.5 亿元；中证1000ETF南方单只 +216.79 亿元。",
      detail: "11 月宽基 ETF 单月净流入 4573.87 亿元创历史单月新高；前 11 月股票 ETF 年内净流入超 1 万亿元。属上期已报资金趋势的跟进。",
      scoreA: 82, scoreB: 76,
      reasons: ["A：上周股票 ETF 净流入 863 亿，宽基仍是主要承接方向", "B：周度数据滞后于当日行情，属上期已报趋势的跟进"],
      related: [], clusterId: "E5", impact: "利好", freshness: "followup"
    },
    {
      id: "N18", title: "11 月 27 日 ETF 整体净申购 228.41 亿元，宽基型 431.42 亿元",
      date: "2026-11-30", time: "09:14", sourceId: "westock", tier: "T1.5", category: "flow",
      url: "https://gu.qq.com/resources/shy/news/detail-v2/index.html?t=1#/index?_tentrees_trans=0&id=SN2026113009142498d162b9",
      summary: "财联社盯盘：11-27 ETF 整体净申购 228.41 亿元，股票型 296.48 亿元、宽基型 431.42 亿元；南方中证1000ETF +125.63 亿元居首。",
      detail: "净赎回前三：华夏科创50ETF -34.79 亿元、国泰半导体材料设备ETF -18.62 亿元、易方达同类 -9.35 亿元。T+1 披露且已在 11-28 日报体现。",
      scoreA: 80, scoreB: 70,
      reasons: ["A：11-27 ETF 净申赎口径确认宽基 431 亿元流入", "B：T+1 披露且已在上期日报体现，时效性弱"],
      related: [], clusterId: "E5", impact: "利好", freshness: "followup"
    },
    {
      id: "N19", title: "226 股涨停、封板率 87%，连板晋级率 48.27%",
      date: "2026-11-30", time: "收盘复盘", sourceId: "qqfin", tier: "T1.5", category: "flow",
      url: "https://news.qq.com/rain/a/20261130A0D35U00",
      summary: "财联社口径：226 股涨停、34 股炸板，封板率 87%；连板晋级率 48.27%，超 140 股连板晋级、18 只 20cm 个股晋级；跌停 0 家。",
      detail: "部分来源给出 233/235 只涨停，差异源于是否计入 20cm/30cm 与盘中封板。连板高度降至 2 只 5 板，最高标止步 6 连板。",
      scoreA: 76, scoreB: 74,
      reasons: ["A：涨停 226 只、封板率 87%，情绪指标辅助判断加仓节奏", "B：单日情绪读数波动大，且连板高度降至 2 只 5 板"],
      related: [], clusterId: "E1", impact: "中性", freshness: "new"
    },
    {
      id: "N20", title: "美股三大指数 11 月 27 日收涨，纳指单周 +6.68% 创 19 个月最大周涨幅",
      date: "2026-11-27", time: "美东收盘", sourceId: "cnfin", tier: "T1.5", category: "global",
      url: "https://www.cnfin.com/zs-lb/detail/20261130/4501938_1.html",
      summary: "纳指收 24129.50 点 +2.31%，标普 500 收 7297.49 点 +1.60%，道指 +1.18%；周涨幅分别 6.68%、5.60%、5.46%，标普为 19 个月最大单周涨幅。",
      detail: "感恩节后半日交易，费城半导体 +4.69%。纳指 YTD 仍 -4.87%、标普 -3.88%。11-30 美盘尚未开盘，采用 11-27 收盘口径。",
      scoreA: 86, scoreB: 84,
      reasons: ["A：纳指标普创 19 个月最大周涨幅，直接对应全球 QDII 底层资产", "B：感恩节半日市、11-30 美盘未开，数据滞后一日"],
      related: [], clusterId: "E7", impact: "利好", freshness: "new"
    },
    {
      id: "N21", title: "美元指数报 104.28，人民币中间价 6.7080 延续双强格局",
      date: "2026-11-30", time: "20:03", sourceId: "westock", tier: "T1.5", category: "global",
      url: "https://gu.qq.com/resources/shy/news/detail-v2/index.html?t=1#/index?_tentrees_trans=0&id=SN20261130102820a7151d56",
      summary: "美元指数实时报 104.28、涨 0.23%，日内区间 103.98-104.35；人民币中间价 6.7080 较前值贬值 5 个基点，在岸约 6.6522、离岸约 6.6532。",
      detail: "11 月人民币中间价累计升值 66 个基点，为 2022 年 7 月以来最强；外汇存准率 11-15 起由 4% 上调至 6%，抑制单边升值预期。",
      scoreA: 78, scoreB: 76,
      reasons: ["A：美元指数 104.28 与人民币中间价 6.7080 影响 QDII 汇兑损益", "B：日内波动有限，属背景变量"],
      related: [], clusterId: "E7", impact: "中性", freshness: "new"
    },
    {
      id: "N22", title: "现货黄金收 3654 美元涨 2.4%，现货白银涨 5.3%",
      date: "2026-11-27", time: "美盘收盘", sourceId: "qqfin", tier: "T1.5", category: "global",
      url: "https://news.qq.com/rain/a/20261130A04JUP00",
      summary: "COMEX 黄金涨 3.27% 报 3681.1 美元/盎司、COMEX 白银涨 8.50% 报 43.985 美元；现货金涨 2.40% 报 3653.23 美元、现货银涨 5.27% 报 43.729 美元。",
      detail: "超卖修复叠加逢低买盘，金银比约 83.6；11-30 亚市黄金保持高位，待纽约开盘确认。与当前持仓无直接标的。",
      scoreA: 72, scoreB: 70,
      reasons: ["A：金银同步大涨反映流动性预期，影响商品类基金", "B：与当前持仓无直接标的，且为 11-27 收盘数据"],
      related: [], clusterId: "E7", impact: "中性", freshness: "new"
    },
    {
      id: "N23", title: "WTI 原油收 83.08 美元跌 0.72%，布伦特 95.44 美元跌 1.17%",
      date: "2026-11-27", time: "结算", sourceId: "qh", tier: "T1.5", category: "global",
      url: "https://www.7hcn.com/article/486864-1.html",
      summary: "NYMEX 1 月轻质原油收 83.08 美元/桶跌 0.72%，布伦特 1 月合约收 95.44 美元/桶跌 1.17%；11-30 亚盘 WTI 报约 83.62 美元涨 0.65%。",
      detail: "供应过剩预期与 OPEC+ 会议前产量分歧压制油价，沙特吉赞炼油厂遇袭提供地缘支撑。中国海油前三季平均实现油价 86.32 美元/桶。",
      scoreA: 80, scoreB: 76,
      reasons: ["A：油价回落直接关联中国海油盈利假设与派息能力", "B：OPEC+ 产量分歧未决，单日回落不改中高位格局"],
      related: ["600938"], clusterId: "E7", impact: "中性", freshness: "new"
    },
    {
      id: "N24", title: "10 年期美债收益率升至 4.931%，12 月加息定价升至 98.9%",
      date: "2026-11-27", time: "纽约尾盘", sourceId: "westock", tier: "T1.5", category: "global",
      url: "https://gu.qq.com/resources/shy/news/detail-v2/index.html?t=1#/index?_tentrees_trans=0&id=SN20261130113825b6a1e87d",
      summary: "10 年期美债收益率涨 9.74bp 报 4.931%，2 年期涨 10.34bp 报 4.706%，30 年期涨 7.55bp 报 5.323%；10 月核心 PCE 同比 3.3% 后 CME 12 月加息 25bp 概率升至 98.9%。",
      detail: "收益率曲线近乎平行上移，2s10s 利差约 +23bp。11-30 纽约交易日尚未开始，暂无新值。高利率压制全球成长股估值。",
      scoreA: 76, scoreB: 72,
      reasons: ["A：10 年期美债 4.931% 与 12 月加息定价压制全球成长估值", "B：数据为 11-27 尾盘，11-30 美盘未开"],
      related: [], clusterId: "E7", impact: "利空", freshness: "new"
    },
    {
      id: "N25", title: "11 月人民币汇率升值幅度收窄，与美元延续双强格局",
      date: "2026-11-30", time: "19:27", sourceId: "sina", tier: "T2", category: "global",
      url: "https://finance.sina.com.cn/roll/2026-11-30/doc-inkapirf3278231.shtml",
      summary: "人民币中间价 11 月累计升值 66 个基点，在岸与离岸报价与 10 月末基本持平、连续 4 个月升值但幅度收窄；美元指数月内涨 2.21%。",
      detail: "机构预计年底在岸人民币运行在 6.6 附近。T2 二次统计且与 N21 信息重叠，两分和 136 低于 T2 门槛 152，不进精选。",
      scoreA: 70, scoreB: 66,
      reasons: ["A：人民币升值收窄影响跨境资产折算", "B：T2 信源二次统计且与 N21 重叠，两分和 136 低于 T2 门槛 152，不进精选"],
      related: [], clusterId: "E7", impact: "中性", freshness: "followup"
    }
  ],

  clusters: [
    {
      id: "E1", title: "融资保证金降至 80% 落地与 A 股放量普涨", trend: "up",
      digest: "11-30 融资保证金比例下限正式由 100% 降至 80% 且新老合约同步适用，理论释放近 4000 亿元融资空间；央行同日万亿逆回购、证监会落实国常会部署，A 股放量普涨，上证 +1.89%、科创 50 +5.63%。国常会与新规均在上期报过，本期按实施日跟进。",
      itemIds: ["N10", "N11", "N13", "N14", "N19"],
      independentSources: 4, heat: 94, heatNote: "4 个独立信源（新华财经/证监会/中国经济网/央广财经）；两条为上期已报事项的跟进，热度上升但非全新事件"
    },
    {
      id: "E2", title: "神华产能与港口投资推进", trend: "new",
      digest: "神华博州 2×660MW 项目 1 号机组通过 168 小时试运行投商运，2 号机组计划 12 月投运；同日与天津港按持股比例向国能港务合计增资最高 13.94 亿元，用于南疆港区煤炭码头二期。",
      itemIds: ["N01", "N02"], independentSources: 2, heat: 80, heatNote: "2 个独立信源（上交所公告/同花顺），同一公司同一天的扩张动作"
    },
    {
      id: "E3", title: "央行万亿逆回购与跨年资金定价", trend: "up",
      digest: "央行 11-30 开展 10835 亿元隔夜逆回购、净投放 2895 亿元，全额满足需求创月末单日新高；同业活期存款利率拟自 12-01 下调约 15BP，跨年风险溢价收敛。上周净投放已在上期报过，本期为跟进。",
      itemIds: ["N08", "N12"], independentSources: 2, heat: 78, heatNote: "2 个独立信源（央行官网/财联社）；上周净投放已在上期出现，按跟进计"
    },
    {
      id: "E4", title: "11 月 PMI 低位回升但需求仍弱", trend: "new",
      digest: "制造业 PMI 49.4% 环比升 0.1pct，综合 PMI 回到 50.0；生产指数 50.5% 重回扩张，但新订单 49.4% 持平、价格指数跌破临界点；高技术制造业 PMI 50.9% 连续 22 个月扩张。",
      itemIds: ["N09"], independentSources: 1, heat: 72, heatNote: "单一官方信源（国家统计局），数据发布型事件按信源数计热"
    },
    {
      id: "E5", title: "资金从红利切向半导体成长", trend: "up",
      digest: "半导体主力净流入 127 亿元居首、银行净流出逾 27 亿元；ETF 成交 6974 亿元、债券型增 844 亿元；上周股票 ETF 净流入 863 亿元，宽基仍是主要承接方向。上期已报资金再平衡，本期为确认日。",
      itemIds: ["N15", "N16", "N17", "N18"], independentSources: 2, heat: 84, heatNote: "2 个独立信源（westock 数据接口/财联社），上期已报资金切换，按跟进计"
    },
    {
      id: "E6", title: "持仓公司融资与机构动态", trend: "new",
      digest: "招行 180 亿元永续债 12-02 发行；平安获主力净流入 5.75 亿元、摩根大通 H 股好仓升至 6.07%；长电惠誉评级确认；格力披露家用空调行业销量 -8.4%；海油海上 CCUS 进入安装阶段。",
      itemIds: ["N03", "N04", "N05", "N06", "N07"], independentSources: 2, heat: 74, heatNote: "2 个独立信源（央广财经/westock 数据接口），覆盖五只持仓股的分散事项，按信源数计热"
    },
    {
      id: "E7", title: "全球风险偏好回升与美元美债走强", trend: "up",
      digest: "美股 11-27 三大指数收涨、纳指周涨 6.68% 创 19 个月最大周涨幅；美元指数 104.28、人民币中间价 6.7080 延续双强；黄金收 3654 美元、WTI 83.08 美元，10 年期美债 4.931%。上期已报全球反弹，按跟进计。",
      itemIds: ["N20", "N21", "N22", "N23", "N24", "N25"], independentSources: 4, heat: 82, heatNote: "4 个独立信源（新华财经/westock/央广财经/七禾网）+ 1 条未入选媒体统计；上期已报全球反弹"
    }
  ],

  daily: {
    date: "2026-11-30",
    weekday: "星期一",
    status: "盘后版",
    headline: "N10",
    introduction: "盘后综述：融资保证金比例降至 80% 与央行万亿逆回购同日落地，证监会部署落实国常会定调，A 股放量普涨、科创 50 涨 5.63%，但银行煤炭等红利资产逆市调整；持仓端神华博州机组投产并追加港口投资、招行永续债发行在即，全球市场则延续美股强势与美元美债高位，11 月 PMI 仅小幅回升显示内生需求仍偏弱。",
    highlights: ["N08", "N09", "N15", "N01"],
    sections: [
      { title: "政策与资金", items: ["N11", "N12", "N13", "N14"] },
      { title: "持仓动态", items: ["N02", "N03", "N06", "N04"] },
      { title: "全球与汇率", items: ["N20", "N21", "N23", "N24"] }
    ],
    briefs: ["N05", "N07", "N16", "N17", "N18", "N19", "N22"],
    note: "日报仅从当日已入选资料编排；融资保证金、国常会稳市与全球反弹均为上期已报事件的跟进，按新进展归类。"
  }
};
