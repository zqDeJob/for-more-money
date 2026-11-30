/*
 * 股息历史数据 · 本地 JS 数据文件
 * ------------------------------------------------------------------
 * 用 window.DIVIDEND_HISTORY 全局挂载，本地 file:// 双击打开即可读取
 * （不用 fetch，避开 file:// 下 JSON 的 CORS 限制）。
 *
 * 结构（version 用于将来升级）：
 *   version  数据格式版本
 *   records  数组，最新一条在最前面；每晚 20:00 自动化在头部 unshift 一条
 *
 * 每条 record 字段：
 *   id          唯一 id，用日期 YYYY-MM-DD（每天一条汇总）
 *   date        记录日期（北京时间，YYYY-MM-DD）
 *   weekday     星期几（中文）
 *   time        生成时间，如 "20:00"
 *   marketDate  行情数据截面日期（休市日会早于 date）
 *   marketStatus "休市" / "盘后"
 *   tag         角标，如 "创刊号" / "休市简版" / ""，可为空
 *   conclusion  当日一句话结论
 *   note        当日要点点评（对应图里"推荐理由"的位置）
 *   stocks      8 只标的快照数组
 *   report      当日报告相对路径
 *
 * 每只 stock 字段：
 *   code, name, price, change(%), yield(%), pb, pbPct(%),
 *   signal(判断短语), level("cheap"|"mid"|"expensive"), anchor(买入锚点字符串)
 */
window.DIVIDEND_HISTORY = {
  "version": 1,
  "records": [
    {
      "id": "2026-11-30",
      "date": "2026-11-30",
      "weekday": "星期一",
      "time": "20:00",
      "marketDate": "2026-11-30",
      "marketStatus": "盘后",
      "tag": "",
      "conclusion": "大盘上涨而红利六跌一平一涨、整体跑输：招行跌至41.99元、PB十年10.4%分位、股息率升至4.80%，平安逆势涨1.44%且主力净流入5.76亿元，低估值组合性价比改善；神华PB 99.2%、长电88.7%分位仍是贵价。",
      "note": "按股息率排序：格力 7.49% > 平安 4.89% > 招行 4.80% > 美的 4.64%（按已实施DPS 4.30元，行情字段4.54%）> 移动 4.59% > 海油 4.18% > 神华 3.99% > 长电 3.22%。格力PB五年8%分位但PE五年93%分位，便宜的是资产不是利润；海油DividendTTM总额614.11亿元÷总股本475.30亿股=1.292元/股，与行情4.18%交叉验证一致；美的双口径并列、锚点按已实施DPS。今日为A股交易日盘后，行情为11-30当日收盘。",
      "stocks": [
        {"code":"000651","name":"格力电器","price":40.00,"change":-0.65,"yield":7.49,"pb":1.49,"pbPct":8.2,"signal":"高息·利润下行","level":"cheap","anchor":"40.00 / 37.50 元"},
        {"code":"601318","name":"中国平安","price":55.80,"change":1.44,"yield":4.89,"pb":0.97,"pbPct":17.9,"signal":"估值低位·可关注","level":"cheap","anchor":"54.60 / 49.64 元"},
        {"code":"600036","name":"招商银行","price":41.99,"change":-1.39,"yield":4.80,"pb":0.90,"pbPct":10.4,"signal":"低估值·小仓试错","level":"cheap","anchor":"42.00 / 40.32 元"},
        {"code":"000333","name":"美的集团","price":92.58,"change":0.08,"yield":4.64,"pb":3.23,"pbPct":47.1,"signal":"分红+回购双驱动","level":"mid","anchor":"93.48 / 86.00 元"},
        {"code":"600941","name":"中国移动","price":102.60,"change":-2.74,"yield":4.59,"pb":1.60,"pbPct":51.1,"signal":"利润承压·观察","level":"mid","anchor":"102.41 / 94.22 元"},
        {"code":"600938","name":"中国海油","price":30.88,"change":-0.29,"yield":4.18,"pb":1.73,"pbPct":59.2,"signal":"盈利向上·油价变量","level":"mid","anchor":"30.76 / 28.71 元"},
        {"code":"601088","name":"中国神华","price":50.35,"change":-1.00,"yield":3.99,"pb":2.46,"pbPct":99.2,"signal":"估值极贵·观望","level":"expensive","anchor":"47.86 / 44.67 元"},
        {"code":"600900","name":"长江电力","price":31.03,"change":-0.61,"yield":3.22,"pb":3.32,"pbPct":88.7,"signal":"确定性强·不追高","level":"expensive","anchor":"30.30 / 28.57 元"}
      ],
      "report": "reports/红利日报-20261130.html"
    },
    {
      "id": "2026-11-28",
      "date": "2026-11-28",
      "weekday": "星期六",
      "time": "20:00",
      "marketDate": "2026-11-27",
      "marketStatus": "休市",
      "tag": "创刊号",
      "conclusion": "8 只红利股估值分化到两个极端：招行、平安、格力、美的的 PB 处历史低位，神华、长电已被推到十年最贵一档。同为红利股，不能用同一套买入逻辑。",
      "note": "按股息率排序：格力 7.44% > 平安 4.96% > 招行 4.73% > 美的 4.62%(按已实施 DPS 4.30 元计，行情字段 4.00%) > 移动 4.46% > 海油 4.17% > 神华 3.95% > 长电 3.20%。格力高息源于利润下行、PB 仅 10% 分位；美的靠现金分红+全额回购注销，综合股东回报约 6.5%；海油有 45% 派息率承诺但 PB 已 61% 分位。",
      "stocks": [
        {"code":"601318","name":"中国平安","price":55.01,"change":0.79,"yield":4.96,"pb":0.95,"pbPct":14,"signal":"估值低位 · 可关注","level":"cheap","anchor":"54.60 / 49.64 元"},
        {"code":"000651","name":"格力电器","price":40.26,"change":-1.08,"yield":7.44,"pb":1.50,"pbPct":10,"signal":"高息但利润下行","level":"cheap","anchor":"40.00 / 37.50 元"},
        {"code":"600036","name":"招商银行","price":42.58,"change":-1.84,"yield":4.73,"pb":0.91,"pbPct":12,"signal":"低估值 · 小仓试错","level":"cheap","anchor":"42.00 / 40.32 元"},
        {"code":"000333","name":"美的集团","price":92.99,"change":-1.61,"yield":4.62,"pb":3.19,"pbPct":45,"signal":"分红+回购双驱动","level":"mid","anchor":"93.48 / 86.00 元"},
        {"code":"600941","name":"中国移动","price":105.49,"change":-3.82,"yield":4.46,"pb":1.64,"pbPct":60,"signal":"利润承压 · 观察","level":"mid","anchor":"102.39 / 94.20 元"},
        {"code":"600938","name":"中国海油","price":30.97,"change":0.32,"yield":4.17,"pb":1.74,"pbPct":61,"signal":"盈利向上 · 油价变量","level":"mid","anchor":"30.76 / 28.71 元"},
        {"code":"601088","name":"中国神华","price":50.86,"change":-4.04,"yield":3.95,"pb":2.48,"pbPct":99,"signal":"估值极贵 · 观望","level":"expensive","anchor":"47.86 / 44.67 元"},
        {"code":"600900","name":"长江电力","price":31.22,"change":-1.82,"yield":3.20,"pb":3.34,"pbPct":90,"signal":"确定性强 · 不追高","level":"expensive","anchor":"30.30 / 28.57 元"}
      ],
      "report": "reports/红利日报-20261128.html"
    }
  ]
};
