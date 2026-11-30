/* 数据模板 · 黄金之家离线快照：报价 / 近一年历史 / 区间统计 / 事件 / ETF / 建议
 * 全局名：GOLD_DATA
 * 复制到对应数据目录后按 AGENTS.md 的契约填写；写完后跑 npm run check:data。
 */
window.GOLD_DATA = {
  "version": 1,
  "meta": {
    "date": "YYYY-MM-DD",
    "quoteTime": "",
    "source": "",
    "unit": "",
    "notes": "离线快照，非实时行情"
  },
  "quotes": [],
  "history": {
    "symbol": "XAU",
    "name": "伦敦现货金",
    "unit": "美元/盎司",
    "range": "近一年",
    "series": []
  },
  "stats": {
    "start": 0,
    "end": 0,
    "changePct": 0,
    "high": 0,
    "highDate": "",
    "low": 0,
    "lowDate": "",
    "percentile": 0,
    "ma5": 0,
    "ma20": 0,
    "ma60": 0,
    "chg1m": 0,
    "chg3m": 0,
    "milestones": []
  },
  "events": [],
  "etfs": [],
  "advice": {
    "action": "",
    "tone": "mid",
    "title": "",
    "reason": "",
    "trigger": "",
    "invalid": "",
    "support": [],
    "resistance": [],
    "points": []
  }
};
