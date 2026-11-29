/* 数据模板 · 资讯台：信源分级、双次评分、事件聚簇与日报正文
 * 全局名：NEWS_DATA
 * 复制到对应数据目录后按 AGENTS.md 的契约填写；写完后跑 npm run check:data。
 */
window.NEWS_DATA = {
  "version": 1,
  "meta": {
    "date": "YYYY-MM-DD",
    "weekday": "星期X",
    "generatedAt": "",
    "marketDate": "",
    "marketStatus": ""
  },
  "thresholds": {
    "T1": 60,
    "T1.5": 65,
    "T2": 76
  },
  "tiers": {},
  "categories": [],
  "sources": [],
  "items": [],
  "clusters": [],
  "daily": {
    "date": "YYYY-MM-DD",
    "weekday": "",
    "status": "",
    "headline": "",
    "introduction": "",
    "highlights": [],
    "sections": [],
    "briefs": [],
    "note": ""
  }
};
